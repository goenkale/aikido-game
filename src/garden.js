"use strict";
Maai.garden = (() => {
  const { sin, cos, abs, round, PI, min, max } = Math;
  const { screen, SY } = Maai.pond;
  const { at, BLOOM, gates, errors } = Maai.trail;
  const { text, icon, gold, ivory, diamond, brush, width } = Maai.ui;
  const ink = "#0c1023",
    mint = "#91ffdc",
    peach = "#ff936a";
  const clothes = [
    [
      "#8b8398",
      "#c2b9c3",
      "#fff0d4",
      "#fffde2",
      "#282340",
      "#524562",
      "#91736f",
    ],
    [
      "#174654",
      "#237278",
      "#46a69b",
      "#a7e4c5",
      "#132839",
      "#305765",
      "#808879",
    ],
  ];

  function contact(f) {
    // Bring the arms slightly forward in profile so the facing of both
    // people stays legible even when one stands directly behind the other.
    const reach = 6 + 8 * abs(cos(f.heading));
    const a = f.pivot < 1 ? f.route.axis + PI : f.heading;
    return screen(
      (f.x + f.ux) * 0.5 + cos(a) * reach,
      (f.y + f.uy) * 0.5 + sin(a) * reach,
    );
  }
  function body(p, f, partner, t) {
    const { ctx, line, oval, box, poly } = p;
    const [low, mid, high, edge, hakama, fold, rim] = clothes[Number(partner)];
    const [x, y] = partner ? screen(f.ux, f.uy) : screen(f.x, f.y);
    const angle = partner && f.pivot < 1 ? f.route.axis + PI : f.heading;
    const dx = cos(angle),
      dy = sin(angle),
      face = dx >= 0 ? 1 : -1;
    const attached = f.offset !== 0;
    const arc =
      (f.heading - f.route.axis + Math.sign(f.offset) * PI) * f.offset;
    const stride = partner
      ? 100 - f.advance + f.carry - arc
      : f.length + f.carry + arc;
    const motion = attached && f.pivot < 1 ? 0 : sin((stride * PI) / 17);
    const bob = round(abs(motion) * 1.5 + sin(2.6 * t + 0.6) * 0.52);
    const waist = -14 + bob,
      neck = waist - 12;
    const lean = round(dx * 2),
      head = neck - 5 + round(dy);
    ctx.save();
    ctx.translate(round(x), round(y));
    const feet = [-1, 1]
      .map((side) => {
        const pivot = attached && !partner && f.pivot < 1;
        const forward = pivot
          ? side * (side === 1 ? 8 : 11)
          : side * (9 + motion * 3);
        const across = pivot && side === 1 ? 0 : side * 3.5;
        return {
          x: round(dx * forward - dy * across),
          y:
            round((dy * forward + dx * across) * SY) -
            (!pivot && side * motion > 0.75 ? 2 : 0),
          side,
        };
      })
      .sort((a, b) => a.y - b.y);
    for (const foot of feet) {
      const { x: u, y: v, side } = foot,
        bend = u < 0 ? -1 : 1;
      const tip = round(u + dx * 4),
        sole = round(v + dy * 2);
      line(u - 2, v - 3, tip - 2, sole - 3, ink, 5);
      line(u - 1, v - 2, tip - 1, sole - 2, "#d78055", 3);
      box(tip - 1, sole - 2, 3, 1, "#ffcf88");
      poly(
        ink,
        -6,
        waist - 2,
        6,
        waist - 2,
        u + 6,
        v - 6,
        u + 6,
        v - 2,
        u - 5,
        v - 1,
        u - 6,
        v - 4,
      );
      poly(
        hakama,
        -5,
        waist - 1,
        5,
        waist - 1,
        u + 5,
        v - 5,
        u + 4,
        v - 3,
        u - 4,
        v - 2,
        u - 5,
        v - 5,
      );
      poly(
        fold,
        bend * 4,
        waist,
        bend * 2,
        waist + 1,
        u - 1,
        v - 4,
        u + 4 * bend,
        v - 4,
      );
      line(bend * 4, waist, u + 4 * bend, v - 5, rim);
      line(0, waist + 2, u - bend, v - 4, ink);
      line(-2 * bend, waist + 1, u - 3 * bend, v - 5, fold);
      line(u - 3, v - 3, u + 1, v - 3, fold);
    }
    // The white and blue sleeves meet at the same projected hand. The arm
    // on the open side follows the turn without reaching across the torso.
    const [mx, my] = contact(f);
    const handSide = attached
      ? Math.sign((mx - x) * -dy + ((my - y) / SY) * dx)
      : 0;
    const arms = [-1, 1].map((side) => {
      const linked = side === handSide;
      const hx = linked ? mx - x : dx * (side > 0 ? 15 : 19) - dy * side * 6;
      const hy = linked
        ? my - y - 17
        : (dy * (side > 0 ? 15 : 19) + dx * side * 6) * SY - 21 + side * 2;
      const sx = lean - dy * side * 6,
        sy = neck + 5 + dx * side * 3;
      return {
        sx,
        sy,
        hx,
        hy,
        front: linked ? my > y || abs(my - y) < 5 : sy > neck + 4 && dy > -0.6,
      };
    });
    function arm({ sx, sy, hx, hy }, front) {
      const ex = (sx + hx) * 0.5 - dx * 2,
        ey = (sy + hy) * 0.5 + 3;
      const ax = hx + (ex - hx) * 0.37,
        ay = hy + (ey - hy) * 0.37;
      for (const [color, r] of [
        [ink, 4],
        [front ? mid : low, 3],
        [front ? high : mid, 2],
      ]) {
        const shift = r === 2 ? 1 : 0;
        line(sx - r, sy - r - shift, ex - r, ey - r - shift, color, r * 2);
        line(ex - r, ey - r - shift, ax - r, ay - r - shift, color, r * 2);
      }
      line(sx, sy - 3, ex, ey - 3, front ? edge : mid);
      line(ax - 2, ay - 2, hx - 2, hy - 2, ink, 5);
      line(ax - 1, ay - 1, hx - 1, hy - 1, "#ee9561", 3);
      box(hx - 1, hy - 2, 3, 2, "#ffdc9b");
    }
    for (const v of arms) if (!v.front) arm(v, false);
    poly(
      ink,
      -6,
      waist,
      lean - 8,
      neck + 4,
      lean - 4,
      neck,
      lean + 5,
      neck,
      lean + 8,
      neck + 5,
      7,
      waist + 2,
      -6,
      waist + 2,
    );
    poly(
      mid,
      -5,
      waist,
      lean - 7,
      neck + 4,
      lean + 3,
      neck + 1,
      lean + 7,
      neck + 5,
      6,
      waist,
    );
    poly(
      high,
      -3,
      waist - 1,
      lean - 6,
      neck + 4,
      lean + 3,
      neck + 2,
      lean + 6,
      neck + 6,
      3,
      waist - 1,
    );
    if (dy > -0.5) {
      line(lean - 4, neck + 2, lean + 3, neck + 10, low);
      line(lean + 5, neck + 3, -2, waist - 1, edge, 2);
    } else {
      line(lean, neck + 1, 0, waist - 2, mid);
      box(lean - 2, neck + 4, 4, 4, low);
      box(lean - 1, neck + 5, 2, 2, edge);
    }
    box(-7, waist - 2, 15, 4, ink);
    box(-5, waist - 1, 9, 1, fold);
    line(2 * face, waist, 5 * face, waist + 4, ink, 2);
    for (const v of arms) if (v.front) arm(v, true);
    ctx.translate(lean, head);
    ctx.scale(face, 1);
    const hair = partner ? "#645669" : "#241b32",
      litHair = partner ? "#afa4a4" : "#59405b";
    oval(0, 0, 7, 7, ink);
    oval(0, 0, 6, 6, hair);
    if (dy > -0.62) {
      const nose = round(4 * abs(dx));
      oval(nose * 0.56, 2, 5, 4, "#bd6548");
      oval(nose * 0.6, 2, 4, 4, "#f29860");
      box(nose + 1, 1, 2, 3, "#ffd694");
      box(nose + 2, 3, 2, 1, "#ffd694");
      if (nose > 2) box(6, 3, 2, 1, "#ffcc7c");
      for (const s of [-1, 1]) {
        if (s === 1 && nose > 2) continue;
        const k = nose + 2 * s;
        box(k - 1, 1, 3, 1, ink);
        box(k, 2, 1, 2, ink);
      }
      if (partner) {
        box(nose - 2, 5, 4, 2, litHair);
        box(nose, 6, 2, 1, edge);
      }
      poly(
        hair,
        -6,
        -3,
        5,
        -4,
        6,
        0,
        nose + 1,
        -1,
        nose - 2,
        1,
        nose - 3,
        -1,
        nose - 5,
        3,
        -5,
        3,
      );
      if (nose >= 2) box(-1, 2, 1, 2, "#ffbf77");
    } else {
      line(-4, 3, 3, 4, ink, 2);
      box(-2, 3, 4, 1, litHair);
    }
    poly(
      litHair,
      -6,
      -2,
      -4,
      -5,
      0,
      -6,
      5,
      -4,
      6,
      -3,
      2,
      -4,
      0,
      -2,
      -2,
      -4,
      -5,
      -1,
    );
    line(-3, -6, 2, -6, partner ? "#ffdfa6" : "#95595a");
    box(4, -5, 2, 1, partner ? edge : "#be7758");
    if (!partner) {
      const bx = -round(abs(dx) * 6),
        by = -round(dy * 5) - 2;
      oval(bx, by, 4, 4, ink);
      oval(bx, by, 3, 3, hair);
      box(bx - 2, by - 2, 4, 1, litHair);
      box(bx - 2, by + 2, 5, 2, "#e62627");
      box(bx - 2, by + 2, 2, 1, "#ffa238");
      for (let j = 0; j < 2; j++)
        for (let i = 1; i < 15; i++) {
          const sx = bx - i * (0.58 + 0.4 * abs(dx)),
            sy =
              by +
              2 +
              i * (0.1 + 0.36 * j - dy * 0.31) +
              sin(t * 5 - i * 0.43 + j) * i * 0.12;
          box(sx, sy, 2, j ? 2 : 1, j ? "#ed2a21" : "#ff6638");
        }
    }
    ctx.restore();
  }
  function circle(p, x, y, r, color, dotted = false, angle = 0) {
    for (let i = 0; i < 60; i += dotted ? 4 : 1) {
      const a = angle + (i * PI) / 30,
        b = a + (dotted ? 0.205 : 0.107);
      p.line(
        x + r * cos(a),
        y + SY * r * sin(a),
        x + r * cos(b),
        y + SY * r * sin(b),
        color,
      );
    }
  }
  function arrow(p, x, y, a, c) {
    const u = at(a, -6, -5),
      v = at(a, -6, 5);
    for (const [color, w] of [
      [ink, 3],
      [c, 1],
    ]) {
      const d = w === 3 ? -1 : 0;
      for (const z of [u, v])
        p.line(x + d, y + d, x + z.x + d, y + z.y * SY + d, color, w);
    }
  }
  function lotus(p, x, y, mode, t) {
    const { oval, poly, line, glow, sparkle } = p;
    const hot = mode === 1,
      done = mode === 2;
    const tip = done ? mint : hot ? "#fff6b8" : "#ca9499",
      petal = done ? "#21bd9d" : hot ? "#ff6850" : "#904f6a";
    if (hot) glow(x, y, 27, "#ff9034", 0.7);
    circle(
      p,
      x,
      y,
      BLOOM,
      hot ? gold : done ? mint : "#b37c83",
      !done,
      t * 0.63,
    );
    oval(x, y + 3, 11, 4, "#2b153966");
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      const dx = cos(a),
        dy = sin(a) * 0.69,
        r = hot ? 11 + sin(t * 3) * 1.3 : 9;
      poly(
        ink,
        x,
        y,
        x + dx * 6 - 4 * sin(a),
        y + dy * 6 + 3 * dx,
        x + dx * (r + 2),
        y + dy * (r + 2),
        x + dx * 6 + 4 * sin(a),
        y + dy * 6 - 3 * dx,
      );
      poly(
        petal,
        x,
        y,
        x + dx * 5 - 3 * sin(a),
        y + dy * 5 + 2 * dx,
        x + dx * r,
        y + dy * r,
        x + dx * 5 + 3 * sin(a),
        y + dy * 5 - 2 * dx,
      );
      line(x + dx * r * 0.72, y + dy * r * 0.72, x + dx * r, y + dy * r, tip);
    }
    oval(x, y, 4, 3, ink);
    oval(x, y, 3, 2, hot ? gold : tip);
    if (hot) sparkle(x, y, "#fffde4", 2);
  }
  function scene(p, f, t, history = [], review = false) {
    const { ctx, line, glow, oval, box, sparkle, poly } = p;
    const { axis, flowers, trace } = f.route;
    const [x, y] = screen(f.x, f.y),
      [ux, uy] = screen(f.ux, f.uy);
    const linked = f.offset !== 0;
    const miss = f.phase === "miss";
    const bloom = f.phase === "lit";
    Maai.pond.draw(p, t, f.done);
    const ahead = at(axis, -115);
    if (!linked) {
      const [tx, ty] = screen(ahead.x, ahead.y);
      line(ux - 2, uy - 2, tx - 2, ty - 2, "#06233ca8", 4);
      line(ux, uy, tx, ty, "#69cbf4");
      for (let i = 0; i < 5; i++) {
        const u = (i * 0.21 + t * 0.12) % 1;
        arrow(p, ux + (tx - ux) * u, uy + (ty - uy) * u, axis + PI, "#81deff");
      }
      if (f.assisted || review || miss) {
        for (const [i, gate] of gates(f).entries()) {
          if (trace && trace.side === (i === 0 ? -1 : 1)) continue;
          const [a, b] = screen(gate.x, gate.y);
          glow(a, b, 24, "#4efebe", 0.46);
          circle(p, a, b, 15, "#123847");
          circle(p, a, b, 14, mint, false, t * 0.36);
          circle(p, a, b, 10, "#8ff5c9cc", true, -t * 0.47);
          diamond(p, a, b, mint, 2);
        }
      }
    }
    if (trace) {
      // Dashed blossom trail from the previous crossing, measured on the
      // floor. The old approach ends at the original point of contact.
      const stroke = linked ? trace.curve : trace.entry;
      for (let i = 1; i < stroke.length; i++) {
        const [u, v] = screen(...stroke[i]);
        if (i % 4 !== 0) line(...screen(...stroke[i - 1]), u, v, "#ff9bced9");
        if (i % 5 === 3) {
          box(u - 1, v - 1, 4, 2, "#f381a5");
          box(u + 1, v - 2, 2, 2, "#ffe3da");
        }
      }
      if (!linked) {
        const [u, v] = screen(...stroke.at(-1));
        circle(p, u, v, 10, "#ff9bce", true, t * 0.3);
        for (let i = 0; i < 5; i++)
          oval(u + 4 * cos(i * 1.257), v + 3 * sin(i * 1.257), 2, 2, "#ffa2bf");
        diamond(p, u, v, ink, 2);
      }
    }
    // The current attempt stays on the boards as a pair of ribbons. Rewinding
    // trims the very same samples that are used for replay.
    for (let i = 1; i < history.length; i++) {
      const s = history[i - 1],
        z = history[i];
      line(...screen(s.ux, s.uy), ...screen(z.ux, z.uy), "#6ee7ff93");
      line(...screen(s.x, s.y), ...screen(z.x, z.y), "#ff9b70", 2);
      if (s.pivot === 1 && z.pivot === 1) {
        line(
          ...screen(s.centerX, s.centerY),
          ...screen(z.centerX, z.centerY),
          "#ffe68b",
          2,
        );
        if (i % 12 === 0) sparkle(...screen(z.centerX, z.centerY), ivory, 1);
      }
    }
    for (const [i, flower] of flowers.entries()) {
      const [a, b] = screen(flower.x, flower.y);
      lotus(p, a, b, i < f.flower ? 2 : i === f.flower && linked ? 1 : 0, t);
    }
    for (const [a, b] of [
      [x, y],
      [ux, uy],
    ]) {
      oval(a, b + 1, 17, 5, "#080f2382");
      oval(a, b, 10, 3, "#100e246e");
    }
    if (f.destination) {
      const [a, b] = screen(f.destination.targetX, f.destination.targetY);
      circle(p, a, b, 6, ivory, true, t * 2);
    }
    if (f.phase === "pivot") {
      const foot = at(axis, 8);
      const [a, b] = screen(f.startX + foot.x, f.startY + foot.y);
      glow(a, b, 19, "#ffd559", 0.84);
      circle(p, a, b, 12, gold, true, t * 2);
    }
    body(p, f, uy <= y, t);
    body(p, f, uy > y, t);
    if (linked) {
      const [a, b] = screen((f.x + f.ux) * 0.5, (f.y + f.uy) * 0.5);
      const [hx, hy] = contact(f);
      const color = miss ? peach : gold;
      line(hx, hy - 16, a, b, "#fff1aa4c");
      glow(hx, hy - 17, 11, "#ffbf3b", 0.68);
      sparkle(hx, hy - 17, "#ffffd3", 3);
      if (f.pivot === 1) {
        circle(p, a, b, 6, "#ffcf53");
        glow(a, b, 10, "#ffaf3f", 0.66);
        sparkle(a, b, "#ffffce", 3);
        const dir = at(f.heading, 21);
        const [tx, ty] = screen(f.centerX + dir.x, f.centerY + dir.y);
        if (!bloom) {
          line(a, b, tx, ty, "#fff3c097");
          arrow(p, tx, ty, f.heading, color);
        }
      }
      // Keep the destination visible when a body occludes the petals.
      if (flowers[f.flower]) {
        const flower = flowers[f.flower];
        const [tx, ty] = screen(flower.x, flower.y);
        if (
          [
            [x, y],
            [ux, uy],
          ].some(([u, v]) => abs(u - tx) < 18 && ty > v - 39 && ty < v + 6)
        ) {
          circle(p, tx, ty, BLOOM, "#ffc971ce", true, t * 0.63);
          glow(tx, ty, 8, "#ff8627", 0.72);
        }
        sparkle(tx, ty, "#fffde4", 2);
      }
    } else {
      const label = f.done === 0 && f.length < 15 && !review;
      const h = max(51, y - 51);
      poly(ink, x - 6, h, x + 6, h, x, h + 8);
      poly("#ff4932", x - 4, h + 1, x + 4, h + 1, x, h + 6);
      if (label) {
        box(x - 12, h - 14, 24, 13, ink);
        text(p, "TÚ", x, h - 11, ivory, "center", 1, 1);
      }
    }
    if (bloom && !review) {
      const [a, b] = screen(f.centerX, f.centerY);
      const fade = ctx.globalAlpha;
      ctx.globalAlpha *= max(0, min(1, (1.8 - f.age) * 2));
      for (let i = 0; i < 30; i++) {
        const angle = i * 2.39;
        const r = (23 + (i % 8) * 8) * min(1, f.age * 1.6);
        sparkle(
          a + r * cos(angle),
          b + sin(angle) * r * 0.58 - f.age * 15,
          i % 3 ? gold : ivory,
          i % 5 === 0 ? 2 : 1,
        );
      }
      if (f.perfect) icon(p, "crane", a, b - 11 - f.age * 36, ivory);
      ctx.globalAlpha = fade;
    }
  }
  function prompt(g) {
    if (g.error) return errors[g.error].join(". ");
    if (g.phase === "enter") {
      if (g.previous) return "Entra por el costado sin pétalos.";
      if (g.done === 0 && g.length < 8 && g.assisted)
        return "Entra por uno de los dos aros verdes.";
      if (g.assisted) return "Avanza hacia un aro, junto a la línea azul.";
      return "Entra por un costado de tu pareja.";
    }
    if (g.phase === "pivot") return "Tenkan  ·  Gira para mirar con tu pareja.";
    if (g.phase === "carry")
      return g.flower > 0
        ? "Sigue la curva hasta la siguiente flor."
        : "Lleva la luz entre los dos hasta la flor.";
    if (g.phase === "lit")
      return g.perfect ? "¡Una grulla de luz!" : "Farol encendido";
    return "";
  }
  function play(p, g, t, hover, hit) {
    const { box, grad } = p;
    scene(p, g, t, g.path);
    grad(0, 0, 512, 50, ["#071126f7", "#0e1831c2", "#07162600"]);
    grad(0, 245, 512, 43, ["#08132900", "#0b1028eb", "#0e0e22"]);
    if (g.walking) hit("floor", 33, 38, 446, 210);
    const tip = prompt(g);
    const w = width(tip) + 30;
    if (!g.error) {
      box(256 - w / 2, 255, w, 25, "#15142af0");
      diamond(p, 256 - w / 2 + 8, 267, mint, 2);
      diamond(p, 256 + w / 2 - 8, 267, mint, 2);
      text(p, tip, 256, 264, g.phase === "lit" ? gold : ivory, "center");
    } else {
      const [name, note] = errors[g.error];
      box(256 - w / 2 + width(name) / 2, 242, w - width(name), 41, "#151329f9");
      text(p, name.toUpperCase(), 256, 250, peach, "center", 2, 1);
      text(p, note, 256, 267, ivory, "center");
    }
    if (!g.locked) {
      for (const [left, id, label] of [
        [10, "undo", "Z  Deshacer"],
        [
          408,
          g.error ? "watch" : "resetWalk",
          g.error ? "R  Revisar" : "Reiniciar",
        ],
      ]) {
        const live = id !== "undo" || g.canUndo;
        brush(
          p,
          left,
          253,
          93,
          29,
          live && (hover === id || (id === "undo" && g.error)),
        );
        text(
          p,
          label,
          left + 46,
          264,
          live ? ivory : "#9d8495",
          "center",
          1,
          1,
        );
        if (live) hit(id, left - 5, 249, 102, 39);
      }
    }
  }
  // Compare the shared light on a true plan view. Distances on the
  // vertical and horizontal axes must use the same scale on this map.
  function compare(p, view, t) {
    const { box, oval, line, glow, sparkle } = p;
    const rose = "#ff99be",
      colors = [rose, gold];
    const x = 256,
      y = 143,
      r = 96;
    const project = ([a, b]) => [
      x + (a * r) / Maai.trail.EDGE,
      y + (b * r) / Maai.trail.EDGE,
    ];
    Maai.pond.draw(p, t, 5);
    box(0, 0, 512, 288, "#0a142d80");
    // Thin brass rim and rings for judging distances.
    for (const [radius, color] of [
      [r + 5, ink],
      [r + 4, "#be7760"],
      [r + 3, "#1b2234"],
      [r + 1, "#784d48"],
      [r, "#102330"],
    ])
      oval(x, y, radius, radius, color);
    glow(x, y, r, "#276a70", 0.48);
    for (let i = 0; i < 120; i++) {
      const a = (i * PI) / 60;
      const pt = (d) => [x + cos(a) * d, y + sin(a) * d];
      for (const radius of [r / 3, (2 * r) / 3])
        box(...pt(radius), 1, 1, "#436064");
      if (i % 5 === 0)
        line(...pt(r - 5), ...pt(r - 1), i % 30 === 0 ? gold : "#a16b53");
      if (i % 30 === 0) line(...pt(r - 8), x, y, "#37505a");
    }
    // Use the same entry direction on both attempts. The small dots
    // locate uke's original line even if the orientation has changed.
    const axis = view.route.axis;
    for (let j = -75; j < 80; j += 6)
      box(x + j * cos(axis), y + j * sin(axis), 2, 1, "#76cafccc");
    for (const j of [61, 72])
      arrow(p, x + j * cos(axis), y + j * sin(axis), axis + PI, "#8ed9ff");
    view.route.flowers.forEach((f) => {
      const [a, b] = project([f.x, f.y]);
      for (let j = 0; j < 8; j++) {
        const angle = (j * PI) / 4;
        oval(a + cos(angle) * 6, b + sin(angle) * 6, 3, 3, "#297c79");
        sparkle(a + cos(angle) * 8, b + sin(angle) * 8, mint, 1);
      }
    });
    const lights = view.lights;
    for (const [i, stroke] of view.strokes.entries()) {
      const color = colors[i],
        outline = i ? "#a77a4c" : "#b86888";
      const [sx, sy] = project(stroke[0]);
      for (let j = 1; j < stroke.length; j++) {
        const [u, v] = project(stroke[j - 1]),
          [a, b, d] = stroke[j],
          [w, h] = project([a, b]);
        if (i === 0 && d % 11 >= 7) continue;
        line(u, v, w, h, d <= view.distance ? color : outline, 2);
      }
      oval(sx, sy, 4, 4, ink);
      if (i) diamond(p, sx, sy, color, 3);
      else oval(sx, sy, 2, 2, color);
      const [a, b] = project(lights[i]);
      glow(a, b, 16, color, 0.82);
      if (i) diamond(p, a, b, color, 4);
      else oval(a, b, 3, 3, color);
      sparkle(a, b, "#fffde4", 2);
      const cx = i ? 431 : 81;
      box(cx - 60, 112, 120, 54, "#111328ef");
      box(cx - 60, 112, 120, 1, outline);
      text(p, i ? "AHORA" : "ANTES", cx, 122, color, "center", 2, 1);
      for (let j = -32; j < 32; j++)
        if (i || (j + 32) % 8 < 5) box(cx + j, 139, 1, 2, color);
      if (i) diamond(p, cx, 140, color, 4);
      else oval(cx, 140, 3, 3, color);
      text(
        p,
        view.arrived(i)
          ? "En la flor"
          : view.distance > 0
            ? "En camino"
            : "Tras el giro",
        cx,
        150,
        ivory,
        "center",
      );
    }
    // Keep the order legible when both strokes cross a flower.
    view.route.flowers.forEach((f, i) => {
      const [a, b] = project([f.x, f.y]);
      oval(a, b, 5, 5, ink);
      text(p, String(i + 1), a, b - 3, ivory, "center");
    });
  }
  return { scene, play, prompt, compare };
})();
