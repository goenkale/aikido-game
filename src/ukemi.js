"use strict";
Maai.ukemi = (() => {
  const { min, max, abs, round, cos, sin, PI } = Math;
  const { clamp, ease } = Maai.tide;
  const ink = "#100f21",
    shade = "#191931",
    fold = "#30304a",
    silk = "#504661",
    edge = "#98726c";
  const ivory = "#f4e3cb",
    linen = "#bcb7c0",
    blue = "#85809a",
    rim = "#fffadb";
  const skin = "#ec9a67",
    warm = "#ffd194",
    dark = "#a95845";
  // Coordinates from the moving hip axis and the local mat plane.
  // Time, waist y, shoulder, head, pitch, far knee/foot, near knee/foot,
  // far elbow/hand and near elbow/hand. Mirroring happens after interpolation.
  // prettier-ignore
  const forward = [
    [0,   -36,  4,-55,  5,-68,  6, 14,-19, 17,-3,  -8,-18,-17,-3, 22,-48,32,-53, 12,-41,32,-39],
    [.12, -30, 14,-46, 22,-54, 35, 18,-18, 12,-3, -11,-16,-24,-3, 28,-38,37,-31, 18,-29,33,-22],
    [.24, -31, 21,-33, 30,-30, 94, 20,-25, 16,-4, -18,-21,-36,-13, 36,-28,43,-13, 24,-17,35,-4],
    [.32, -38, 19,-24, 21,-15,142, 17,-29,  5,-13,-20,-34,-36,-42, 34,-20,37,-5, 23,-10, 9,-4],
    [.39, -36, 10,-15,  2,-13,179, 17,-34,  2,-23,-14,-50,-15,-67, 25,-10,37,-6,  9, -5,-7,-5],
    [.46, -31, -2,-10,-14,-15,215, 10,-45, -5,-38, -1,-52,  6,-71, 13, -5,25,-9,  5,-17,16,-24],
    [.54, -20,-18,-11,-27,-19,266,  3,-39,-12,-45, 16,-36, 30,-50, -5,-6, 8,-9, -5,-21, 5,-34],
    [.62, -11,-21,-18,-23,-30,310,  5,-30, -5,-16, 20,-22, 38,-26, -8,-16, 6,-24, -8,-29, 8,-34],
    [.70, -10, -8,-29, -4,-41,351,  8,-25, -8, -8, 19,-18, 29, -9,  6,-24,19,-34,  1,-36,18,-41],
    [.76, -13,  5,-34, 12,-45,383,  9, -7,-10, -3, 18,-21, 24, -3, 20,-33,29,-43, 16,-27,31,-31],
    [.85, -21,  9,-41, 15,-52,383, -2, -6,-18, -3, 17,-21, 17, -3, 24,-43,33,-49, 18,-33,32,-39],
    [.93, -31,  6,-51, 10,-64,373, -5,-14,-17, -3, 15,-19, 17, -3, 22,-50,31,-54, 15,-42,28,-47],
    [1,   -36,  2,-55,  3,-68,360, -8,-18,-17, -3, 13,-19, 17, -3, 21,-52,29,-58, 12,-43,24,-52],
  ];
  // A rear recovery rocks back to the original facing. It never inverts.
  // prettier-ignore
  const backward = [
    [0,   -36,  4,-55,  5,-68,  6, 14,-19, 17,-3,  -8,-18,-17,-3, 22,-48,32,-53, 12,-41,32,-39],
    [.13, -29,  2,-50,  7,-62, 16, 19,-21, 22,-3,  -6,-13,-22,-3, 18,-44,31,-51, 12,-37,29,-34],
    [.25, -17, -4,-38,  1,-50,  8, 20,-18, 31,-3,   7, -7,-10,-3, 12,-31,26,-42,  9,-29,25,-28],
    [.35, -10,-15,-25,-14,-38,-18, 18,-19, 36,-11, 15,-15, 17,-4,  0,-28,12,-39, -3,-18,11,-22],
    [.44, -12,-21,-15,-28,-26,-46, 14,-27, 24,-41, 12,-28, 29,-22, -9,-25, 2,-37,-16, -6,-1, -4],
    [.54, -22,-19,-11,-30,-19,-65,  2,-39, -9,-54, 11,-38, 28,-45, -8,-22, 1,-35,-10, -5, 5, -4],
    [.62, -15,-21,-13,-29,-23,-50, 11,-32,  1,-44, 18,-29, 34,-30,-10,-25, 2,-32,-12, -7, 4, -5],
    [.69, -10,-16,-24,-16,-37,-17, 15,-16, -3,-10, 19,-18, 33,-13, -2,-24,10,-37, -4,-14,10,-22],
    [.76, -12,  1,-33,  6,-45, 18,  6, -7,-12,-3, 19,-19, 25,-3, 16,-30,27,-41,  9,-24,25,-31],
    [.86, -21,  8,-41, 14,-52, 21, -2, -6,-18,-3, 18,-22, 18,-3, 22,-40,32,-48, 16,-33,29,-40],
    [1,   -36,  2,-55,  3,-68,  0, -8,-18,-17,-3, 13,-19, 17,-3, 21,-52,29,-58, 12,-43,24,-52],
  ];
  function pose(along, u) {
    const keys = along > 0 ? forward : backward;
    const i = keys.findIndex((k) => k[0] >= u);
    if (i <= 0) return keys[i === 0 ? 0 : keys.length - 1];
    const a = keys[i - 1],
      b = keys[i],
      t = (u - a[0]) / (b[0] - a[0]);
    return a.map((v, j) => v + (b[j] - v) * t);
  }

  let head;
  function figure(p, x, y, d, along, u, time) {
    const { ctx, poly, oval, line, box } = p;
    const [
      ,
      hip,
      sx,
      sy,
      hx,
      hy,
      degrees,
      kx,
      ky,
      fx,
      fy,
      jx,
      jy,
      gx,
      gy,
      ex,
      ey,
      wx,
      wy,
      lx,
      ly,
      ax,
      ay,
    ] = pose(along, u);
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(d, 1);
    ctx.beginPath();
    ctx.rect(-89, -103, 178, 105);
    ctx.clip();
    // Draw tapered cloth along both bones of each articulated limb.
    function band(x, y, a, b, w, r, col, shift = 0) {
      const length = Math.hypot(a - x, b - y) || 1;
      const nx = (y - b) / length,
        ny = (a - x) / length;
      const w1 = w + shift,
        w2 = w - shift,
        r1 = r + shift,
        r2 = r - shift;
      poly(
        col,
        x + nx * w1,
        y + ny * w1,
        a + nx * r1,
        b + ny * r1,
        a - nx * r2,
        b - ny * r2,
        x - nx * w2,
        y - ny * w2,
      );
    }
    function leg(x, y, a, b, near) {
      const col = near ? fold : "#25223d",
        hi = near ? silk : "#403854";
      const dx = b - y,
        dy = x - a,
        m = Math.hypot(dx, dy) || 1;
      const toeX = a + (dx / m) * 8,
        toeY = min(-2, b + (dy / m) * 8);
      band(a, b, toeX, toeY, 4, 2, ink);
      oval(a, b, 4, 3, ink);
      band(a, b, toeX, toeY, 2, 1.3, near ? skin : dark);
      oval(a, b, 3, 2, near ? skin : dark);
      box(toeX - 1, toeY - 1, 2, 1, warm);
      const tx = a + 0.17 * (x - a),
        ty = b + 0.17 * (y - b);
      for (const [c, s] of [
        [ink, 1.5],
        [col, 0],
      ]) {
        band(0, hip, x, y, 9 + s, 7 + s, c);
        oval(x, y, 7 + s, 7 + s, c);
        band(x, y, tx, ty, 7 + s, 9 + s, c);
      }
      band(0, hip, x, y, 3, 1.4, hi, -3);
      band(x, y, tx, ty, 1, 3, hi, -3);
      band(x, y, tx, ty, 1, 1.7, shade, 2);
      band(0, hip, x, y, 1, 1, shade, 2);
      line(
        x - 0.11 * (x - a),
        y - 0.11 * (y - b),
        tx + (dy / m) * 5,
        ty + (dx / m) * 5,
        hi,
      );
      band(tx, ty, tx + 0.09 * (x - a), ty + 0.09 * (y - b), 8, 8, shade);
      line(
        tx - (5 * dx) / m,
        ty - (5 * dy) / m,
        tx + dx / m,
        ty + dy / m,
        near ? edge : silk,
      );
    }
    function arm(a, b, c, d, near) {
      const start = sx + (near ? -3 : 3);
      const col = near ? ivory : linen,
        low = near ? linen : blue;
      const tx = a + (c - a) * 0.65,
        ty = b + (d - b) * 0.65;
      band(tx, ty, c, d, 4, 3, ink);
      oval(c, d, 3, 3, ink);
      band(tx, ty, c, d, 2, 2, skin);
      oval(c, d, 2, 2, skin);
      box(c, d - 1, 2, 1, warm);
      for (const [color, s] of [
        [ink, 1.4],
        [low, 0],
      ]) {
        band(start, sy, a, b, 6 + s, 5 + s, color);
        oval(a, b, 5 + s, 5 + s, color);
        band(a, b, tx, ty, 5 + s, 6 + s, color);
      }
      band(start, sy, a, b, 4, 3, col, -1);
      band(a, b, tx, ty, 3, 4, col, -1);
      band(tx, ty, tx + 0.13 * (a - tx), ty + 0.13 * (b - ty), 6, 6, blue);
      line(start, sy - 2, a, b - 3, near ? rim : ivory);
    }
    const a = (degrees * PI) / 180,
      tx = hx - 8 * cos(a) + 2 * sin(a),
      ty = hy - 8 * sin(a) - 2 * cos(a);
    for (let i = 0; i < 2; i++) {
      let px = tx,
        py = ty;
      for (let j = 1; j <= 9; j++) {
        const xx = tx - j * along * 1.95,
          yy = min(
            -2,
            ty +
              sin(5 * time + j * 0.42 + i) * j * 0.35 +
              j * (0.27 + i * 0.42),
          );
        line(px, py, xx, yy, i ? "#f03022" : "#ad2030", i + 1);
        px = xx;
        py = yy;
      }
    }
    oval(0, hip, 11, 10, ink);
    oval(0, hip, 10, 9, fold);
    leg(kx, ky, fx, fy, false);
    poly(
      shade,
      0,
      hip,
      kx,
      ky,
      (kx + jx) * 0.43,
      (ky + jy) * 0.43 + 0.14 * hip,
      jx,
      jy,
    );
    leg(jx, jy, gx, gy, true);
    arm(ex, ey, wx, wy, false);
    band(0, hip, sx, sy, 11, 12, ink);
    oval(sx, sy, 11, 7, ink);
    band(0, hip, sx, sy, 9, 10, linen);
    oval(sx, sy, 9, 6, ivory);
    band(0, hip, sx, sy, 6, 7, ivory, 2);
    const len = Math.hypot(sx, sy - hip),
      nx = (hip - sy) / len,
      ny = sx / len;
    line(sx - 4 * nx, sy - 4 * ny, 7 * nx, hip + 7 * ny, blue, 2);
    line(sx - 3 * nx, sy - 3 * ny, 8 * nx, hip + 8 * ny, rim);
    line(sx + 5 * nx, sy + 5 * ny, sx * 0.54, sy * 0.54 + hip * 0.46, ink, 2);
    band(0, hip, 0.18 * sx, hip + 0.18 * (sy - hip), 11, 11, ink);
    line(-9 * nx, hip - 9 * ny, 9 * nx, hip + 9 * ny, silk);
    band(
      5 * nx,
      hip + 5 * ny,
      7 * nx - 0.3 * sx,
      hip + 7 * ny - 0.3 * (sy - hip),
      2,
      1,
      ink,
    );
    if (!head) {
      head = Maai.pixel.surface(32, 32);
      Maai.actors.face(
        Maai.pixel.pens(head.getContext("2d")),
        false,
        16,
        16,
        0,
        0,
        0,
        false,
      );
    }
    ctx.save();
    ctx.translate(round(hx), round(hy));
    ctx.rotate(a);
    ctx.drawImage(head, -16, -16);
    ctx.restore();
    arm(lx, ly, ax, ay, true);
    ctx.restore();
  }
  function draw(p, g, t) {
    const { oval, glow, sparkle, line, box, ctx } = p;
    const phase = g.phase === "miss" ? g.motion : g.phase;
    const contact = phase === "lead" || phase === "listen";
    const stroll = phase === "return";
    const fwd = g.along > 0,
      d = g.dir;
    const r = stroll ? 0 : g.roll;
    const passing = fwd ? sin(PI * clamp(r / 0.86, 0, 1)) : 0;
    const py = 224 + round(6 * passing),
      ty = 222 - round(20 * passing);
    const hand = contact
      ? {
          x: (g.player + g.partner) * 0.5 + (g.travel - g.distance) * d * 0.12,
          y: 169 + round(18 * g.drop + 1.5 * sin(t * 3)),
        }
      : null;
    const turn = fwd ? ease(clamp((r - 0.31) / 0.36, 0, 1)) : 0;
    for (const [x, y, w] of [
      [g.partner, ty, 33],
      [g.player, py, 33 + 9 * sin(PI * clamp(r, 0, 1))],
    ]) {
      oval(x, y + 1, w, 5, "#38183455");
      oval(x, y, w * 0.71, 3, "#2f112d56");
    }
    // Tori follows the first part of the descent, then withdraws the hand.
    let guideHand = hand;
    if (
      !contact &&
      !stroll &&
      (phase === "roll" || phase === "rise") &&
      r < 0.32
    ) {
      const progress = ease(r / 0.32);
      const startX =
        (g.launch + g.anchor) * 0.5 + (g.travel - g.distance) * d * 0.12;
      const startY = 169 + 18 * g.drop;
      guideHand = {
        x: startX + (g.partner - 32 * d - startX) * progress,
        y: startY + (ty - 51 - startY) * progress + 9 * sin(PI * progress),
      };
    }
    const bow = phase === "finish" ? 0.55 : 0;
    Maai.actors.body(p, {
      x: g.partner,
      y: ty,
      dir: -d,
      partner: true,
      t,
      walk: -g.travel * 0.14 + (r > 0 ? r * 5 : 0),
      step:
        stroll || (phase === "lead" && g.lead < 0.7) || (r > 0 && r < 0.7)
          ? 1
          : 0,
      reach: contact ? 0.45 + g.drop * 0.5 : Math.max(0, 1 - r * 1.1),
      turn,
      hand: guideHand,
      bow,
    });
    if (r > 0 && r < 1) {
      // The arc traces the path across the tatami, behind the rolling figure.
      if (r > 0.14) {
        const alpha = ctx.globalAlpha;
        ctx.globalAlpha = clamp(min((r - 0.14) * 4, (1 - r) * 3.2), 0, 1);
        for (let j = 0; j < 36; j++) {
          const a = PI * (j / 41 + 0.07),
            k = j / 36;
          const x = g.player - g.flow * (45 * cos(a) + 21),
            y = py - 6 - sin(a) * (25 + 9 * k);
          box(x, y, 2, 1, j < 15 ? "#ff9927" : "#fff7b2");
          if (j % 9 === 1) sparkle(x, y, "#fff9c1", 2);
        }
        ctx.globalAlpha = alpha;
      }
      figure(p, g.player, py, d, g.along, r, t);
    } else {
      Maai.actors.body(p, {
        x: g.player,
        y: py,
        dir: d,
        partner: false,
        t,
        walk: g.distance * 0.14,
        step: stroll || g.walking ? 1 : 0,
        turn: fwd ? ease(clamp((r - 1) / 0.18, 0, 1)) : 0,
        reach: contact ? 0.38 + g.drop * 0.48 : 0,
        hand,
        bow,
      });
    }
    if (hand) {
      const col = g.ready && g.lower ? "#ff9348" : "#ffe076";
      if (phase === "lead") {
        const startX = 256,
          startY = 169;
        for (let i = 0; i < 16; i++) {
          const u = i / 16;
          box(
            startX + (hand.x - startX) * u,
            startY + (hand.y - startY) * u * u,
            2,
            1,
            "#fffcbc",
          );
        }
      }
      glow(hand.x, hand.y, 19, col, 0.94);
      sparkle(hand.x, hand.y, "#fffac3", g.ready ? 6 : 4);
      if (g.ready) {
        const x = hand.x + g.flow * 16;
        line(x, hand.y, x - 4 * g.flow, hand.y - 3, ink, 2);
        line(x, hand.y, x - 4 * g.flow, hand.y + 3, ink, 2);
        line(x, hand.y, x - 4 * g.flow, hand.y - 3, "#ffec9f");
        line(x, hand.y, x - 4 * g.flow, hand.y + 3, "#ffec9f");
      }
    }
    if (g.aligned || (phase === "rise" && r < 1.1)) {
      const x = g.player + 21 * d;
      glow(x, py - 2, 17, "#ffb32f", 0.9);
      sparkle(x, py - 3, "#fffdbe", 4);
      for (let i = -1; i <= 1; i += 2)
        line(x + 6 * i, py, x + 12 * i, py - 3, "#fff9d8");
    }
  }
  return { draw, figure, pose };
})();
