"use strict";
Maai.study = (() => {
  const { fps, phases, aiPhases, last, entry } = Maai.ikkyo;
  const { clamp, ramp } = Maai.rig;
  const views = [
    ["Oblicua", 203, 22],
    ["Perfil", 0, 10],
    ["Frontal", 150, 27],
    ["Cenital", 28, 90],
  ];
  // Ai hanmi approaches from the other side. Look across the open
  // forearm, then show the free hand from the reverse angle in profile.
  const aiViews = [
    ["Oblicua", 15, 24],
    ["Perfil", 180, 12],
    ["Lateral", 88, 14],
    ["Frontal", 144, 27],
    views[3],
  ];
  // Stay on tori's side through the step. The other presets (including
  // the view from uke's free arm) and manual orbits stay fixed.
  function aiAngle(f) {
    const turn = ramp(f, 80, 114) * (1 - ramp(f, 143, 180));
    return [(375 - 57 * turn) % 360, 24 - 7 * turn];
  }
  const guides = ["Guías", "Apoyos", "Contacto", "Rastro"];
  const zooms = ["General", "Manos", "Pies"];
  const modes = ["Continuo", "Por fases", "Bucle fase", "Bucle todo"];
  const speeds = [1, 0.5, 0.25];
  const cue = [37, 64, 108, 151];
  const verbs = ["Entrada", "Desequilibrio", "Descenso", "Inmovilización"];
  const glyph = { up: "↑", right: "→", down: "↓", action: "Espacio", one: "1" };
  const pad = (n) => String(n).padStart(3, "0");

  // This rehearsal has no access to the campaign save. Guided and
  // unprompted passes precede a timed single-key trial in the same visit.
  class Rehearsal {
    constructor(ai) {
      this.ai = ai;
      this.pass = 0;
      this.restart();
    }
    restart() {
      this.index = 0;
      this.trigger = null;
      this.state = "ready";
    }
    get expected() {
      return this.pass === 2
        ? "one"
        : ["up", "right", "down", "action"][this.index];
    }
    get title() {
      return ["Con ayuda", "De memoria", "Con una tecla"][this.pass];
    }
    get hint() {
      const name = glyph[this.expected];
      const verb = this.ai && this.index === 2 ? "Irimi II" : verbs[this.index];
      switch (this.state) {
        case "ready":
          return [
            "Aprende la secuencia para habilitar la tecla 1.",
            "Repite la secuencia sin pistas.",
            "Pulsa 1 justo cuando uke te agarre.",
          ][this.pass];
        case "waiting":
          return this.pass === 0
            ? verb + " · Pulsa " + name
            : "¿Qué movimiento sigue?";
        case "mistake":
          return "Tocaba " + name + " · Vuelve a probar.";
        case "early":
          return "Aún no había agarre. Espera al contacto.";
        case "late":
          return "Pasó el momento de entrar. Prueba antes.";
        case "done":
          return [
            "Secuencia completada. Ahora sin pistas.",
            "Ya puedes probar la tecla 1 en este ensayo.",
            "Ikkyo ejecutado con una tecla.",
          ][this.pass];
        case "moving":
          return this.pass === 2 && this.index === 0
            ? "Pulsa 1 al ver el agarre."
            : "Observa el movimiento.";
      }
    }
    get pending() {
      return (
        this.state === "waiting" ||
        (this.pass === 2 && this.state === "moving" && this.index === 0)
      );
    }
    input(view, id) {
      if (id === "restart") {
        this.restart();
        view.seek(0);
        return;
      }
      if (
        id === "toggle" ||
        (id === "action" && (!this.pending || this.pass === 2))
      ) {
        if (this.state === "moving") {
          view.running = !view.running;
          return;
        }
        if (this.pending) return;
        if (this.state === "done") this.pass = Math.min(this.pass + 1, 2);
        this.index = 0;
        this.trigger = null;
        this.state = "moving";
        view.seek(0);
        view.running = true;
        return;
      }
      if (!Object.hasOwn(glyph, id)) return;
      if (!this.pending) return;
      if (this.pass === 2) {
        if (id !== "one" || !view.running) return;
        if (view.frame < entry.start) {
          this.state = "early";
          view.running = false;
          return;
        }
        this.trigger = view.frame;
      } else if (id !== this.expected) {
        this.state = "mistake";
        view.running = false;
        return;
      }
      this.index++;
      this.state = "moving";
      view.running = true;
    }
    advance(view, next) {
      if (this.pass === 2 && this.index === 0 && next >= entry.end - 1e-8) {
        view.seek(entry.end);
        this.state = "late";
      } else if (
        this.pass < 2 &&
        this.index < cue.length &&
        next >= cue[this.index]
      ) {
        view.seek(cue[this.index]);
        this.state = "waiting";
      } else if (next >= last) {
        view.seek(last);
        this.state = "done";
      } else view.time = next;
    }
  }

  class Study {
    constructor(slow = false, ai = false, calm = false) {
      this.calm = calm;
      this.ai = ai;
      this.hanmi = ai ? "Ai hanmi" : "Gyaku hanmi";
      this.phases = ai ? aiPhases : phases;
      this.views = ai ? aiViews : views;
      this.time = 0;
      this.running = false;
      this.mirror = false;
      this.mode = 0;
      this.guide = 0;
      this.zoom = 0;
      this.speed = slow ? 1 : 0;
      this.help = false;
      this.preset(0);
      this.trial = null;
    }
    get id() {
      return this.ai ? "ai-hanmi" : "ikkyo";
    }
    get frame() {
      return Math.floor(this.time + 1e-8);
    }
    get index() {
      return this.phases.findLastIndex((p) => p.start <= this.frame);
    }
    get current() {
      return this.phases[this.index];
    }
    get viewName() {
      return this.views[this.view]?.[0] ?? "Libre";
    }
    get label() {
      let detail = this.trial ? this.trial.hint : this.current.note;
      if (this.trial?.trigger != null)
        detail += " Entrada en F" + pad(this.trial.trigger) + ".";
      return (
        "Laboratorio de Katatedori Ikkyo Omote. " +
        this.hanmi +
        ". " +
        this.current.name +
        ". Muñeca " +
        (this.mirror ? "izquierda" : "derecha") +
        " de tori. Vista " +
        this.viewName +
        ". " +
        zooms[this.zoom] +
        ". " +
        (this.guide ? guides[this.guide] + ". " : "") +
        (this.running
          ? "Reproduciendo. "
          : "Pausa. Fotograma " + this.frame + ". ") +
        detail
      );
    }
    get reference() {
      return (
        "F" +
        pad(this.frame) +
        " · " +
        this.current.name +
        " · Tori " +
        (this.mirror ? "I" : "D") +
        " · " +
        this.viewName +
        " (" +
        this.yaw +
        "°, " +
        this.pitch +
        "°) · " +
        zooms[this.zoom] +
        (this.guide ? " · " + guides[this.guide] : "")
      );
    }
    get angles() {
      if (this.view < 0) return this.manual;
      if (this.ai && this.view === 0)
        return this.calm ? [318, 17] : aiAngle(this.frame);
      return this.views[this.view].slice(1);
    }
    get yaw() {
      return Math.round(this.angles[0]) % 360;
    }
    get pitch() {
      return Math.round(this.angles[1]);
    }
    preset(index) {
      this.view = index;
    }
    orbit(yaw, pitch) {
      this.view = -1;
      this.manual = [
        ((Math.round(yaw) % 360) + 360) % 360,
        clamp(Math.round(pitch), 5, 90),
      ];
    }
    restoreCamera({ view, yaw, pitch }) {
      // Older notes refer to fixed presets by index. Preserve the recorded
      // angle even when a new preset or a tracking shot replaces that index.
      this.preset(view);
      if (view < 0) return this.orbit(yaw, pitch);
      if (this.yaw === yaw && this.pitch === pitch) return;
      const match = this.views.findIndex(
        ([, y, p], i) => i > 0 && y === yaw && p === pitch,
      );
      if (match >= 0) this.preset(match);
      else this.orbit(yaw, pitch);
    }
    seek(n) {
      this.running = false;
      this.time = clamp(Math.round(n), 0, last);
    }
    jump(i) {
      this.seek(this.phases[clamp(i, 0, this.phases.length - 1)].mark);
    }
    activate(id) {
      if (this.help) {
        if (["back", "toggle", "help", "action"].includes(id))
          this.help = false;
        return;
      }
      switch (id) {
        case "help":
          this.running = false;
          this.help = true;
          return;
        case "view":
          this.preset((this.view + 1) % this.views.length);
          return;
        case "side":
          this.mirror = !this.mirror;
          return;
        case "guide":
          this.guide = (this.guide + 1) % guides.length;
          return;
        case "zoom":
          this.zoom = (this.zoom + 1) % zooms.length;
          return;
        case "speed":
          this.speed = (this.speed + 1) % speeds.length;
          return;
        case "trial":
          if (this.trial) {
            this.trial = null;
            const { frame, ...view } = this.returnView;
            Object.assign(this, view);
            this.seek(frame);
          } else {
            const { frame, guide, zoom, mirror, manual, view, speed } = this;
            this.returnView = {
              frame,
              guide,
              zoom,
              mirror,
              manual,
              view,
              speed,
            };
            this.guide = this.zoom = 0;
            this.preset(0);
            this.trial = new Rehearsal(this.ai);
            this.seek(0);
          }
          return;
      }
      if (this.trial) return this.trial.input(this, id);
      if (id.startsWith("phase")) return this.jump(Number(id.slice(5)));
      switch (id) {
        case "mode":
          this.mode = (this.mode + 1) % modes.length;
          break;
        case "left":
          this.seek(this.frame - 1);
          break;
        case "right":
          this.seek(this.frame + 1);
          break;
        case "up":
          this.jump(this.index - 1);
          break;
        case "down":
          this.jump(this.index + 1);
          break;
        case "first":
          this.seek(0);
          break;
        case "last":
          this.seek(last);
          break;
        case "action":
        case "toggle":
          if (!this.running && this.frame === last)
            this.seek(this.mode === 2 ? this.current.start : 0);
          this.running = !this.running;
          break;
      }
    }
    tick(dt) {
      if (!this.running || this.help) return;
      const next = this.time + dt * fps * speeds[this.speed];
      if (this.trial) return this.trial.advance(this, next);
      if (this.mode === 1) {
        const ahead = this.phases.find((p) => p.mark > this.frame);
        if (ahead && next >= ahead.mark - 1e-8) return this.seek(ahead.mark);
      }
      if (this.mode >= 2) {
        const start = this.mode === 2 ? this.current.start : 0;
        const end =
          (this.mode === 2 ? this.phases[this.index + 1]?.start : null) ??
          last + 1;
        this.time = start + ((next - start) % (end - start));
        if (this.time >= end - 1e-8) this.time = start;
      } else if (next >= last - 1e-8) this.seek(last);
      else this.time = next;
    }
  }
  return {
    Study,
    views,
    aiViews,
    aiAngle,
    guides,
    zooms,
    speeds,
    modes,
    pad,
    glyph,
  };
})();
