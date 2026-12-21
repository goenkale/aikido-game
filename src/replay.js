"use strict";
Maai.replay = (() => {
  const { clamp, REACH, OPEN, CLOSE } = Maai.tide;
  const RATE = 24,
    MAX = RATE * 5;
  const fields = [
    "player",
    "uke",
    "partner",
    "dir",
    "gap",
    "distance",
    "travel",
    "age",
    "walking",
    "turn",
    "isUke",
    "pace",
    "speed",
    "pool",
    "stable",
    "target",
    "offset",
    "light",
    "assisted",
    "ready",
    "waitForFeet",
    "response",
    "placed",
    "near",
    "aligned",
    "entry",
    "done",
    "error",
    "wave",
    "motion",
    "lead",
    "lower",
    "along",
    "flow",
    "drop",
    "roll",
    "launch",
    "anchor",
    "stepTime",
  ];
  function sample(g) {
    const f = { phase: g.phase };
    for (const k of fields) f[k] = g[k];
    if (g.phase === "miss" || g.phase === "lit") {
      f.phase = g.wave
        ? g.motion
        : g.isUke
          ? "follow"
          : g.turn > 0 || ["short", "long"].includes(g.error)
            ? "turn"
            : "approach";
      f.walking = false;
      // The live getter switches off as soon as the movement resolves.
      // Review renders the original pose, including its directional cue.
      if (g.wave && f.phase === "lead") f.ready = f.lead >= Maai.wave.OPEN;
    }
    return f;
  }
  // Only retain the last five seconds leading up to a resolution.
  class Recorder {
    constructor() {
      this.frames = [];
      this.last = null;
      this.elapsed = 0;
    }
    record(g, dt) {
      if (g.trail) {
        if (
          (g.phase === "lit" || g.phase === "miss") &&
          this.last?.at(-1) !== g.path.at(-1)
        )
          this.last = g.archive();
        return;
      }
      if (g.phase === "return" || g.phase === "finish") return;
      const end = g.phase === "miss" || g.phase === "lit";
      if (end && this.frames.length === 0) return;
      this.elapsed += dt;
      const last = this.frames.at(-1);
      // Capture the first playable frame even if the player reacts before
      // the next sample. C must be able to find both cues at any refresh rate.
      const cue =
        g.phase !== last?.phase ||
        (g.ready && !last?.ready) ||
        (g.aligned && !last?.aligned) ||
        (g.response && !last?.response);
      if (!end && !cue && this.elapsed < 1 / RATE) return;
      this.elapsed %= 1 / RATE;
      // Retain the movement leading into a guided stop, however long one waits.
      if (
        !end &&
        last?.phase === g.phase &&
        g.assisted &&
        ((g.wave &&
          g.phase === "lead" &&
          g.lead === last.lead &&
          g.player === last.player) ||
          (g.wave && g.phase === "roll" && g.roll === last.roll) ||
          (g.phase === "turn" && g.turn === 1 && last.turn === 1) ||
          (g.phase === "approach" &&
            last.uke === g.uke &&
            last.player === g.player &&
            (g.waitForFeet || g.ready)))
      )
        return;
      this.frames.push(sample(g));
      if (this.frames.length > MAX) this.frames.shift();
      if (end) {
        this.last = this.frames;
        this.frames = [];
        this.elapsed = 0;
      }
    }
  }
  // Pick a frame that was actually recorded, including an early attempt
  // where the player never reached a valid entry or release window.
  function focusPoint(frames) {
    const change = frames.findIndex((f) => f.response);
    if (change >= 0) return { index: change, label: "Cambio de ritmo" };
    const last = frames.at(-1);
    if (last.trail) {
      const pivot = frames.findIndex((f) => f.phase === "pivot");
      return pivot < 0
        ? { index: frames.length - 1, label: "Entrada" }
        : { index: pivot, label: "Pivote" };
    }
    if (last.wave) {
      const land = frames.findIndex((f) => f.aligned);
      if (land >= 0) return { index: land, label: "Apoyo" };
      const lead = frames.findIndex((f) => f.ready);
      if (lead >= 0)
        return { index: lead, label: last.lower ? "Descenso" : "Paso" };
      return { index: frames.length - 1, label: "Último instante" };
    }
    if (last.isUke) {
      const contact = frames.findLastIndex(
        (f, i) =>
          i > 0 && f.phase === "follow" && f.stable !== frames[i - 1].stable,
      );
      if (contact >= 0) return { index: contact, label: "Contacto" };
    } else if (last.phase === "turn") {
      const turn = frames.findIndex((f) => f.phase === "turn" && f.aligned);
      if (turn >= 0) return { index: turn, label: "Giro" };
    } else {
      const entry = frames.findIndex((f) => f.ready);
      if (entry >= 0) return { index: entry, label: "Entrada" };
    }
    return { index: frames.length - 1, label: "Último instante" };
  }
  class Replay {
    constructor(frames) {
      this.frames = frames;
      this.focus = focusPoint(frames);
      this.cursor = 0;
      this.running = true;
    }
    get current() {
      return this.frames[Math.round(this.cursor)];
    }
    get progress() {
      return this.cursor / (this.frames.length - 1);
    }
    seek(value) {
      this.running = false;
      this.cursor = clamp(value, 0, 1) * (this.frames.length - 1);
    }
    step(by) {
      this.running = false;
      this.cursor = clamp(
        Math.round(this.cursor) + by,
        0,
        this.frames.length - 1,
      );
    }
    jump() {
      this.running = false;
      this.cursor = this.focus.index;
    }
    toggle() {
      if (this.progress === 1) this.cursor = 0;
      this.running = !this.running;
    }
    tick(dt) {
      if (!this.running) return;
      this.cursor += dt * RATE * 0.5;
      if (this.progress >= 1) this.seek(1);
    }
  }
  function read(f, pointer = false) {
    if (f.trail) {
      if (f.error) return [Maai.trail.errors[f.error][1], false];
      if (f.phase === "lit")
        return ["Las dos trayectorias llegan juntas.", true];
      if (f.phase === "pivot")
        return ["El pie queda fijo mientras cambia el frente.", true];
      if (f.phase === "carry") return ["La luz guía la curva de ambos.", true];
      return ["Avanza hasta un costado de tu pareja.", false];
    }
    if (f.wave) {
      if (f.error) return [Maai.wave.explain(f.error, pointer)[1], false];
      if (f.phase === "rise") return ["Ya recuperas la postura.", false];
      if (f.phase === "roll") {
        if (f.aligned) return ["Vuelve el apoyo. Aquí puedes soltar.", true];
        if (f.roll > Maai.wave.CLOSE)
          return ["Los pies ya se habían apoyado.", false];
        return ["El movimiento continúa. Sigue pulsando.", false];
      }
      if (!f.ready) return ["Todavía no se distingue el gesto.", false];
      const arrow = f.flow < 0 ? "←" : "→";
      if (!f.lower)
        return ["La luz queda alta. Un paso basta.  " + arrow, true];
      return [
        f.along > 0
          ? "La luz baja hacia delante. Mae  " + arrow
          : "La luz baja hacia atrás. Ushiro  " + arrow,
        true,
      ];
    }
    if (f.isUke) {
      if (f.phase === "invite")
        return ["Acércate para iniciar el contacto.", false];
      if (f.stable) return ["Las manos mantienen la conexión.", true];
      return f.offset > 0
        ? ["Se abre la distancia. Acércate.", false]
        : ["Queda poco espacio. Cede terreno.", false];
    }
    if (f.phase === "approach") {
      if (f.response === "brake" && !f.speed)
        return ["Pisaste pronto el aro. Uke frena.", false];
      if (f.response === "surge" && !f.placed)
        return ["Esperaste fuera. Uke acelera.", false];
      if (!f.placed) return ["Tus pies están fuera del aro.", false];
      if (f.gap > REACH && !f.near)
        return ["Todavía hay demasiada distancia.", false];
      if (!f.near) return ["Ya no queda espacio para entrar.", false];
      return ["Aquí tienes espacio para entrar.", true];
    }
    if (f.turn < OPEN) return ["El giro aún está en marcha.", false];
    if (f.turn > CLOSE) return ["El momento de soltar ya pasó.", false];
    return ["Ya miráis al mismo lado. Puedes soltar.", true];
  }
  return { Recorder, Replay, read, RATE };
})();
