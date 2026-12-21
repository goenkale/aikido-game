"use strict";
// La ola. The height of the hands is a visual convention for the game.
// No input prescribes how to perform a fall on a real mat.
Maai.wave = (() => {
  const { clamp, ease } = Maai.tide;
  const SCHOOL = [
    // forward (+1) or backward (-1), lower the contact, lead duration, hesitation
    [1, true, 1.6, false],
    [-1, true, 1.55, false],
    [1, false, 1.55, false],
    [-1, false, 1.29, true],
    [-1, true, 1.33, false],
    [1, true, 1.18, true],
  ];
  const OPEN = 0.47,
    LAND = 0.76,
    CLOSE = 1.06;
  const errors = {
    early: ["Antes del gesto", "Espera a ver si la luz de las manos baja."],
    level: ["Bastaba un paso", "La luz seguía alta. Usa solo la flecha."],
    direction: ["Sentido contrario", "Sigue el movimiento de las manos."],
    alone: ["Falta dirección", "Mantén la flecha y pulsa Espacio a la vez."],
    missed: ["Se fue la ola", "Cuando baje la luz, pulsa flecha y Espacio."],
    still: ["Faltó un paso", "Si la luz sigue alta, acompaña con la flecha."],
    short: ["Aún en el aire", "Suelta Espacio al volver los pies al tatami."],
    late: ["Ya tenías apoyo", "Suelta al ver los pies en el tatami."],
  };
  const touchTips = {
    level: "Con la luz alta, mantén el botón Paso.",
    alone: "Mantén el botón Ukemi del lado de la flecha.",
    missed: "Al bajar la luz, mantén Ukemi en esa dirección.",
    still: "Si la luz sigue alta, mantén Paso hacia ese lado.",
    short: "Suelta al volver los pies al tatami.",
  };
  function explain(code, pointer) {
    return pointer && touchTips[code]
      ? [errors[code][0], touchTips[code]]
      : errors[code];
  }
  function sequence(random = Math.random) {
    // Two shuffled sets. A retry preserves the exact same cue and pace.
    const steps = [];
    for (let i = 0; i < 2; i++) {
      const pool = [
        [1, true],
        [-1, true],
        [1, false],
        [-1, false],
      ];
      while (pool.length) {
        const [direction, lower] = pool.splice(
          Math.floor(random() * pool.length),
          1,
        )[0];
        steps.push([direction, lower, 1.08 + random() * 0.43, random() < 0.45]);
      }
    }
    return steps;
  }
  class Wave {
    constructor(options = {}, free = false, side = 1, random = Math.random) {
      this.wave = this.isUke = true;
      this.free = free;
      this.chapter = { name: free ? "Ola libre" : "La ola" };
      this.light = 5;
      this.steps = free ? sequence(random) : SCHOOL;
      this.startSide = this.dir = side;
      this.guide = options.guide !== false;
      this.slow = !!options.slow;
      this.retries =
        this.done =
        this.cranes =
        this.chain =
        this.longest =
        this.errors =
          0;
      this.events = [];
      this.begin();
    }
    get total() {
      return this.steps.length;
    }
    get finished() {
      return this.phase === "finish";
    }
    get assisted() {
      return this.guide && ((!this.free && this.done < 3) || this.retries >= 2);
    }
    get hints() {
      return this.guide && (!this.free || this.assisted);
    }
    get ready() {
      return this.phase === "lead" && this.lead >= OPEN;
    }
    get aligned() {
      return this.phase === "roll" && this.roll >= LAND && this.roll <= CLOSE;
    }
    get origin() {
      return 256 - 31 * this.dir;
    }
    setPhase(phase) {
      this.phase = phase;
      this.age = 0;
      this.events.push(phase);
    }
    begin() {
      const [along, lower, span, hesitation] = this.steps[this.done];
      this.along = along;
      this.flow = this.dir * along;
      this.lower = lower;
      this.span = span;
      this.hesitation = hesitation;
      this.player = this.origin;
      this.partner = 512 - this.origin;
      this.lead =
        this.roll =
        this.move =
        this.drop =
        this.travel =
        this.distance =
          0;
      this.stepTime = 0;
      this.footfall = null;
      this.pending = 0;
      this.walking = false;
      this.perfect = false;
      this.error = null;
      this.motion = null;
      this.setPhase("listen");
    }
    miss(code) {
      this.motion = this.phase;
      this.error = code;
      this.errors++;
      this.retries++;
      this.chain = 0;
      this.pending = 0;
      this.setPhase("miss");
    }
    press(axis = 0) {
      if (this.phase === "miss") {
        this.begin();
        return;
      }
      if (this.phase !== "lead" && this.phase !== "listen") return;
      if (!this.ready) return this.miss("early");
      if (!this.lower) return this.miss("level");
      // Allow the two keys to land in either order on a physical keyboard.
      if (!axis) {
        this.pending = 0.135;
        return;
      }
      if (axis !== this.flow) return this.miss("direction");
      this.pending = 0;
      this.launch = this.player;
      this.anchor = this.partner;
      this.duration = (this.along > 0 ? 1.39 : 1.28) * (this.span / 1.5) ** 0.4;
      this.walking = false;
      this.setPhase("roll");
    }
    release() {
      if (this.pending > 0) return this.miss("alone");
      if (this.phase !== "roll") return;
      if (!this.aligned) return this.miss(this.roll < LAND ? "short" : "late");
      this.smooth =
        Math.abs(this.roll - 0.91) < 0.092 && Math.abs(this.lead - 0.7) < 0.17;
      this.setPhase("rise");
    }
    resolve() {
      this.motion = this.phase;
      this.perfect = this.lower
        ? this.smooth
        : this.footfall >= 0.32 &&
          this.footfall <= 0.79 &&
          Math.abs(this.distance - this.travel) < 5;
      this.cranes += Number(this.perfect);
      this.longest = Math.max(this.longest, ++this.chain);
      this.done++;
      this.entry = this.player;
      this.retries = 0;
      this.walking = false;
      this.setPhase("lit");
    }
    receive(t) {
      this.roll = t;
      const u = clamp(t, 0, 1);
      const forward = this.along > 0;
      // The forward trajectory passes in front of tori. In the rear
      // recovery the hips rock back, then forward over the returning feet.
      const distance = forward
        ? 138 * ease(clamp(u / 0.93, 0, 1))
        : 82 * ease(clamp(u / 0.58, 0, 1)) -
          15 * ease(clamp((u - 0.59) / 0.38, 0, 1));
      this.player = this.launch + this.flow * distance;
      this.partner =
        this.anchor -
        this.dir * (forward ? 42 : 19) * ease(clamp(u / 0.72, 0, 1));
    }
    tick(delta, axis = 0) {
      const dt = delta * (this.slow ? 0.68 : 1);
      this.age += dt;
      switch (this.phase) {
        case "listen": {
          const wait = this.hesitation ? 1.18 : 0.73;
          // A small displacement before the commitment is not a request to fall.
          this.travel = this.hesitation
            ? -this.along * 7 * Math.sin((Math.PI * this.age) / wait) ** 2
            : 0;
          this.partner = 512 - this.origin + this.travel * this.dir;
          if (this.age >= wait) this.setPhase("lead");
          break;
        }
        case "lead": {
          if (this.pending > 0) {
            if (axis) {
              this.press(axis);
              return;
            }
            this.pending -= dt;
            if (this.pending <= 0) return this.miss("alone");
          }
          const limit = this.assisted ? 0.72 : 1;
          const previous = this.lead;
          this.lead = Math.min(limit, this.lead + dt / this.span);
          if (previous < OPEN && this.ready) this.events.push("cue");
          const offset = ease(clamp(this.lead / 0.85, 0, 1));
          this.drop = this.lower
            ? ease(clamp((this.lead - 0.28) / 0.32, 0, 1))
            : 0;
          this.travel = 22 * offset * this.along;
          this.partner = 512 - this.origin + this.travel * this.dir;
          const before = this.player;
          if (axis)
            this.distance = clamp(
              this.distance + axis * this.dir * 100 * dt,
              -22,
              22,
            );
          // A little weight transfer keeps the shared hand within reach.
          // Only the deliberate step (distance) can complete the encounter.
          this.player =
            this.origin +
            clamp(this.distance, this.travel - 9, this.travel + 9) * this.dir;
          this.walking = this.player !== before;
          if (this.distance * this.along > 12) this.footfall ??= this.lead;
          else this.footfall = null;
          if (this.ready) {
            if (
              axis !== 0 &&
              axis !== this.flow &&
              this.distance * this.along < -10
            )
              return this.miss("direction");
            if (!this.lower && this.distance * this.along > 12) {
              this.stepTime += dt;
              if (this.stepTime >= 0.16 && this.lead >= 0.7)
                return this.resolve();
            } else this.stepTime = 0;
          }
          if (!this.assisted && this.lead >= 1 && !this.pending)
            this.miss(this.lower ? "missed" : "still");
          break;
        }
        case "roll": {
          const previous = this.roll;
          this.receive(
            Math.min(this.assisted ? 0.92 : 2, this.roll + dt / this.duration),
          );
          if (previous < LAND && this.aligned) this.events.push("land");
          if (this.roll > CLOSE) this.miss("late");
          break;
        }
        case "rise":
          this.receive(Math.min(1.18, this.roll + dt / this.duration));
          if (this.roll >= 1.18) this.resolve();
          break;
        case "miss":
          if (this.age > 3.1) this.begin();
          break;
        case "lit":
          if (this.age >= 1.15) {
            if (this.done === this.total) {
              this.setPhase("finish");
              break;
            }
            this.from = this.player;
            this.other = this.partner;
            if (this.lower && this.along > 0) this.dir *= -1;
            this.setPhase("return");
          }
          break;
        case "return": {
          const v = ease(clamp(this.age / 0.9, 0, 1));
          this.player = this.from + (this.origin - this.from) * v;
          this.partner = this.other + (512 - this.origin - this.other) * v;
          this.distance = (this.player - this.from) * this.dir;
          this.travel = (this.partner - this.other) * this.dir;
          if (this.age >= 0.93) this.begin();
          break;
        }
      }
    }
  }
  return { Wave, SCHOOL, OPEN, LAND, CLOSE, sequence, errors, explain };
})();
