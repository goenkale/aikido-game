"use strict";
// La estela. Local distances are measured on the floor, before projection.
// The two people approach as a function of distance walked, not wall time.
Maai.trail = (() => {
  const { clamp, ease } = Maai.tide;
  const { sin, cos, abs, atan2, hypot, PI } = Math;
  const SPEED = 81,
    EDGE = 148,
    REACH = 44,
    FLOW_RADIUS = 31,
    BLOOM = 15;
  // Approach angle, relative stride of uke, then flower positions in the
  // approach frame. Negative longitudinal coordinates face the player.
  const paths = [
    [0, 0.87, [[-77, -22]]],
    [180, 0.83, [[-78, 64]]],
    [
      90,
      1.05,
      [
        [-59, -31],
        [-81, 31],
      ],
    ],
    [
      -45,
      0.72,
      [
        [-48, 47],
        [-92, -15],
      ],
    ],
    [
      135,
      0.94,
      [
        [-60, -34],
        [-84, 52],
        [-33, 75],
      ],
    ],
  ];
  const errors = {
    same: ["Mismo costado", "La estela rosa es tu entrada anterior. Cámbiala."],
    clash: ["De frente", "Ábrete un poco al entrar. Busca su costado."],
    apart: ["Sin contacto", "Te alejaste demasiado de la línea azul."],
    yielding: ["Faltó entrar", "Avanza hacia tu pareja mientras te apartas."],
    reverse: [
      "A contracorriente",
      "Gira poco a poco. Sigue la flecha de la luz.",
    ],
    bank: ["Al borde del agua", "Traza la curva antes de llegar al borde."],
    lost: ["Se apagó la luz", "Acorta el recorrido entre las flores."],
  };
  const at = (angle, x, y = 0) => ({
    x: x * cos(angle) - y * sin(angle),
    y: x * sin(angle) + y * cos(angle),
  });
  const point = (angle, x, y, d, offset = 0) => {
    const local = at(angle, d, offset);
    return { x: x + local.x, y: y + local.y };
  };
  function course(index, mirror) {
    const [degrees, pace, flowers] = paths[index];
    const axis = (degrees * PI) / 180 + (mirror ? PI : 0);
    return { axis, pace, flowers: flowers.map(([x, y]) => at(axis, x, y)) };
  }
  // Estimate the meeting point for a straight path from *here* to the
  // flank, taking into account the partner's stride on this board.
  function gates(f) {
    const { axis, pace } = f.route;
    const player = at(-axis, f.x, f.y);
    return [-REACH, REACH].map((lateral) => {
      let lo = player.x,
        hi = f.advance - 16;
      for (let i = 0; i < 10; i++) {
        const s = (lo + hi) / 2;
        if (s + pace * hypot(s - player.x, lateral - player.y) < f.advance - 16)
          lo = s;
        else hi = s;
      }
      return at(axis, hi, lateral);
    });
  }
  const along = (x, y, axis) => x * cos(axis) + y * sin(axis);
  const fields = [
    "phase",
    "x",
    "y",
    "ux",
    "uy",
    "advance",
    "length",
    "carry",
    "heading",
    "pivot",
    "offset",
    "centerX",
    "centerY",
    "flower",
    "limit",
    "startX",
    "startY",
    "error",
  ];
  class Trail {
    constructor(options = {}, mirror = false, previous = null) {
      this.trail = true;
      this.mirror = mirror;
      this.previous = previous;
      this.traces = [];
      this.chapter = { name: previous ? "Otra orilla" : "La estela" };
      this.guide = options.guide !== false;
      this.slow = !!options.slow;
      this.total = paths.length;
      this.done =
        this.cranes =
        this.longest =
        this.chain =
        this.errors =
        this.retries =
          0;
      this.events = [];
      this.begin();
    }
    get finished() {
      return this.phase === "finish";
    }
    get repeated() {
      return this.error === "same";
    }
    get assisted() {
      return this.guide && (this.done < 2 || this.retries >= 2);
    }
    get walking() {
      return this.phase === "enter" || this.phase === "carry";
    }
    get locked() {
      return !this.walking && this.phase !== "miss";
    }
    get canUndo() {
      return this.path.length > 1 && !this.locked;
    }
    setPhase(phase) {
      this.phase = phase;
      this.age = 0;
      this.destination = null;
      this.events.push(phase);
    }
    begin() {
      this.route = course(this.done, this.mirror);
      this.route.trace = this.previous?.[this.done];
      const { axis } = this.route;
      const start = at(axis, 100);
      this.advance = 100;
      this.x = -start.x;
      this.y = -start.y;
      this.ux = start.x;
      this.uy = start.y;
      this.heading = axis;
      this.length = this.carry = this.flower = this.pivot = this.offset = 0;
      this.startX = this.startY = this.centerX = this.centerY = this.limit = 0;
      this.error = null;
      this.perfect = false;
      this.path = [];
      this.setPhase("enter");
      this.record();
    }
    record(force = false) {
      const last = this.path.at(-1);
      const distance = this.length + this.pivot * 52 + this.carry;
      if (!force && last && distance - last.distance < 1) return;
      const frame = {
        trail: true,
        route: this.route,
        distance,
        done: this.done,
      };
      for (const field of fields) frame[field] = this[field];
      this.path.push(frame);
    }
    archive() {
      // Sample by progress. Never record the time spent considering a move.
      const path = this.path;
      const count = Math.min(path.length, 120);
      if (count < 2) return path.slice();
      return Array.from(
        { length: count },
        (_, i) => path[Math.round((i * (path.length - 1)) / (count - 1))],
      );
    }
    miss(code) {
      this.error = code;
      this.retries++;
      if (!this.repeated) {
        this.errors++;
        this.chain = 0;
      }
      this.setPhase("miss");
      this.record(true);
    }
    press() {
      if (this.walking || this.phase === "miss") this.begin();
    }
    release() {}
    undo() {
      if (!this.canUndo) return;
      const from = this.path.at(-1).distance;
      const switchSide = this.repeated;
      while (this.path.length > 1) {
        this.path.pop();
        const f = this.path.at(-1);
        // Keep the new heading visible when undoing the first shared step.
        if (f.phase === "pivot") continue;
        if (
          !switchSide &&
          (from - f.distance >= 37 || (f.phase === "carry" && f.carry === 0))
        )
          break;
      }
      const f = this.path.at(-1);
      for (const field of fields) this[field] = f[field];
      this.age = 0;
      this.destination = null;
      this.events.push("undo");
    }
    aim(x, y) {
      if (!this.walking || !Number.isFinite(x) || !Number.isFinite(y)) return;
      // Aiming at the near edge of a suggested flank should still take
      // the player through it. Keep the chosen direction, including errors.
      const length = hypot(x - this.x, y - this.y);
      const targetX = x,
        targetY = y;
      if (
        this.phase === "enter" &&
        length > 1 &&
        gates(this).some((p) => hypot(p.x - x, p.y - y) < 14)
      ) {
        x += ((x - this.x) * 25) / length;
        y += ((y - this.y) * 25) / length;
      }
      this.destination = { x, y, targetX, targetY, nearest: Infinity };
    }
    meet() {
      const { axis, flowers } = this.route;
      const side = along(this.x, this.y, axis + PI / 2);
      if (along(this.x, this.y, axis) < -55) return this.miss("yielding");
      if (abs(side) < 31) return this.miss("clash");
      if (abs(side) > 57) return this.miss("apart");
      if (this.route.trace?.side === Math.sign(side)) return this.miss("same");
      this.offset = side / 2;
      this.startX = this.x;
      this.startY = this.y;
      this.centerX = this.ux - sin(axis) * this.offset;
      this.centerY = this.uy + cos(axis) * this.offset;
      // Measure detours relative to a direct line through this route.
      let x = this.centerX,
        y = this.centerY;
      for (const goal of flowers) {
        this.limit += hypot(x - goal.x, y - goal.y);
        ({ x, y } = goal);
      }
      this.setPhase("pivot");
      this.record(true);
    }
    enter(dx, dy, ds) {
      const { axis, pace } = this.route;
      // Stop exactly at the crossing, independently of refresh rate.
      const closing = pace + along(dx, dy, axis);
      const remaining = this.advance - 16 - along(this.x, this.y, axis);
      const meet = closing > 0 && ds * closing >= remaining;
      if (meet) ds = remaining / closing;
      this.x += dx * ds;
      this.y += dy * ds;
      this.length += ds;
      this.advance -= ds * pace;
      const u = at(axis, this.advance);
      this.ux = u.x;
      this.uy = u.y;
      if (hypot(this.x, this.y) > EDGE || this.advance < -EDGE)
        return this.miss("bank");
      if (meet) return this.meet();
      this.record();
    }
    turn(dt) {
      this.pivot = clamp(this.pivot + dt / 0.61, 0, 1);
      const t = ease(this.pivot);
      const a = this.route.axis;
      // The forward foot stays planted. Swing the hips to the open side.
      this.heading = a - Math.sign(this.offset) * PI * t;
      const p = point(
        a,
        this.startX,
        this.startY,
        8 * (1 - cos(t * PI)),
        Math.sign(this.offset) * 8 * sin(t * PI),
      );
      this.x = p.x;
      this.y = p.y;
      if (this.pivot === 1) this.setPhase("carry");
      this.record(this.pivot === 1);
    }
    steer(dx, dy, ds) {
      const delta = atan2(dy, dx) - this.heading;
      const angle = atan2(sin(delta), cos(delta));
      if (abs(angle) > PI * 0.82) return this.miss("reverse");
      // Both people follow concentric arcs. Radius > half the widest
      // contact, so even the inside partner keeps travelling forward.
      const step = clamp(angle, -ds / FLOW_RADIUS, ds / FLOW_RADIUS);
      this.centerX += ds * cos(this.heading + step * 0.5);
      this.centerY += ds * sin(this.heading + step * 0.5);
      this.heading += step;
      this.carry += ds;
      const x = sin(this.heading) * this.offset,
        y = -cos(this.heading) * this.offset;
      this.x = this.centerX + x;
      this.y = this.centerY + y;
      this.ux = this.centerX - x;
      this.uy = this.centerY - y;
      if (Math.max(hypot(this.x, this.y), hypot(this.ux, this.uy)) > EDGE)
        return this.miss("bank");
      const goal = this.route.flowers[this.flower];
      if (hypot(this.centerX - goal.x, this.centerY - goal.y) <= BLOOM) {
        this.flower++;
        if (this.flower === this.route.flowers.length) {
          // In the return round the other flank can force a longer arc.
          const allowance = this.previous ? 55 : 12;
          this.perfect =
            abs(abs(this.offset) * 2 - REACH) <= 8 &&
            this.carry <= this.limit + allowance &&
            this.length < 132;
          this.cranes += Number(this.perfect);
          this.longest = Math.max(this.longest, ++this.chain);
          this.setPhase("lit");
          this.record(true);
          this.traces.push(this.trace());
          this.done++;
          this.retries = 0;
          return;
        }
        this.destination = null;
        this.events.push("bloom");
        this.record(true);
        return;
      }
      if (this.carry > this.limit + 120) return this.miss("lost");
      this.record();
    }
    trace() {
      // Rotate both strokes into the next bank's coordinates. Keep no
      // frame references: repeated rounds must never form a linked history.
      const start = this.path.find((f) => f.pivot === 1);
      const entry = [],
        curve = [[-start.centerX, -start.centerY, 0]];
      for (const f of this.archive()) {
        if (f.phase === "enter") entry.push([-f.x, -f.y]);
        if (f.carry > 0) curve.push([-f.centerX, -f.centerY, f.carry]);
      }
      entry.push([-this.startX, -this.startY]);
      return { entry, curve, side: Math.sign(this.offset), length: this.carry };
    }
    comparison() {
      const last = this.route.trace;
      if (!last || this.phase !== "lit") return "";
      return difference(this.carry, last.length);
    }
    tick(delta, x = 0, y = 0) {
      const dt = delta * (this.slow ? 0.68 : 1);
      this.age += dt;
      if (this.phase === "lit") {
        if (this.age >= (this.previous ? 2.6 : 1.8)) {
          if (this.done === this.total) this.setPhase("finish");
          else this.begin();
        }
        return;
      }
      if (this.phase === "pivot") return this.turn(dt);
      if (!this.walking) return;
      let ds = SPEED * dt;
      if (x || y) this.destination = null;
      if (this.destination) {
        const entering = this.phase === "enter";
        x = this.destination.x - (entering ? this.x : this.centerX);
        y = this.destination.y - (entering ? this.y : this.centerY);
        const length = hypot(x, y);
        // A tight pointer turn can miss its destination. Stop at the
        // closest pass rather than chasing the cursor around in circles.
        if (
          length < 0.7 ||
          (length < 24 && length > this.destination.nearest + 1)
        ) {
          this.destination = null;
          return;
        }
        this.destination.nearest = Math.min(this.destination.nearest, length);
        ds = Math.min(ds, length);
      }
      const norm = hypot(x, y);
      if (!norm) return;
      if (this.phase === "enter") this.enter(x / norm, y / norm, ds);
      else this.steer(x / norm, y / norm, ds);
    }
  }
  function difference(now, before) {
    const pct = Math.round(100 * (now / before - 1));
    return pct === 0
      ? "La luz recorrió la misma distancia"
      : "La luz recorrió un " + abs(pct) + (pct > 0 ? " % más" : " % menos");
  }
  // Both lights advance by the same floor distance. The interpolation
  // uses measured arc length, independent of how often a frame was saved.
  function lightAt(stroke, distance) {
    for (let i = 1; i < stroke.length; i++) {
      const [x, y, a] = stroke[i - 1],
        [u, v, b] = stroke[i];
      if (distance <= b) {
        const t = (distance - a) / (b - a);
        return [x + (u - x) * t, y + (v - y) * t];
      }
    }
    return stroke.at(-1).slice(0, 2);
  }
  class Comparison {
    constructor(g, paused = false) {
      this.g = g;
      this.index = 0;
      this.running = !paused;
      this.step(0);
    }
    step(by) {
      const g = this.g;
      this.index = (this.index + by + g.total) % g.total;
      this.route = course(this.index, g.mirror);
      const a = g.previous[this.index],
        b = g.traces[this.index];
      // Traces are prepared for the *next* crossing. Only the newest
      // stroke needs to be brought back into the current view.
      this.strokes = [a.curve, b.curve.map(([x, y, d]) => [-x, -y, d])];
      this.long = Math.max(a.length, b.length);
      this.short = Math.min(a.length, b.length);
      this.note = difference(b.length, a.length);
      this.title = "Recorrido " + (this.index + 1) + " / " + g.total;
      this.distance = 0;
    }
    get progress() {
      return clamp(this.distance / this.long, 0, 1);
    }
    get lights() {
      return this.strokes.map((stroke) =>
        lightAt(stroke, Math.max(0, this.distance)),
      );
    }
    arrived(i) {
      return this.distance >= this.strokes[i].at(-1)[2];
    }
    seek(part) {
      this.running = false;
      this.distance = clamp(part, 0, 1) * this.long;
    }
    jump() {
      this.running = false;
      this.distance = this.short;
    }
    toggle() {
      if (!this.running && this.progress === 1) this.distance = 0;
      this.running = !this.running;
    }
    tick(dt) {
      if (!this.running) return;
      this.distance += dt * 48;
      if (this.distance > this.long + 60) this.distance = -22;
    }
  }
  return { Trail, Comparison, paths, errors, gates, at, EDGE, REACH, BLOOM };
})();
