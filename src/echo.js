"use strict";
// Uke practice. Distances below refer to the stage, not to real training.
Maai.echo = (() => {
  const { ease, clamp } = Maai.tide;
  const SPACE = 64;
  // Each leg specifies the next position of tori, movement time and rest time.
  const paths = [
    [[390, 2.4, 0.74]],
    [[248, 3.0, 0.38]],
    [
      [342, 2.05, 0.42],
      [278, 1.6, 0.57],
    ],
    [
      [187, 1.8, 0.34],
      [335, 2.8, 0.28],
    ],
    [
      [236, 1.9, 0.26],
      [293, 1.23, 0.46],
      [169, 2.34, 0.16],
    ],
  ];
  const errors = {
    distant: [
      "Se rompió el contacto",
      "Avanza con tu pareja cuando se retire.",
    ],
    crowded: ["Falta espacio", "Retrocede cuando tu pareja avance."],
  };
  class Echo {
    constructor(options = {}, side = 1) {
      this.isUke = true;
      this.chapter = { name: "El eco" };
      this.dir = side;
      this.light = 3;
      this.guide = options.guide !== false;
      this.slow = !!options.slow;
      this.done = 0;
      this.chain = 0;
      this.longest = 0;
      this.cranes = 0;
      this.errors = 0;
      this.retries = 0;
      this.events = [];
      this.restart();
    }
    get total() {
      return paths.length;
    }
    get finished() {
      return this.phase === "finish";
    }
    get gap() {
      return this.dir * (this.partner - this.player);
    }
    get offset() {
      return this.gap - SPACE;
    }
    get stable() {
      return Math.abs(this.offset) <= 13;
    }
    get target() {
      return this.partner - SPACE * this.dir;
    }
    get assist() {
      return this.guide && (this.done < 2 || this.retries >= 2);
    }
    screen(x) {
      return this.dir > 0 ? x : 512 - x;
    }
    change(phase) {
      this.age = 0;
      this.phase = phase;
      this.events.push(phase);
    }
    restart() {
      const start = this.done === 0 ? 292 : paths[this.done - 1].at(-1)[0];
      this.partner = this.screen(start);
      this.player = this.screen(start - SPACE - (this.done === 0 ? 91 : 0));
      this.startLeg = this.partner;
      this.leg = 0;
      this.elapsed = 0;
      this.tension = 0;
      this.deviation = 0;
      this.rest = 0;
      this.travel = 0;
      this.distance = 0;
      this.walking = false;
      this.pace = 0;
      this.error = null;
      this.perfect = false;
      this.change(this.done ? "follow" : "invite");
    }
    press() {
      if (this.phase === "miss") this.restart();
    }
    release() {}
    miss() {
      this.error = this.offset > 0 ? "distant" : "crowded";
      this.chain = 0;
      this.errors++;
      this.retries++;
      this.change("miss");
    }
    lightUp() {
      this.perfect = this.deviation / this.age <= 8;
      this.entry = (this.player + this.partner) * 0.5;
      this.done++;
      this.chain++;
      this.longest = Math.max(this.longest, this.chain);
      this.cranes += Number(this.perfect);
      this.retries = 0;
      this.walking = false;
      this.pace = 0;
      this.change("lit");
    }
    tick(delta, axis = 0) {
      const dt =
        delta *
        (this.slow ? 0.68 : 1) *
        (this.assist && this.retries >= 2 ? 0.8 : 1);
      this.age += dt;
      if (this.phase === "finish") return;
      if (this.phase === "miss") {
        if (this.age > 2.65) this.restart();
        return;
      }
      if (this.phase === "lit") {
        if (this.age > 1.18) {
          if (this.done === this.total) this.change("finish");
          else this.restart();
        }
        return;
      }
      const x = this.player,
        previousOffset = Math.abs(this.offset);
      this.player = clamp(x + axis * 94 * dt, 46, 466);
      this.walking = this.player !== x;
      this.distance += (this.player - x) * this.dir;
      if (this.phase === "invite") {
        if (this.stable) this.change("follow");
        return;
      }
      const leg = paths[this.done][this.leg];
      const before = this.partner;
      if (leg) {
        const [to, duration, pause] = leg;
        this.elapsed += dt;
        const u = clamp((this.elapsed - pause) / duration, 0, 1);
        this.partner =
          this.startLeg + (this.screen(to) - this.startLeg) * ease(u);
        if (u === 1) {
          this.leg++;
          this.elapsed = 0;
          this.startLeg = this.partner;
        }
      }
      this.pace = (this.partner - before) / dt;
      this.travel += (this.partner - before) * -this.dir;
      // A short loss of contact can be repaired while still moving.
      const dist = Math.abs(this.offset);
      this.deviation += dist * dt;
      // Give a player who has already corrected course time to close the gap.
      const strain = dist <= 22 ? -2.2 : dist < previousOffset ? 0.25 : 1;
      this.tension = clamp(this.tension + dt * strain, 0, 1);
      if (this.tension > 0.42 || this.gap < 29 || this.gap > 116) {
        this.miss();
        return;
      }
      if (!leg) {
        this.rest = this.stable ? this.rest + dt : 0;
        if (this.rest > 0.38) this.lightUp();
      }
    }
  }
  return { Echo, errors, paths };
})();
