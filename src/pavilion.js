"use strict";
Maai.pavilion = (() => {
  const { surface, pens, random } = Maai.pixel;
  const { sin, cos, abs, PI } = Math;
  const ink = "#1e152e",
    edge = "#834043";
  let still;
  function branch(p, flip) {
    const { ctx, line, oval, box, poly } = p;
    const r = random(flip ? 534 : 315);
    ctx.save();
    if (flip) {
      ctx.translate(512, 0);
      ctx.scale(-1, 1);
    }
    function limb(points, w) {
      for (let i = 2; i < points.length; i += 2) {
        let x = points[i - 2],
          y = points[i - 1],
          xx = points[i],
          yy = points[i + 1];
        const weight = Math.max(1, w - i * 0.6);
        line(x, y, xx, yy, "#3d213e", weight);
        line(x + weight - 1, y, xx + weight - 1, yy, "#af5656", 1);
      }
    }
    const coords = flip
      ? [
          [63, 167, 84, 140, 91, 97, 128, 64, 140, 21],
          [88, 122, 109, 113, 143, 109, 155, 96],
          [110, 88, 157, 70, 164, 50],
          [132, 50, 189, 42, 208, 19],
        ]
      : [
          [63, 178, 85, 162, 100, 115, 87, 68, 124, 39],
          [98, 138, 121, 112, 158, 103, 170, 89, 201, 87],
          [94, 93, 136, 68, 169, 66, 182, 32],
          [130, 68, 182, 53, 229, 35],
        ];
    coords.forEach((v, i) => limb(v, i ? 6 : 14));
    const blooms = [];
    for (const points of coords)
      for (let i = 2; i < points.length; i += 2) {
        const x = points[i],
          y = points[i + 1];
        if (y > 126) continue;
        for (let j = 0; j < 4; j++) {
          const a = r(2 * PI),
            ex = x + cos(a) * r(30, 6),
            ey = y + sin(a) * r(13, 5);
          line(x, y, ex, ey, "#45203d", 2);
          blooms.push([ex, ey, r(21, 8), r(11, 5)]);
        }
      }
    for (let i = 0; i < 42; i++)
      blooms.push([r(233, 66), r(51, 19), r(27, 11), r(13, 6)]);
    for (const [x, y, w, h] of blooms) {
      oval(x, y, w * 0.8, h * 0.7, "#752745");
      for (let j = 0; j < 48; j++) {
        const a = r(1, -1),
          b = r(1, -1) * (1 - a * a) ** 0.5;
        const u = x + a * w,
          v = y + b * h,
          z = -b + 0.45 * a + r(0.85);
        const c =
          z < 0
            ? "#8b354f"
            : z < 0.45
              ? "#b44159"
              : z < 0.98
                ? "#e75a6b"
                : z < 1.38
                  ? "#ff8b89"
                  : "#ffcfad";
        box(u, v, r(6, 2), r(4, 1), c);
        if (j % 4 === 0)
          box(u + 1, v + 2, 1, 1, z > 0.75 ? "#ffedbc" : "#ec6c79");
      }
    }
    // A few petals on the outer branches break the silhouette.
    for (let i = 0; i < 55; i++) {
      const x = r(206, 92),
        y = r(132, 70);
      box(x, y, 2, 1, i % 3 ? "#ff96a1" : "#ffda9d");
    }
    ctx.restore();
  }
  function mats(p) {
    const { box, poly, grad, line, glow } = p;
    const rand = random(3134);
    box(0, 175, 512, 16, ink);
    for (let i = 0; i < 4; i++) {
      const y = 176 + i * 3;
      box(0, y, 512, 2, i === 0 ? "#ffbc74" : i === 1 ? "#ba6246" : "#754044");
      for (let j = 0; j < 65; j++)
        box(rand(512), y, rand(14, 3), 1, "#65364573");
    }
    grad(0, 188, 512, 100, ["#ddaa6d", "#e2bd7b", "#bc9769", "#704d5b"]);
    for (let y = 188; y < 288; y++) {
      const v = y - 188;
      for (let x = 0; x < 512; x += 3) {
        const k = x / 3 + v;
        box(x, y, 1, 1, k % 2 ? "#643e3936" : "#fff0aa3e");
        if (rand() < 0.15) box(x + 1, y, 2, 1, "#55324e16");
      }
    }
    function seam(y, w) {
      box(0, y, 512, w, ink);
      box(0, y + 1, 512, w - 2, "#2b4240");
      for (let i = 0; i < 512; i += 7) {
        box(i, y + 1, 2, 1, "#8a8060");
        if (w >= 4) box(i + 3, y + w - 2, 2, 1, "#667057");
      }
    }
    seam(188, 3);
    seam(202, 3);
    seam(238, 5);
    for (let d of [-1, 1]) {
      for (let [x, z, y, y2, w] of [
        [85, 99, 191, 202, 3],
        [168, 212, 205, 238, 5],
        [0, 0, 243, 288, 6],
      ]) {
        const a = 256 + x * d,
          b = 256 + z * d;
        poly(
          "#35253b",
          a - w / 2,
          y,
          a + w / 2,
          y,
          b + w * 0.7,
          y2,
          b - w * 0.7,
          y2,
        );
        line(a, y, b, y2 - 1, "#647059", 2);
      }
      poly(
        "#51314a5f",
        256 + 177 * d,
        188,
        256 + 256 * d,
        188,
        256 + 256 * d,
        288,
        256 + 155 * d,
        288,
      );
    }
    poly("#ffed9d3e", 171, 188, 383, 188, 304, 285, 45, 285);
    for (let x of [133, 384, 395])
      poly("#6b30462a", x, 188, x + 7, 188, x - 74, 288, x - 84, 288);
    glow(324, 185, 93, "#ffd579", 0.52);
    for (let i = 0; i < 120; i++) {
      let x = rand(512),
        y = rand(246, 190);
      if (abs(x - 256) < 148 && i % 7) continue;
      box(x - 1, y + 1, 4, 1, "#6435546e");
      box(x, y, 3, 1, i % 3 ? "#ee8881" : "#ffe6b7");
      box(x + 3, y - 1, 1, 1, "#fff4bf");
    }
    grad(0, 233, 512, 55, ["#14112b00", "#26183288", "#161324"]);
  }
  function structure(p) {
    const { ctx, line, poly, box, oval, grad } = p;
    const r = random(192);
    for (let d = 0; d < 2; d++) {
      ctx.save();
      if (d) {
        ctx.translate(512, 0);
        ctx.scale(-1, 1);
      }
      box(0, 0, 76, 188, ink);
      grad(2, 29, 53, 139, ["#7b4154", "#f58967", "#ffd278", "#b66054"]);
      for (let j = 0; j < 12; j++) {
        let y = 33 + j * 12;
        box(0, y, 56, 2, "#612a3d");
        box(0, y + 2, 56, 1, "#ffbd73");
      }
      for (let x = 4; x < 56; x += 13) {
        box(x, 28, 2, 140, "#582039");
        box(x + 2, 30, 1, 139, "#ffbc76");
      }
      for (let [x, w] of [
        [0, 12],
        [51, 9],
        [64, 17],
      ]) {
        box(x, 20, w, 170, ink);
        box(x + 2, 20, w - 4, 164, edge);
        box(x + 2, 20, w - 6, 164, "#492038");
        for (let i = 0; i < 70; i++)
          box(x + r(w - 2), r(175, 32), 1, r(15, 3), "#2c16302e");
        line(x + w - 2, 25, x + w - 2, 183, "#ee9861");
        for (let y of [42, 154, 179]) {
          box(x - 1, y, w + 2, 6, ink);
          box(x, y + 1, w, 1, "#8e5353");
          box(x + w - 5, y + 2, 2, 2, "#e69950");
        }
      }
      box(0, 168, 60, 14, "#411c32");
      for (let i = 0; i < 3; i++) box(3, 170 + i * 4, 50, 1, edge);
      box(0, 186, 83, 4, ink);
      box(0, 186, 83, 1, "#b56445");
      // Brackets under the eaves.
      for (let i = 0; i < 3; i++) {
        box(45, 28 + i * 6, 75 - 12 * i, 6, ink);
        box(47, 29 + i * 6, 70 - 12 * i, 2, edge);
      }
      poly(ink, 0, 189, 49, 189, 14, 230, 0, 230);
      box(0, 0, 6, 243, ink);
      ctx.restore();
    }
    for (let i = 0; i < 8; i++) {
      box(0, i * 4, 512, 4, i % 2 ? edge : ink);
      box(0, i * 4 + 1, 512, 1, "#52283c");
    }
    for (let x = 9; x < 512; x += 28) {
      box(x, 5, 12, 17, ink);
      box(x + 1, 7, 9, 10, "#462239");
      box(x + 10, 7, 1, 12, "#9f4f41");
    }
    box(0, 22, 512, 8, ink);
    box(0, 30, 512, 1, "#ee8861");
    // Shaded hanging leaf emblems repeat between the posts.
    for (let x of [72, 440]) {
      box(x - 8, 20, 17, 15, ink);
      oval(x, 28, 5, 5, "#af7053");
      oval(x, 28, 4, 4, "#5a283b");
      for (let i = 0; i < 5; i++)
        oval(x + 2 * sin(1.256 * i), 28 + 2 * cos(1.256 * i), 1, 1, "#ffb85b");
    }
  }
  function draw(p, t, lights) {
    if (!still) {
      still = surface();
      const b = pens(still.getContext("2d"));
      Maai.bay.vista(b);
      branch(b, false);
      branch(b, true);
      mats(b);
      structure(b);
    }
    const { ctx, glow, line, box, oval, poly } = p;
    ctx.drawImage(still, 0, 0);
    for (let d of [-1, 1]) {
      const x = 256 + d * 159,
        dx = Math.round(sin(t * 1.35 + d) * 2);
      line(x, 30, x + dx, 75, ink);
      Maai.bay.lantern(p, x + dx, 88, 0.87);
      line(x + dx, 100, x + 2 * dx, 110, "#8b2332");
      for (let k = -2; k <= 2; k++)
        line(x + 2 * dx, 110, x + dx * 3 + k, 116, k ? "#b22c39" : "#f59449");
    }
    for (let i = 0; i < lights; i++) {
      const x = 256 + (i % 2 ? 1 : -1) * (110 + Math.floor(i / 2) * 15);
      const y = 170 + sin(i * 1.9 + t * 2);
      glow(x, y, 13, "#ff9827", 0.9);
      box(x - 4, y + 3, 9, 2, ink);
      box(x - 2, y - 3, 5, 6, "#ffae46");
      box(x - 1, y - 2, 3, 4, "#fff8b6");
    }
    for (let i = 0; i < 42; i++) {
      const x = 92 + ((i * 129 + t * 9) % 327) + sin(i + t) * 10;
      const y = 34 + ((t * (6 + (i % 10)) + i * 57) % 156);
      const v = sin(i * 4.7 + t * 1.9);
      box(x, y, v * 4, 1, i % 3 ? "#ffbeb0" : "#fff9c1");
      box(x + v, y + 1, 2, 1, i % 3 ? "#fb7c83" : "#ffe6b6");
    }
    for (let j = 0; j < 14; j++)
      box(
        307 + j * 4 + sin(t * 3 + j) * 3,
        150 + ((j * 7) % 23),
        4,
        1,
        "#ffedb6be",
      );
  }
  return { draw };
})();
