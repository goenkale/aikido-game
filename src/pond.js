"use strict";
// The floating floor is a separate, transparent layer above the koi.
Maai.pond = (() => {
  const { surface, pens, random, mix } = Maai.pixel;
  const { PI, sin, cos, abs, min } = Math;
  const CX = 256,
    CY = 151,
    SY = 0.61,
    TAU = PI * 2;
  const screen = (x, y) => [CX + x, CY + y * SY];
  const world = (x, y) => [x - CX, (y - CY) / SY];
  const ink = "#0e162a";
  const point = (r, a) => screen(r * cos(a), r * sin(a));
  let water, floorLayer;
  function paintWater(p) {
    const { box, glow, grad, oval } = p;
    const r = random(190887);
    grad(0, 0, 512, 288, [
      "#071328",
      "#10506a",
      "#117482",
      "#133f60",
      "#0c1b34",
    ]);
    glow(367, 36, 140, "#68f3cf", 0.48);
    glow(51, 99, 68, "#46dfca", 0.3);
    for (let i = 0; i < 320; i++) {
      const x = r(512),
        y = r(286);
      const c = r() > 0.5 ? "#00132d26" : "#38bfa318";
      oval(x, y, r(30, 8), r(6, 1), c);
    }
    for (let i = 0; i < 3500; i++) {
      const x = r(512),
        y = r(288);
      const a = abs(x - 358) < r(8, 78) && y < 105;
      const col = a ? "#b8ffe480" : r() > 0.45 ? "#0a142d46" : "#9dffe532";
      box(x, y, r(16, 1), 1, col);
      if (i % 4 === 0) box(x + 6, y - 2, r(8, 1), 1, col);
    }
    for (let d of [-1, 1]) {
      const x = CX + d * 169;
      for (let y of [92, 224]) {
        glow(x, y + 21, 51, "#fc7f38", 0.44);
        for (let i = 0; i < 47; i++)
          box(
            x + r(16, -17),
            y + r(40, 2),
            r(12, 1),
            1,
            r() > 0.46 ? "#feb35c88" : "#ed6f4155",
          );
      }
    }
  }
  function floor(p) {
    const { ctx, box, oval, line, poly, grad, glow } = p;
    const r = random(74522);
    function disk(rad, c, y = 0) {
      oval(CX, CY + y, rad, rad * SY, c);
    }
    for (let d of [-1, 1]) {
      ctx.save();
      if (d === 1) {
        ctx.translate(512, 0);
        ctx.scale(-1, 1);
      }
      box(0, CY - 19, 104, 62, "#071128a8");
      box(0, CY - 24, 106, 52, "#1d1528");
      for (let x = 0; x < 104; x += 11) {
        box(x, CY - 23, 10, 46, r() > 0.5 ? "#9b5042" : "#924443");
        box(x, CY - 21, 1, 44, "#c66d46");
        for (let k = 0; k < 11; k++)
          box(x + r(10), CY - 22 + r(33), 1, r(12, 2), "#56234264");
      }
      for (let y of [CY - 23, CY + 25]) {
        box(0, y - 1, 109, 4, ink);
        box(0, y, 108, 1, "#e88851");
        for (let x of [9, 40, 70, 95]) {
          box(x - 3, y - 17, 8, 19, ink);
          box(x - 2, y - 14, 4, 13, "#af372d");
          box(x - 2, y - 13, 1, 12, "#ed6840");
          box(x - 4, y - 18, 9, 4, "#582239");
          box(x - 4, y - 17, 9, 1, "#ffc171");
          oval(x, y - 20, 2, 2, "#fdb259");
        }
        box(0, y - 13, 104, 6, "#39132b");
        box(0, y - 13, 104, 3, "#ca3524");
        box(0, y - 13, 104, 1, "#ff9861");
        box(0, y - 6, 104, 2, "#6e2034");
      }
      ctx.restore();
    }
    disk(175, "#04102e66", 10);
    disk(169, "#08182b", 7);
    disk(167, "#803d39", 5);
    for (let j = 0; j <= 44; j++) {
      const [x, y] = point(166, (PI * j) / 44);
      box(x - 2, y - 2, 4, 10, ink);
      box(x - 1, y, 2, 5, "#db7844");
    }
    disk(168, ink);
    disk(166, "#e18d52");
    disk(164, "#72293b");
    disk(161, "#3d2132");
    disk(159, "#d69260");
    disk(157, ink);
    disk(155, "#4f5f69");
    disk(153, "#1c3745");
    // Slate-coloured timber, with a bright chamfer on the top edge of each board.
    for (let iy = -91; iy <= 91; iy++) {
      const half = 151 * Math.sqrt(1 - (iy / 93) ** 2);
      const stripe = (iy + 92) % 13;
      const base = mix("#465565", "#233954", (iy + 91) / 182);
      box(
        CX - half,
        CY + iy,
        half * 2 + 1,
        1,
        stripe === 0 ? "#192d45" : stripe === 1 ? "#516578" : base,
      );
      for (let j = 0; j < 14; j++) {
        const x = r(half, -half);
        box(
          CX + x,
          CY + iy,
          min(half - x, r(40, 3)),
          1,
          r() < 0.5 ? "#0c182b24" : "#c3d6c617",
        );
      }
      if (stripe === 4)
        for (let end of [-1, 1]) {
          box(CX + end * (half - 12), CY + iy, 2, 2, "#1a2541");
          box(CX + end * (half - 12), CY + iy, 2, 1, "#888382");
        }
    }
    glow(270, 95, 113, "#87e6cc", 0.12);
    function ring(rad, c, spacing = 1, count = 480) {
      for (let i = 0; i < count; i += spacing)
        line(
          ...point(rad, (i * TAU) / count),
          ...point(rad, ((i + 1) * TAU) / count),
          c,
        );
    }
    ring(147, "#aa8971");
    ring(144, "#13283c");
    ring(141, "#e6b7787e", 3, 300);
    ring(102, "#d5a27744");
    ring(99, "#d5a2772c");
    ring(35, "#d5a27738");
    ring(31, "#d5a27728");
    for (let i = 0; i < 32; i++) {
      const a = (i * TAU) / 32;
      const [x, y] = point(162, a);
      oval(x, y, 3, 2, ink);
      oval(x, y, 2, 1, "#c17648");
      box(x - 1, y - 1, 2, 1, "#ffe7a2");
      if (i % 4 === 0) {
        poly(
          "#c6ae8096",
          ...point(149, a),
          ...point(140, a - 0.023),
          ...point(131, a),
          ...point(140, a + 0.023),
        );
        line(...point(128, a), ...point(125, a), "#f3c88777");
      }
    }
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4;
      for (let d of [-1, 1]) {
        line(...point(4, a), ...point(16, a + 0.29 * d), "#af997444");
        line(...point(16, a + 0.29 * d), ...point(28, a), "#af997444");
      }
    }
  }
  function pads(p, x, y, r) {
    const { oval, poly, line, box } = p;
    for (let i = 0; i < 16; i++) {
      const u = x + r(29, -29),
        v = y + r(14, -14),
        w = r(11, 4);
      oval(u, v + 2, w, w * 0.56, "#091f37ab");
      oval(u, v, w, w * 0.55, "#153444");
      oval(u, v - 1, w - 1, w * 0.5, i % 2 ? "#19635a" : "#297767");
      oval(u - 1, v - 2, w * 0.68, w * 0.28, "#4a925f");
      line(u - w * 0.66, v - 3, u - 1, v - w * 0.53, "#96bc65");
      poly("#103c4a", u, v, u + w, v + w * 0.33, u + w, v - w * 0.13);
    }
    for (let k = 0; k < 2; k++) {
      const a = x - k * 20,
        b = y - 8 + k * 14;
      for (let i = 0; i < 6; i++) {
        const d = (i - 2.5) * 0.51;
        const u = a + sin(d) * 7,
          v = b - cos(d) * 7;
        poly(i % 2 ? "#da4370" : "#ffa0a4", a - 4, b, u, v - 2, a + 4, b);
        line(u, v - 2, a, b - 1, i % 2 ? "#ff8b9b" : "#ffeaba");
      }
      oval(a, b - 2, 3, 2, "#ffc277");
      box(a - 1, b - 4, 2, 2, "#ffef9f");
    }
  }
  function stoneLamp(p, x, y) {
    const { oval, poly, box, line, glow } = p;
    const shade = "#26324c",
      light = "#778092",
      edge = "#efa468";
    oval(x, y + 3, 19, 4, "#0a192d8f");
    for (const [w, h] of [
      [15, 0],
      [11, -4],
      [5, -9],
      [12, -17],
    ]) {
      box(x - w, y + h - 4, w * 2 + 1, 6, ink);
      box(x - w + 1, y + h - 4, w * 2 - 1, 3, shade);
      box(x - w + 1, y + h - 4, w * 2 - 2, 1, light);
      box(x - w + 1, y + h - 4, 4, 1, edge);
    }
    box(x - 4, y - 17, 9, 10, shade);
    box(x - 4, y - 16, 2, 8, light);
    box(x - 8, y - 32, 17, 13, ink);
    box(x - 6, y - 30, 13, 10, "#fb742b");
    box(x - 5, y - 30, 10, 8, "#ffe285");
    box(x - 4, y - 29, 7, 6, "#fff4c2");
    for (let d of [-1, 1]) box(x + d * 5, y - 31, 1, 11, "#812e27");
    poly(
      ink,
      x - 19,
      y - 31,
      x - 8,
      y - 37,
      x,
      y - 44,
      x + 9,
      y - 37,
      x + 19,
      y - 31,
      x + 16,
      y - 28,
      x - 16,
      y - 28,
    );
    poly(
      light,
      x - 16,
      y - 32,
      x - 5,
      y - 38,
      x,
      y - 42,
      x + 5,
      y - 37,
      x + 16,
      y - 32,
    );
    poly(shade, x - 13, y - 32, x + 1, y - 40, x + 6, y - 36, x + 15, y - 32);
    line(x - 17, y - 31, x + 16, y - 31, "#915350");
    box(x - 10, y - 30, 21, 1, "#e37943");
    oval(x, y - 43, 4, 3, ink);
    oval(x, y - 44, 3, 3, light);
    oval(x + 1, y - 44, 2, 2, shade);
    box(x - 1, y - 47, 2, 1, "#ffdc89");
    glow(x, y - 26, 33, "#ff8640", 0.51);
    glow(x, y - 25, 13, "#ffed86", 0.72);
  }
  function maple(p, r) {
    const { ctx, box, oval, line } = p;
    for (let d = 0; d < 4; d++) {
      ctx.save();
      if (d & 1) {
        ctx.translate(512, 0);
        ctx.scale(-1, 1);
      }
      if (d & 2) {
        ctx.translate(0, 288);
        ctx.scale(1, -1);
      }
      for (let i = 0; i < 5; i++) {
        const x = r(104, 14),
          y = r(82, 12) * (1 - x / 153);
        line(1, 1, x * 0.68, y * 0.4, "#2a1930", 5);
        line(x * 0.68, y * 0.4, x, y, "#401f38", 2);
        for (let j = 0; j < 7; j++) {
          const a = x + r(19, -22),
            b = y + r(13, -23);
          line(x, y, a, b, "#361731");
          oval(a, b, 13, 7, "#481939");
          for (let k = 0; k < 65; k++) {
            const t = r(TAU),
              u = r(1);
            const c = r() * 0.4 + sin(t) * u * 0.42 + cos(t) * u * 0.25;
            const col =
              c < 0.04
                ? "#3b1b38"
                : c < 0.31
                  ? "#7d213e"
                  : c < 0.52
                    ? "#bb3343"
                    : c < 0.7
                      ? "#ed5935"
                      : "#ffa74f";
            box(
              a + cos(t) * u * 19,
              b + sin(t) * u * 11,
              r(6, 1),
              r(3, 1),
              col,
            );
          }
        }
      }
      ctx.restore();
    }
  }
  function koi(p, x, y, a, t, red) {
    const { box, oval, line } = p;
    // The spine bends back from the head with increasing amplitude.
    let prev;
    for (let j = 21; j >= 0; j--) {
      const v = j / 21;
      const side = sin(t * 3.2 - v * 5.2) * v * v * 6;
      const u = x + j * cos(a) - side * sin(a),
        w = y + (j * sin(a) + side * cos(a)) * 0.8;
      const radius =
        j < 3
          ? 2 + j * 0.4
          : j > 17
            ? (j - 17) * 0.72
            : 4 * (1 - ((j - 4) / 15) ** 2);
      const col =
        j > 17
          ? "#d1d8ae"
          : (red ? j < 6 || (j > 9 && j < 14) : j > 3 && j < 8)
            ? "#ff6035"
            : "#ffdfaa";
      if (j === 6 || j === 16)
        for (let d of [-1, 1])
          line(
            u,
            w,
            u - d * sin(a) * 7 + cos(a) * 4,
            w + d * cos(a) * 5 + sin(a) * 3,
            "#ffc284",
            2,
          );
      oval(u, w, radius, radius * 0.76, col);
      if (prev && j < 14) box(u - 1, w - radius * 0.67, 2, 1, "#fffad7");
      prev = u;
      if (j === 2) box(u - sin(a) * 1.5, w + cos(a) * 1.5, 1, 1, ink);
    }
  }
  function draw(p, t, done) {
    if (!water) {
      water = surface();
      floorLayer = surface();
      paintWater(pens(water.getContext("2d")));
      const b = pens(floorLayer.getContext("2d")),
        r = random(7734);
      floor(b);
      for (const [x, y] of [
        [16, 88],
        [184, 26],
        [476, 96],
        [439, 254],
        [48, 251],
        [498, 209],
      ])
        pads(b, x, y, r);
      for (let x of [85, 427]) for (let y of [105, 224]) stoneLamp(b, x, y);
      maple(b, r);
    }
    const { ctx, box, glow, oval } = p;
    ctx.drawImage(water, 0, 0);
    for (let i = 0; i < 6; i++) {
      const a = t * (0.22 + i * 0.021) + i * 2.7;
      const x = (i % 2 ? 460 : 49) + 26 * cos(a);
      const y = 151 + sin(a) * (82 + 5 * i);
      koi(p, x, y, Math.atan2(-95 * cos(a), 26 * sin(a)), t + i * 3, i % 3);
    }
    for (let i = 0; i < 148; i++) {
      const x = (i * 89 + sin(t + i) * 4) % 512,
        y = (i * 67) % 285;
      box(x, y, 3 + 3 * cos(t * 1.6 + i * 7), 1, "#b8ffe08f");
    }
    ctx.drawImage(floorLayer, 0, 0);
    for (let i = 0; i < done; i++) {
      const [x, y] = point(162, Math.PI * (1.25 + i / 8));
      glow(x, y, 16, "#ffc246", 0.8);
      oval(x, y, 3, 2, "#fff6b8");
    }
    for (let i = 0; i < 26; i++) {
      const x = (23 + i * 133 + t * 4) % 512,
        y = (t * (4 + (i % 6)) + i * 193) % 288;
      if (abs(x - CX) < 126 && y > 65 && y < 230) continue;
      box(
        x + sin(i + t) * 7,
        y,
        3 * cos(i + t),
        2,
        i % 2 ? "#ff7b32" : "#ffb44d",
      );
    }
  }
  return { draw, screen, world, SY };
})();
