"use strict";
Maai.actors = (() => {
  const { sin, cos, abs, min, max, round, PI } = Math;
  const { clamp, ease } = Maai.tide;
  const ink = "#100f21",
    shadow = "#29172b",
    skin = "#ec9a67",
    warm = "#ffd194",
    sun = "#fff2bf",
    darkSkin = "#a95845";
  const outfits = [
    ["#85809a", "#bcb7c0", "#f4e3cb", "#fffadb"],
    ["#174053", "#27616d", "#478388", "#a9c5ab"],
  ];
  const hair = ["#191326", "#363046", "#51405a", "#b36951"];
  const silver = ["#393040", "#766676", "#ad9da1", "#f6d2a4"];
  function face(p, partner, x, y, t, back, tilt, tie = true) {
    const { box, poly, line, oval, ctx } = p;
    const h = partner ? silver : hair;
    ctx.save();
    ctx.translate(round(x), round(y + tilt));
    if (!partner) {
      // The red tie and two loose ends make the lead easy to find mid-turn.
      for (let i = 0; tie && i < 2; i++) {
        let px = -9,
          py = -2;
        for (let j = 1; j <= 9; j++) {
          const xx = -9 - 2 * j,
            yy =
              -2 + sin(t * 3 + j * 0.62 + i) * j * 0.32 + j * (i ? 0.84 : 0.29);
          line(px, py, xx, yy, i ? "#bc1e25" : "#ff4328", i ? 2 : 1);
          px = xx;
          py = yy;
        }
      }
      oval(-8, -5, 5, 5, ink);
      oval(-9, -5, 3, 4, h[1]);
      box(-10, -8, 3, 1, h[2]);
      oval(-9, -4, 3, 2, h[0]);
      line(-9, -1, -5, -6, "#ef3927", 2);
      box(-8, -4, 2, 2, "#ffb14f");
    }
    poly(
      ink,
      -7,
      -4,
      -1,
      -9,
      6,
      -7,
      8,
      -3,
      8,
      2,
      10,
      4,
      8,
      5,
      7,
      9,
      0,
      9,
      -4,
      7,
      -7,
      2,
    );
    poly(darkSkin, -4, -1, 6, -5, 7, 1, 9, 4, 7, 5, 6, 8, 1, 8, -4, 4);
    poly(skin, 0, -1, 6, -4, 6, 1, 8, 4, 6, 5, 6, 7, 2, 7, -1, 5);
    box(6, -2, 1, 5, warm);
    box(7, 3, 2, 1, warm);
    box(3, 3, 3, 1, warm);
    box(3, 0, 4, 1, shadow);
    box(5, 1, 1, 2, ink);
    box(4, 2, 1, 1, "#ffeecc");
    box(5, 5, 2, 1, darkSkin);
    box(1, 4, 2, 1, "#dd7650");
    if (partner) {
      poly(h[1], -1, 2, 2, 5, 4, 7, 7, 6, 6, 10, 3, 11, 0, 8);
      box(5, 8, 2, 1, h[3]);
    }
    poly(
      ink,
      -7,
      6,
      -9,
      -1,
      -8,
      -6,
      -5,
      -9,
      1,
      -10,
      7,
      -8,
      10,
      -4,
      7,
      -4,
      4,
      -1,
      5,
      -4,
      0,
      0,
      -1,
      5,
      -4,
      8,
    );
    poly(
      h[0],
      -6,
      5,
      -8,
      -2,
      -6,
      -7,
      -2,
      -9,
      6,
      -7,
      8,
      -5,
      4,
      -4,
      -2,
      0,
      -3,
      5,
    );
    poly(
      h[1],
      -7,
      -3,
      -5,
      -7,
      -1,
      -9,
      6,
      -7,
      8,
      -5,
      4,
      -6,
      1,
      -4,
      -2,
      -3,
      -1,
      -5,
    );
    line(-2, -9, 3, -8, h[2]);
    line(4, -8, 8, -6, h[3]);
    box(6, -5, 2, 1, h[2]);
    box(-6, -4, 3, 1, h[2]);
    box(-1, 1, 2, 3, skin);
    box(-1, 2, 1, 1, warm);
    if (partner) {
      poly(
        h[2],
        -7,
        -5,
        -10,
        -7,
        -5,
        -7,
        -6,
        -10,
        -1,
        -9,
        3,
        -12,
        3,
        -10,
        9,
        -10,
        7,
        -8,
        10,
        -7,
        6,
        -5,
        1,
        -6,
        -4,
        -5,
      );
      line(-3, -8, 2, -9, h[3]);
      box(5, -9, 3, 1, sun);
    }
    if (back > 0.12) {
      let w = round(back * 8);
      poly(h[0], -7, -1, 2, -5, w, -3, w + 1, 4, 1, 7, -5, 6);
      line(0, -5, w, -5, h[1]);
    }
    ctx.restore();
  }
  function hakama(p, y, spread, step, tilt, partner) {
    const { poly, line, box } = p;
    const shade = partner ? "#112235" : "#191931",
      mid = partner ? "#20384b" : "#30304a",
      lit = partner ? "#375464" : "#504661";
    const rim = partner ? "#67807b" : "#997267";
    for (let d of [-1, 1]) {
      let x = round(spread * d - step * 3),
        heel = -round(max(0, d * step) * 4),
        end = x + d * 8;
      poly(
        ink,
        x - 4,
        heel - 9,
        x + 4,
        heel - 8,
        x + 4,
        heel - 3,
        end,
        heel - 2,
        end,
        heel + 1,
        x - 5,
        heel + 1,
      );
      box(x - 3, heel - 7, 6, 6, darkSkin);
      line(x - 2, heel - 4, end - d, heel - 1, skin, 2);
      box(x - 3, heel - 2, 7, 2, skin);
      box(end - (d > 0 ? 3 : -1), heel - 2, 3, 1, warm);
      const hem = heel - 4;
      poly(
        ink,
        -d * 3,
        y,
        d * 10,
        y,
        d * 12 + tilt,
        y + 8,
        x + d * 9,
        hem - 8,
        x + d * 10,
        hem - 2,
        x + d * 2,
        hem + 1,
        x - d * 8,
        hem,
        x - d * 10,
        hem - 4,
        -d * 2,
        y + 22,
      );
      poly(
        shade,
        0,
        y,
        d * 9,
        y + 1,
        x + d * 7,
        hem - 8,
        x + d * 8,
        hem - 3,
        x,
        hem - 1,
        x - d * 8,
        hem - 3,
        0,
        y + 19,
      );
      poly(
        mid,
        d * 7,
        y + 1,
        d * 10,
        y + 6,
        x + d * 7,
        hem - 4,
        x + d * 3,
        hem - 3,
      );
      poly(mid, d * 4, y + 2, x + d, hem - 3, x - 4 * d, hem - 2);
      line(8 * d, y + 1, x + d * 7, hem - 5, lit);
      line(x + d * 5, hem - 4, x + d * 8, hem - 5, rim);
      line(4 * d, y + 3, x - d * 2, hem - 6, lit);
      line(x - 7 * d, hem - 2, x + d, hem - 2, ink);
      line(x - d * 4, hem - 3, x + d, hem - 4, lit);
      line(x - d * 7, hem - 5, d * 3, y + 10, ink);
    }
    poly(ink, -5, y, 6, y + 1, 4, y + 16, -4, y + 27, -5, y + 14);
    poly(mid, -4, y + 2, 1, y + 4, -3, y + 20);
  }
  function sleeve(p, x, y, tx, ty, col, far) {
    const { box, poly, line } = p;
    const [low, mid, high, edge] = col;
    // At rest the cuff runs horizontally across the hanging wrist.
    if (ty - y > 15 && abs(tx - x) < 14) {
      poly(
        ink,
        x - 6,
        y + 3,
        x - 3,
        y - 5,
        x + 4,
        y - 5,
        x + 6,
        y + 6,
        tx + 5,
        ty - 3,
        tx - 6,
        ty - 3,
      );
      poly(
        far ? low : mid,
        x - 5,
        y + 2,
        x - 3,
        y - 4,
        x + 3,
        y - 4,
        x + 5,
        y + 6,
        tx + 4,
        ty - 4,
        tx - 5,
        ty - 4,
      );
      poly(
        far ? mid : high,
        x - 4,
        y,
        x - 2,
        y - 4,
        x + 2,
        y - 4,
        x + 3,
        y + 5,
        tx + 2,
        ty - 5,
        tx - 3,
        ty - 5,
      );
      line(x - 4, y + 11, x + 1, y + 13, low);
      line(tx - 4, ty - 6, tx + 3, ty - 6, far ? mid : edge);
      box(tx - 2, ty - 4, 6, 9, ink);
      box(tx - 1, ty - 4, 4, 8, far ? darkSkin : skin);
      box(tx + 2, ty - 4, 1, 6, far ? skin : warm);
      return;
    }
    // Lift the forearm and let the cloth hang from the elbow.
    let reach = Math.hypot(tx - x, ty - y);
    const elbow = clamp(13 - reach * 0.29, 0, 9);
    const ex = round((x + tx) * 0.5 - 2),
      ey = round((y + ty) * 0.5 + elbow);
    const wx = round(tx + (ex - tx) * 0.31),
      wy = round(ty + (ey - ty) * 0.31);
    line(wx - 2, wy - 2, tx - 2, ty - 2, ink, 6);
    line(wx - 1, wy - 1, tx - 1, ty - 1, far ? darkSkin : skin, 4);
    poly(
      ink,
      x - 5,
      y + 3,
      x - 2,
      y - 5,
      x + 4,
      y - 5,
      ex + 1,
      ey - 5,
      wx,
      wy - 5,
      wx + 4,
      wy + 5,
      ex + 3,
      ey + 8,
      ex - 6,
      ey + 7,
      x - 5,
      y + 9,
    );
    poly(
      far ? low : mid,
      x - 4,
      y + 3,
      x - 2,
      y - 4,
      x + 4,
      y - 4,
      ex,
      ey - 4,
      wx,
      wy - 4,
      wx + 3,
      wy + 4,
      ex + 2,
      ey + 7,
      ex - 5,
      ey + 6,
      x - 4,
      y + 8,
    );
    poly(
      far ? mid : high,
      x - 4,
      y,
      x - 1,
      y - 4,
      x + 3,
      y - 4,
      ex + 1,
      ey - 3,
      wx,
      wy - 4,
      wx + 1,
      wy + 1,
      ex,
      ey + 4,
      ex - 4,
      ey + 2,
    );
    line(ex - 4, ey + 1, ex + 2, ey + 5, low);
    line(wx - 2, wy - 3, wx + 1, wy + 4, far ? high : edge);
    line(wx - 3, wy - 1, ex + 1, ey, far ? low : mid);
    line(x - 1, y - 4, x + 4, y - 4, far ? high : edge);
    box(tx - 1, ty - 3, 5, 5, shadow);
    box(tx, ty - 3, 4, 4, far ? skin : warm);
    box(tx + 2, ty - 5, 2, 3, skin);
    box(tx, ty - 2, 2, 3, far ? darkSkin : skin);
    box(tx + 3, ty - 4, 1, 3, warm);
  }

  let headBuffer;
  function body(
    p,
    {
      x,
      y,
      dir,
      partner,
      t,
      walk = 0,
      turn = 0,
      reach = 0,
      hand = null,
      bow = 0,
      rest = 0,
      step = 0,
    },
  ) {
    const { box, line, poly, ctx } = p;
    const outfit = outfits[+partner];
    const [low, mid, high, edge] = outfit;
    const bob = sin(t * 2.35 + (partner ? 2 : 0)),
      stride = sin(walk) * step;
    const back = 1 - abs(cos(turn * PI));
    const facing = (turn > 0.5 ? -1 : 1) * dir;
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(facing, 1);
    const spread = round(17 - 6 * back + stride * 7 + 4 * reach - 10 * rest);
    const waist = round(
      -36 + abs(stride) * 2 + reach * 2 + back * 2 - rest * 2,
    );
    const neck = round(waist - 24 + bob + bow * 6);
    const lean = round(2 + reach * 5 + bow * 12 + step * 2);
    hakama(p, waist, spread, stride, min(5, lean), partner);
    const nearHand = hand
      ? [round((hand.x - x) * facing), round(hand.y - y)]
      : [
          round(19 + lean + reach * 8 - rest * 23),
          round(neck + 7 + bob + 3 * step + rest * 25),
        ];
    sleeve(
      p,
      lean + 6,
      neck + 6,
      round(25 + lean + 6 * reach - 21 * back - rest * 18),
      round(neck + 2 + bob + step * 4 + 9 * back + rest * 30),
      outfit,
      true,
    );
    poly(
      ink,
      -10,
      waist,
      -12,
      waist - 5,
      lean - 11,
      neck + 3,
      lean - 5,
      neck - 2,
      lean + 6,
      neck - 2,
      lean + 11,
      neck + 6,
      10,
      waist - 1,
      8,
      waist + 3,
    );
    poly(
      low,
      -9,
      waist,
      -10,
      waist - 6,
      lean - 10,
      neck + 4,
      lean - 5,
      neck - 1,
      lean + 6,
      neck - 1,
      lean + 10,
      neck + 6,
      9,
      waist - 1,
      8,
      waist + 2,
    );
    poly(
      high,
      -7,
      waist - 1,
      lean - 8,
      neck + 3,
      lean - 4,
      neck - 1,
      lean + 6,
      neck - 1,
      lean + 9,
      neck + 6,
      8,
      waist - 1,
    );
    poly(
      mid,
      -7,
      waist - 2,
      lean - 8,
      neck + 3,
      lean - 3,
      neck + 4,
      lean + 5,
      waist - 2,
    );
    poly(
      ink,
      lean - 3,
      neck - 4,
      lean + 5,
      neck - 4,
      lean + 6,
      neck + 8,
      lean + 2,
      neck + 5,
    );
    poly(
      darkSkin,
      lean - 2,
      neck - 4,
      lean + 4,
      neck - 6,
      lean + 5,
      neck + 5,
      lean - 1,
      neck + 1,
    );
    if (back < 0.6) {
      line(lean + 7, neck + 2, 6, waist - 2, low, 2);
      line(lean - 4, neck, lean + 8, neck + 12, low, 2);
      line(lean - 4, neck - 1, lean + 8, neck + 11, edge, 2);
      line(lean + 7, neck + 1, lean + 8, neck + 8, edge);
      line(lean + 6, waist - 6, 8, waist - 5, mid);
    } else {
      line(lean - 1, neck + 2, 0, waist, mid);
      box(lean - 2, neck + 4, 4, 4, low);
      box(lean - 1, neck + 5, 2, 2, edge);
    }
    box(-10, waist - 3, 20, 5, ink);
    line(-10, waist - 2, 9, waist - 1, "#413449");
    box(5, waist - 2, 4, 4, "#0e1020");
    line(6, waist, 2, waist + 8, ink, 2);
    line(7, waist, 12, waist + 6, ink, 2);
    box(-8, waist - 3, 5, 1, low);
    if (bow > 0.01) {
      headBuffer ??= Maai.pixel.surface(48, 32);
      const pen = Maai.pixel.pens(headBuffer.getContext("2d"));
      pen.ctx.clearRect(0, 0, 48, 32);
      face(pen, partner, 33, 16, t, 0, 0);
      ctx.save();
      ctx.translate(lean + 1, neck);
      ctx.rotate(0.67 * bow);
      ctx.drawImage(headBuffer, -33, -24);
      ctx.restore();
    } else face(p, partner, lean + 1, neck - 8, t, back, 0);
    sleeve(p, lean - 6, neck + 6, nearHand[0], nearHand[1], outfit, false);
    ctx.restore();
  }
  function echo(p, g, t) {
    const { oval, glow, box, sparkle } = p;
    const contact = g.phase === "follow" || g.phase === "lit";
    const mid = (g.player + g.partner) * 0.5;
    const y = 170 + round(2 * sin(t * 3));
    const color = g.stable ? "#fff5b4" : g.offset > 0 ? "#84f4ff" : "#ff6238";
    const bow = g.finished ? min(1, g.age * 2) : 0;
    const ext = clamp(g.gap / 2, 19, 40);
    for (let partner of [true, false]) {
      const x = partner ? g.partner : g.player;
      const dir = partner ? -g.dir : g.dir;
      oval(x, 224, 31, 5, "#160d2475");
      oval(x, 224, 24, 3, "#140c206d");
      body(p, {
        x,
        y: 224,
        dir,
        partner,
        t,
        walk: (partner ? g.travel : g.distance) * 0.14,
        step: partner ? clamp(abs(g.pace) / 45, 0, 1) : Number(g.walking),
        hand: contact ? { x: x + dir * (ext - 2), y } : null,
        bow,
      });
    }
    if (contact) {
      for (let i = 0; i < 20; i++) {
        const k = i / 20;
        const x = mid + (k - 0.5) * (g.gap - 2 * ext);
        box(
          x,
          y + sin(k * PI) * (g.offset > 0 ? g.offset * 0.21 : 0),
          2,
          1,
          color,
        );
      }
      glow(mid, y, 18, g.stable ? "#ffbb39" : color, 0.83);
      if (g.stable) sparkle(mid, y, "#fffada", 4);
      else {
        const d = abs(g.offset) * 0.24;
        sparkle(mid - d, y, color, 2);
        sparkle(mid + d, y, color, 2);
      }
    }
  }
  function draw(p, g, t) {
    if (g?.wave) return Maai.ukemi.draw(p, g, t);
    if (g?.isUke) return echo(p, g, t);
    const { oval, glow, sparkle, ctx, line } = p;
    const phase = g?.phase,
      travel = g?.travel || 0;
    let player = g?.player ?? 268,
      uke = g?.uke ?? 396;
    let d = g?.dir ?? 1,
      a = g?.turn ?? 0;
    let v = clamp(a, 0, 1),
      reach = sin(v * PI);
    const moving =
      phase === "approach" &&
      g.age > 0.55 &&
      !g.waitForFeet &&
      g.speed > 0 &&
      !(g.assisted && g.ready && g.gap <= Maai.tide.REACH);
    const reset = phase === "return";
    const meet =
      phase === "turn" ||
      phase === "lit" ||
      phase === "finish" ||
      (phase === "miss" && a > 0);
    let y = 224,
      uy = 222;
    if (meet) {
      y += round(9 * reach);
      uy -= round(13 * reach);
    }
    let hand = null;
    if (meet && a > 0.12 && a < 0.83) {
      const x = player + (uke - player) * 0.5 - d * 8;
      hand = { x, y: 169 + round(10 * reach - 5 * sin(v * PI * 2)) };
      glow(hand.x, hand.y, 22, "#ffb941", 0.73);
    }
    for (let [x, z] of [
      [player, y],
      [uke, uy],
    ]) {
      oval(x, z, 36, 5, "#160d2475");
      oval(x, z, 27, 3, "#140c206d");
    }
    let bow = phase === "finish" ? clamp(g.age * 2, 0, 1) : 0;
    let turning = reset
      ? 1
      : v < 0.74
        ? min(0.57, v * 1.1)
        : 0.57 + clamp((v - 0.74) * 4.3, 0, 0.43);
    if ((reset && g.age > 0.34) || phase === "finish") d *= -1;
    body(p, {
      x: uke,
      y: uy,
      dir: -d,
      partner: true,
      t,
      walk: travel * 0.14,
      reach: meet ? reach : moving ? (g.response === "surge" ? 0.94 : 0.43) : 0,
      hand,
      step: moving || reset ? 1 : 0,
      bow,
      rest: g?.resting || 0,
    });
    body(p, {
      x: player,
      y,
      dir: g?.dir ?? 1,
      partner: false,
      t,
      walk: (g?.distance || 0) * 0.14,
      step: reset || g?.walking ? 1 : 0,
      turn: turning,
      reach,
      hand,
      bow,
      rest: g?.resting || 0,
    });
    if (hand) {
      glow(hand.x, hand.y, 9, "#ffca48", 0.6);
      sparkle(hand.x, hand.y, "#fffada", 2);
    }
  }
  return { draw, body, face };
})();
