"use strict";
// World units are pixels on the 512 × 288 stage, time is in seconds.
globalThis.Maai ??= {};
Maai.tide = (() => {
  const HOME = 130,
    WIDTH = 512,
    WALK = 112;
  const REACH = 92,
    OPEN = 0.83,
    CLOSE = 1.16;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (t) => t * t * (3 - 2 * t);
  const chapters = [
    {
      name: "La orilla",
      theme: "Ma-ai",
      light: 0,
      radius: 24,
      margin: 23,
      // Distance of the pool of light from the starting side, pace, change.
      steps: [
        [130, 50],
        [211, 48],
        [171, 59],
        [230, 67],
      ],
    },
    {
      name: "El viento",
      theme: "Irimi",
      light: 1,
      radius: 21,
      margin: 20,
      steps: [
        [193, 76],
        [158, 52, "rush"],
        [221, 68, "wait"],
        [173, 78, "rush"],
        [212, 84],
      ],
    },
    {
      name: "Mar de luna",
      theme: "Tenkan",
      light: 2,
      radius: 19,
      margin: 18,
      steps: [
        [218, 80, "wait"],
        [177, 90],
        [235, 61, "rush"],
        [154, 78, "wait"],
        [197, 85, "rush"],
        [228, 94],
      ],
    },
  ];
  // Within a pair both approaches are identical up to reflection. The player
  // determines the partner's response by reaching the light first or waiting.
  const duet = {
    name: "Dos aguas",
    light: 4,
    radius: 20,
    margin: 20,
    steps: [
      [183, 66],
      [183, 66],
      [175, 83],
      [175, 83],
    ],
  };
  const DECISION = 172;
  const messages = {
    brake: [
      "Giro logrado · Pausa repetida",
      "Espera fuera hasta que acelere. Luego avanza.",
    ],
    surge: [
      "Giro logrado · Impulso repetido",
      "Pisa el aro antes para que tu pareja frene.",
    ],
    away: ["Fuera de la luz", "Coloca los pies en el reflejo antes de entrar."],
    early: [
      "Demasiado lejos",
      "Las manos no se encuentran. Deja que se acerque.",
    ],
    late: ["Sin espacio", "Entra antes de que tu pareja llegue a tus pies."],
    short: ["Giro incompleto", "Mantén hasta que ambos miréis al mismo lado."],
    long: [
      "El giro se pasó",
      "Suelta en cuanto avancéis en la misma dirección.",
    ],
  };
  class Tide {
    constructor(index = 0, options = {}) {
      this.index = index;
      this.duet = index === "duet";
      this.required = null;
      this.chapter = this.duet ? duet : chapters[index];
      this.guide = options.guide !== false;
      this.slow = options.slow === true;
      this.done = 0;
      this.errors = 0;
      this.chain = 0;
      this.longest = 0;
      this.cranes = 0;
      this.time = 0;
      this.events = [];
      this.begin();
    }
    get gap() {
      return (this.uke - this.player) * this.dir;
    }
    get placed() {
      return Math.abs(this.player - this.pool) <= this.chapter.radius;
    }
    get near() {
      return Math.abs(this.gap - REACH) <= this.chapter.margin;
    }
    get ready() {
      return this.near && this.placed;
    }
    get aligned() {
      return this.turn >= OPEN && this.turn <= CLOSE;
    }
    get assisted() {
      return (
        this.guide && ((this.index === 0 && this.done < 2) || this.retries >= 2)
      );
    }
    get brighter() {
      return this.guide && ((!this.duet && this.index < 2) || this.assisted);
    }
    get light() {
      return this.chapter.light;
    }
    get total() {
      return this.chapter.steps.length;
    }
    get finished() {
      return this.phase === "finish";
    }
    setPhase(p) {
      this.phase = p;
      this.age = 0;
      this.events.push(p);
    }
    begin(retry = false) {
      this.setPhase("approach");
      this.retries = retry ? this.retries + 1 : 0;
      this.dir = this.done % 2 === 0 ? 1 : -1;
      const [x, pace, style] = this.chapter.steps[this.done];
      this.pace = pace;
      this.style = style;
      this.player = this.dir === 1 ? HOME : WIDTH - HOME;
      this.pool = this.dir === 1 ? x : WIDTH - x;
      this.uke = WIDTH - this.player;
      this.turn = 0;
      this.distance = 0;
      this.travel = 0;
      this.walking = false;
      this.perfect = false;
      this.error = null;
      this.repeated = false;
      this.response = null;
      this.arrived = false;

      this.waitForFeet =
        this.assisted &&
        !this.placed &&
        (!this.duet || this.required === "brake");
      this.entry = 0;
      this.entryUke = 0;
      this.hold = 0;
    }
    get speed() {
      if (this.waitForFeet) return 0;
      if (this.response === "brake")
        return this.hold < 0.62 ? 0 : this.pace * 0.86;
      if (this.response === "surge") return this.pace * 1.35;
      const d = (this.uke - this.pool) * this.dir;
      if (this.style === "wait" && d <= 151 && this.hold < 0.7) return 0;
      if (this.style === "rush" && d <= 148) return this.pace * 1.52;
      return this.pace;
    }
    miss(code) {
      this.error = code;
      this.errors++;
      this.chain = 0;
      this.setPhase("miss");
    }
    press() {
      if (this.phase === "miss") {
        this.begin(true);
        return;
      }
      if (this.phase !== "approach") return;
      if (!this.placed) return this.miss("away");
      if (!this.near) return this.miss(this.gap > REACH ? "early" : "late");
      this.entry = this.player;
      this.entryUke = this.uke;
      this.precise =
        Math.abs(this.entry - this.pool) < 11 &&
        Math.abs(this.gap - REACH) < 11;
      // Faster approaches shorten the turn. No independent timing dial.
      this.duration = clamp(1.75 - this.speed * 0.0075, 0.84, 1.42);
      this.walking = false;
      this.setPhase("turn");
    }
    release() {
      if (this.phase !== "turn") return;
      if (!this.aligned) return this.miss(this.turn < OPEN ? "short" : "long");
      if (this.duet) {
        // A successful repeat is still good practice. Keep the streak, but
        // only light the second lantern after experiencing both responses.
        if (this.required && this.response !== this.required) {
          this.error = this.response;
          this.repeated = true;
          this.setPhase("miss");
          return;
        }
        this.required = this.required
          ? null
          : this.response === "brake"
            ? "surge"
            : "brake";
      }
      this.perfect = this.precise && Math.abs(this.turn - 1) < 0.091;
      this.cranes += Number(this.perfect);
      this.done++;
      this.chain++;
      this.longest = Math.max(this.chain, this.longest);
      this.setPhase("lit");
    }
    pose(t) {
      this.turn = t;
      const u = clamp(t, 0, 1);
      const side = this.dir;
      this.player =
        this.entry +
        side * (Math.sin(u * Math.PI) * 8 + ease(Math.min(u * 1.65, 1)) * 38);
      this.uke = this.entryUke + (this.entry - 32 * side - this.entryUke) * u;
    }
    // Called with small steps, also when the display has a low refresh rate.
    tick(delta, axis = 0) {
      const dt = delta * (this.slow ? 0.68 : 1);
      this.age += dt;
      this.time += dt;
      switch (this.phase) {
        case "approach": {
          if (this.assisted && this.ready && this.gap <= REACH) {
            this.walking = false;
            return;
          }
          const prev = this.player;
          this.player = clamp(this.player + axis * WALK * dt, 55, WIDTH - 55);
          this.distance += (this.player - prev) * this.dir;
          this.walking = prev !== this.player;
          if (this.duet && !this.response) {
            if (this.placed) this.arrived = true;
            if ((this.uke - this.pool) * this.dir <= DECISION) {
              this.response = this.arrived ? "brake" : "surge";
              this.events.push(this.response);
            }
          }
          if (this.waitForFeet) {
            if (this.placed) this.waitForFeet = false;
            return;
          }
          if (this.age < 0.55) return;
          // On retries leave time to act *after* the fast approach starts.
          if (
            this.assisted &&
            this.response === "surge" &&
            !this.placed &&
            (this.uke - this.pool) * this.dir < 140
          ) {
            this.waitForFeet = true;
            return;
          }
          const v = this.speed;
          if (!v) this.hold += dt;
          this.uke -= this.dir * v * dt;
          this.travel += v * dt;
          if (this.gap < REACH - this.chapter.margin)
            this.miss(this.placed ? "late" : "away");
          break;
        }
        case "turn": {
          const t = this.turn + dt / this.duration;
          this.pose(this.assisted ? Math.min(t, 1) : t);
          if (this.turn > CLOSE) this.miss("long");
          break;
        }
        case "miss":
          if (this.age > 2.65) this.begin(true);
          break;
        case "lit": {
          this.pose(Math.min(1, this.turn + dt * 1.5));
          if (this.age >= 1.12) {
            if (this.done === this.total) this.setPhase("finish");
            else this.setPhase("return");
          }
          break;
        }
        case "return": {
          const u = ease(Math.min(1, this.age / 0.85));
          const end = this.dir === 1 ? WIDTH - HOME : HOME;
          this.player =
            this.entry + this.dir * 38 + (end - this.entry - this.dir * 38) * u;
          this.uke =
            this.entry -
            this.dir * 32 +
            (WIDTH - end - this.entry + this.dir * 32) * u;
          this.distance = this.player;
          this.travel = this.uke;
          if (this.age >= 0.85) this.begin();
          break;
        }
      }
    }
  }
  return { Tide, chapters, duet, messages, REACH, OPEN, CLOSE, clamp, ease };
})();
