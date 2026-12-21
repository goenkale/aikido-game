"use strict";
Maai.bay = (() => {
  const { W, H, mix, pens, random, surface } = Maai.pixel;
  const { abs, sin, cos, round, floor, max, min, pow } = Math;
  const SUN = 328,
    SEA = 148;
  const palettes = [
    {
      sky: ["#32234e", "#87507c", "#e07978", "#ffaf78", "#ffdfa1"],
      sun: "#fff9cf",
      sy: 101,
      r: 32,
      shine: "#ffbd55",
      light: "#ffda87",
      cloud: "#ac5062",
      rim: "#ffcb80",
      peaks: ["#d87973", "#a45668", "#6b4261", "#403453"],
      water: ["#ffad72", "#c0646d", "#67416a", "#322d57"],
    },
    {
      sky: ["#15183e", "#403466", "#9d4b79", "#f0746b", "#ffb065"],
      sun: "#ffdf9a",
      sy: 126,
      r: 30,
      shine: "#ff9761",
      light: "#ffc562",
      cloud: "#713e65",
      rim: "#ff9975",
      peaks: ["#ae5163", "#864164", "#4c305d", "#262344"],
      water: ["#e77765", "#874264", "#3d305f", "#1f2447"],
    },
    {
      sky: ["#0c102b", "#192554", "#254275", "#4179a0", "#81b7bb"],
      sun: "#fff2d6",
      sy: 69,
      r: 23,
      shine: "#97c5eb",
      light: "#ffe891",
      cloud: "#293969",
      rim: "#6f9bc1",
      peaks: ["#45658c", "#334e79", "#212f5d", "#171f40"],
      water: ["#6c9eb5", "#375482", "#21345e", "#131c3e"],
    },
    {
      sky: ["#1a415b", "#438392", "#8cc1b5", "#ffcd94", "#fff0bb"],
      sun: "#fffbd3",
      sy: 114,
      r: 27,
      shine: "#ffda94",
      light: "#ffdf8a",
      cloud: "#66959b",
      rim: "#fff0cd",
      peaks: ["#c29489", "#836f80", "#426073", "#273048"],
      water: ["#fca57c", "#619196", "#34687d", "#20334b"],
    },
    {
      sky: ["#0b1128", "#132c4a", "#205868", "#369792", "#7ee4b5"],
      sun: "#e8ffde",
      sy: 95,
      r: 24,
      shine: "#9ffdc6",
      light: "#ffbf77",
      cloud: "#183f55",
      rim: "#58c3a3",
      peaks: ["#31807b", "#1f515f", "#17364b", "#171d36"],
      water: ["#61d6a8", "#167573", "#124556", "#101d37"],
    },
    {
      sky: ["#5e3a72", "#b96888", "#ffa28d", "#ffd796", "#fff4b4"],
      sun: "#fffbdb",
      sy: 105,
      r: 26,
      shine: "#ffce79",
      light: "#ffdfa7",
      cloud: "#bf6b82",
      rim: "#ffcf9c",
      peaks: ["#ef9986", "#b27280", "#774f72", "#503558"],
      water: ["#fda586", "#b16078", "#805474", "#533556"],
    },
  ];
  function horizon(p, n) {
    const { box, poly, line, oval, grad, glow, ctx } = p;
    const rand = random(138),
      b = palettes[n];
    grad(0, 0, W, SEA + 2, b.sky);
    glow(SUN, b.sy, 131, b.shine, 0.63);
    if (n === 1 || n === 2 || n === 4)
      for (let i = 0; i < 165; i++) {
        let x = rand(W),
          y = rand(110);
        box(x, y, 1, 1, i % 10 === 0 ? "#ffe9b9" : "#f1c2cc70");
      }
    function cloud(x, y, w, h, t) {
      const base = mix(b.cloud, b.rim, t);
      for (let j = 0; j < 20; j++) {
        const s = rand(0.9, -0.9),
          u = 1 - abs(s);
        oval(
          x + w * s,
          y - rand(h * 0.48) * u,
          rand(w * 0.36, 4) * u,
          rand(h * 0.75) * u,
          base,
        );
      }
      for (let j = 0; j < 24; j++) {
        const rx = rand(w * 1.1, -w);
        box(
          x + rx,
          y + rand(5),
          rand((w - rx) * 0.51, 2),
          1,
          j % 3 ? base : b.rim + "bc",
        );
      }
      for (let j = 0; j < 22; j++) {
        const rx = rand(w * 0.85, -w);
        box(x + rx, y + rand(4, -h * 0.5), rand(17, 2), 1, b.rim + "56");
      }
    }
    ctx.globalAlpha = 0.72;
    cloud(184, 52, 80, 10, 0.12);
    cloud(472, 66, 100, 16, 0.15);
    cloud(147, 93, 97, 22, 0.36);
    cloud(347, 39, 45, 5, 0.24);
    cloud(406, 85, 40, 5, 0.5);
    cloud(276, 72, 53, 6, 0.46);
    ctx.globalAlpha = 1;
    glow(SUN, b.sy, b.r * 2.35, b.shine, 0.64);
    for (let i = 6; i > 0; i--)
      oval(SUN, b.sy, b.r + i * 2, b.r + i * 2, b.sun + "09");
    oval(SUN, b.sy, b.r, b.r, b.sun);
    if (n === 4) {
      // Earthshine falls inside the crescent. Leave the stars behind it.
      oval(SUN - 8, b.sy - 6, b.r - 3, b.r - 3, "#287074");
      oval(SUN - 10, b.sy - 7, b.r - 4, b.r - 4, "#21606b");
    }
    if (n === 2) {
      oval(SUN - 7, b.sy - 8, 6, 5, "#dae4df");
      oval(SUN - 11, b.sy - 3, 5, 4, "#dae4df");
      oval(SUN - 9, b.sy - 6, 5, 6, "#dae4df");
      oval(SUN + 11, b.sy + 11, 4, 3, "#e1e6e3");
    }
    ctx.globalAlpha = 0.8;
    cloud(252, 108, 66, 6, 0.77);
    cloud(426, 100, 75, 13, 0.49);
    cloud(383, 116, 53, 6, 0.61);
    cloud(195, 120, 56, 9, 0.6);
    ctx.globalAlpha = 1;
    // Backlit ridges with sloping, broken facets.
    function ridge(points, layer) {
      const shade = b.peaks[layer],
        top = mix(shade, b.sky[4], 0.235);
      let noise = 0,
        ip = 0,
        last = 0;
      for (let x = 0; x < W; x++) {
        if (x > points[ip + 2]) ip += 2;
        let [x0, y0, x1, y1] = points.slice(ip, ip + 4);
        noise = noise * 0.8 + rand(1.25, -1.25);
        const y = round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + noise);
        const c = mix(
          shade,
          b.sky[4],
          max(0, 1 - abs(SUN - x) / 115) * (0.38 - layer * 0.05),
        );
        box(x, y, 1, SEA + 2 - y, c);
        if (layer < 2 && x > 0 && y >= last) {
          const k = rand(12);
          line(x, y, x - k * 0.8, y + k, top + "77");
        }
        if (layer >= 2 && rand() < 0.52) {
          const h = rand(2 + layer * 1.9);
          line(x, y + 3, x, y - h, c);
          if (h > 4) poly(c, x - 1, y, x, y - h + 1, x + 1, y);
        }
        last = y;
      }
    }
    ridge(
      [
        0, 72, 64, 62, 107, 83, 155, 78, 217, 106, 261, 87, 308, 125, 350, 137,
        392, 98, 437, 120, 490, 79, 512, 90,
      ],
      0,
    );
    ridge(
      [
        0, 88, 60, 101, 156, 77, 228, 123, 271, 111, 312, 134, 358, 142, 400,
        123, 458, 90, 512, 73,
      ],
      1,
    );
    ridge(
      [
        0, 104, 75, 81, 186, 123, 223, 116, 274, 142, 292, 144, 329, 155, 383,
        138, 414, 109, 435, 118, 485, 84, 512, 108,
      ],
      2,
    );
    function pine(x, y, h, c) {
      box(x, y - h, 1, h, c);
      for (let a = 1; a < 6; a++) {
        const w = h * 0.039 * a;
        oval(x, y - h + a * h * 0.135, w, 1.1, c);
        line(x, y - h + a * h * 0.135 - 2, x - w, y - h + a * h * 0.135 + 1, c);
      }
    }
    const ink = b.peaks[3];
    function pagoda(x, y, size) {
      let l = size;
      const gold = b.light;
      for (let i = 0; i < 5; i++) {
        let w = round(l * (0.66 - 0.04 * i));
        box(x - w, y - l * 0.54, w * 2, l * 0.55 + 1, ink);
        for (let j = -w + 2; j < w - 1; j += 4) {
          box(
            x + j,
            y - l * 0.35,
            2,
            max(1, l * 0.23),
            rand() > 0.35 ? gold : "#a85656",
          );
          if (j < 0) box(x + j - 1, y - l * 0.44, 1, l * 0.41, "#a04e53");
        }
        box(x - w - 3, y - 1, w * 2 + 6, 1, ink);
        y -= round(l * 0.52);
        poly(
          ink,
          x - l - 3,
          y - 4,
          x - l + 1,
          y - 2,
          x - w * 0.6,
          y - l * 0.24,
          x,
          y - l * 0.56,
          x + w * 0.6,
          y - l * 0.24,
          x + l - 1,
          y - 2,
          x + l + 3,
          y - 4,
          x + l,
          y,
          x + w,
          y + 2,
          x - w,
          y + 2,
          x - l,
          y,
        );
        line(x - l - 2, y - 4, x - l + 2, y - 2, b.rim);
        line(x - l + 3, y - 2, x, y - l * 0.56, "#ad585d");
        box(x - l + 4, y - 1, l * 0.7, 1, mix(ink, gold, 0.34));
        y -= round(l * 0.21);
        l *= 0.9;
      }
      box(x - 1, y - 9, 3, 7, ink);
      box(x, y - 18, 1, 15, ink);
      for (let i = 0; i < 4; i++) box(x - 2, y - 7 - i * 2, 5, 1, ink);
      box(x, y - 19, 1, 1, gold);
    }
    pagoda(415, 132, 19);
    for (let i = 0; i < 45; i++) {
      let x = rand(255, -15);
      const y = 126 + x * 0.078 + rand(5);
      pine(x, y, rand(14, 4), ink);
    }
    ridge(
      [
        0, 112, 100, 119, 150, 133, 202, 130, 245, 143, 267, 154, 347, 158, 380,
        142, 419, 131, 470, 122, 512, 115,
      ],
      3,
    );
    for (let i = 0; i < 48; i++) {
      const x = i < 26 ? rand(234, 20) : rand(514, 382);
      const y = x < 300 ? 145 + (x - 207) * 0.085 : 144 - (x - 375) * 0.12;
      if (i % 3 === 0) {
        pine(x, y, rand(27, 8), ink);
        continue;
      }
      const w = round(rand(10, 4));
      box(x - w, y - 4, w * 2, 7, ink);
      poly(
        ink,
        x - w - 4,
        y - 4,
        x - w * 0.5,
        y - 9,
        x + w * 0.5,
        y - 9,
        x + w + 3,
        y - 4,
        x + w,
        y - 2,
        x - w,
        y - 2,
      );
      line(x - w - 3, y - 5, x - w * 0.5, y - 9, mix(ink, b.rim, 0.6));
      for (let j = -w + 1; j < w; j += 3)
        box(x + j, y - 2, 2, 2, rand() < 0.72 ? b.light : "#b65d51");
      if (i % 4 === 0) glow(x, y, 7, "#ffb14d", 0.5);
    }
    glow(SUN, SEA - 15, 52, b.shine, 0.35);
  }
  function sea(p, n) {
    const { box, line, oval, poly, grad, ctx } = p;
    const rand = random(92),
      b = palettes[n];
    grad(0, SEA, W, 65, b.water);
    for (let y = SEA; y < 211; y++) {
      for (let i = 0; i < 25; i++) {
        let x = rand(W);
        box(x, y, rand(20, 1), 1, i % 2 ? b.peaks[3] + "44" : b.sky[4] + "26");
      }
      const w = round((y - SEA) * 1.5 + rand(31, 15));
      box(SUN - w, y, w * 2, 1, b.shine + "38");
      for (let j = 0; j < 6; j++) {
        let x = (rand() - 0.5 + rand() - 0.5) * (45 + y - SEA);
        box(
          SUN + x - 8,
          y,
          rand(15, 1),
          1,
          j % 2 ? b.sun + "bc" : b.shine + "91",
        );
      }
    }
    for (let i = 0; i < 2; i++) {
      const x = i ? 390 : 170;
      for (let j = 0; j < 320; j++) {
        let sy = rand(1),
          y = sy * 48 + SEA;
        box(
          x + rand(106, -56) * (i ? 1 : -1),
          y,
          rand(20),
          1,
          rand() > sy ? b.peaks[3] + "72" : "#dda4724b",
        );
      }
    }
    // The tide gate and its reflection.
    function gate(x, y) {
      const c = "#37213a",
        r = "#ad4240",
        hi = "#ff9961";
      for (let d of [-1, 1]) {
        let a = x + d * 12;
        box(a - 1, y - 24, 4, 25, r);
        box(a - 1, y - 24, 2, 25, c);
        box(a + 2, y - 23, 1, 19, hi);
        box(a - 2, y - 4, 6, 5, c);
        box(a - 2, y - 24, 6, 2, c);
      }
      box(x - 18, y - 19, 37, 2, r);
      box(x - 18, y - 18, 37, 1, c);
      box(x - 20, y - 25, 41, 3, r);
      box(x - 2, y - 23, 5, 5, c);
      box(x, y - 22, 1, 3, hi);
      poly(
        c,
        x - 23,
        y - 29,
        x - 14,
        y - 27,
        x + 14,
        y - 27,
        x + 23,
        y - 29,
        x + 20,
        y - 25,
        x + 15,
        y - 24,
        x - 15,
        y - 24,
        x - 20,
        y - 25,
      );
      for (let j = 0; j < 22; j++) {
        const d = rand(2, -2);
        box(x + d - 13, y + j + 1, 3, 1, c + "77");
        box(x + d + 11, y + j + 1, 3, 1, c + "77");
        if (j > 17) box(x + d - 16, y + j + 1, 34, 1, c + "50");
      }
    }
    gate(222, 160);
    for (let i = 0; i < 80; i++) {
      const x = rand(193, -18);
      const y = 154 + rand(10) - x * 0.018;
      oval(x, y, rand(26, 3), rand(5, 1), b.peaks[3]);
      box(x, y + 4, rand(28), 1, b.light + "a0");
    }
    for (let i = 0; i < 2; i++) {
      let x = i ? 370 : 265,
        y = i ? 161 : 154;
      poly(b.peaks[3], x - 9, y - 2, x + 10, y - 2, x + 6, y + 1, x - 5, y + 1);
      box(x, y - 10, 1, 9, b.peaks[3]);
      poly(b.peaks[3], x - 1, y - 10, x - 5, y - 4, x - 1, y - 4);
      box(x + 2, y - 3, 2, 1, b.light);
      box(x - 4, y + 2, 12, 1, b.peaks[3] + "a8");
    }
  }

  function platform(p, n) {
    const { box, line, poly, glow, grad } = p;
    const rand = random(303),
      shade = "#17152a";
    const colors = ["#b06651", "#925062", "#4b4d6e", "#865d53", "#385765"];
    const warm = ["#ffbf6a", "#ed956d", "#83aaa9", "#ffd285", "#6ed6b2"][n];
    box(0, 199, W, H - 199, shade);
    for (let j = 0; j < 8; j++) {
      let y = 200 + 5 * j + j * j * 0.35,
        h = round(5 + j * 0.7);
      for (let x = -rand(110); x < W;) {
        const w = round(rand(145, 76)),
          pct = rand(0.3, 0.02);
        const c = mix(colors[n], shade, pct + 0.058 * j);
        box(x, y, w, h - 1, c);
        box(x, y, w, 1, mix(c, warm, 0.45));
        for (let i = 0; i < 38; i++) {
          const k = rand(w - 4),
            r = rand(h - 3, 1),
            len = rand(min(w - k - 1, 31));
          box(x + k, y + r, len, 1, i % 3 ? shade + "35" : warm + "51");
        }
        for (let k = 2; k < w; k += w - 4) box(x + k, y + 2, 1, 1, shade);
        x += w + 1;
      }
    }
    for (let i = 0; i < 230; i++) {
      let y = rand(246, 199),
        x = SUN + rand(120, -120) + rand(50, -50);
      box(x, y, rand(24, 2), 1, warm + "5c");
    }
    glow(SUN, 192, 103, warm, 0.25);
    box(0, 198, W, 1, warm);
    grad(0, 219, W, 61, ["#14132b00", "#17132d65", "#121124"]);
    for (let x = 0; x < 512; x += 54) {
      box(x, 249, 21, 35, "#20152b");
      box(x - 1, 249, 23, 5, "#352039");
      box(x + 3, 250, 2, 20, "#33213a");
    }
    box(0, 248, W, 3, shade);
    box(0, 248, W, 1, "#97525c");
    for (let d of [0, 1]) {
      const x = d ? 475 : 35;
      for (let j = 0; j < 65; j++) {
        const y = 188 + j * 0.4 - j * j * 0.004;
        box(x + (d ? j : -j), y, 1, 2, shade);
      }
      box(x - 6, 181, 13, 19, shade);
      box(x - 5, 183, 3, 16, "#754052");
      box(x + 4, 184, 1, 15, "#bf5a46");
      box(x - 7, 180, 15, 4, "#40213a");
      box(x - 7, 180, 15, 1, warm);
      for (let j = 0; j < 4; j++)
        line(x - 6, 187 + j * 2, x + 6, 186 + j * 2, "#ac6151");
    }
  }
  // Leaf masses are layered from shade to backlit tips. Small gaps show the sky.
  function maple(p, n, side) {
    const { poly, line, box, oval, ctx } = p;
    const rand = random(side ? 66 : 34);
    ctx.save();
    if (side) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    const bark = "#171329",
      edge = "#552039";
    const leaves = [
      ["#341431", "#651633", "#a52538", "#d63a31", "#f76332", "#ffa048"],
      ["#241435", "#4d1639", "#81163a", "#ba283b", "#e84636", "#fe7e43"],
      ["#100f2b", "#271939", "#4c1c47", "#712149", "#99314f", "#cb4959"],
      ["#152637", "#193746", "#245253", "#487456", "#99a751", "#efbd64"],
      ["#12152a", "#16223a", "#1e394b", "#1d5c62", "#268379", "#69c593"],
    ][n];
    function cluster(x, y, w, h) {
      const layer = rand() > 0.33 ? 1 : 0;
      for (let k = 0; k < 75; k++) {
        const t = rand(1, -1),
          u = rand(1, -1);
        const xx = x + w * t,
          yy = y + u * h * (1 - t * t);
        const b = rand(6, 2);
        oval(xx, yy, b + 1, b * 0.67, leaves[layer]);
        for (let j = 0; j < 7; j++) {
          const a = rand(7, -7);
          box(xx + a, yy + rand(7, -7), rand(5, 1), rand(3, 1), leaves[layer]);
        }
      }
      for (let i = 0; i < 130; i++) {
        const t = rand(1, -1),
          u = rand(1, -1);
        const xx = x + w * t,
          yy = y + u * h * (1 - t * t);
        const f = clampInt(2 + layer + floor(u * 1.35 + rand(1.7, -0.7)), 1, 4);
        for (let j = 0; j < 6; j++) {
          const a = rand(7, -5),
            b = rand(6, -4);
          box(
            xx + a,
            yy + b,
            rand(5, 1),
            rand(3, 1),
            leaves[clampInt(f + (b > 3 ? 1 : 0), 1, 5)],
          );
        }
      }
    }
    function clampInt(x, a, b) {
      return max(a, min(b, x));
    }
    function branch(x, y, dx, dy, w) {
      let x2 = x + dx,
        y2 = y + dy;
      if (w > 2) {
        poly(bark, x, y - w, x2, y2 - w * 0.57, x2, y2 + w * 0.57, x, y + w);
        line(x, y + w, x2, y2 + w * 0.57, edge);
      } else line(x, y, x2, y2, bark, w);
    }
    if (!side) {
      cluster(54, 58, 66, 33);
      cluster(79, 20, 69, 34);
      cluster(149, 22, 60, 15);
      cluster(191, 9, 47, 14);
      cluster(251, 0, 45, 11);
      branch(0, 123, 61, -56, 23);
      branch(56, 66, 69, -25, 11);
      branch(114, 45, 50, -31, 6);
      branch(144, 26, 62, -4, 4);
      branch(194, 22, 44, -14, 2);
      branch(166, 22, 39, 16, 2);
      branch(146, 34, 41, 12, 2);
      branch(184, 45, 32, -4, 1);
      branch(21, 83, 17, -79, 19);
      poly(bark, 0, 30, 32, 13, 48, 85, 27, 138, 27, 175, 55, 207, 0, 227);
      cluster(165, 24, 32, 11);
      cluster(218, 15, 26, 9);
      cluster(198, 45, 21, 7);
      cluster(40, 24, 45, 25);
      cluster(90, 36, 39, 19);
    } else {
      cluster(24, 47, 34, 37);
      cluster(65, 13, 51, 19);
      cluster(125, -2, 49, 15);
      branch(0, 59, 46, -34, 11);
      branch(35, 34, 36, -4, 5);
      branch(63, 31, 60, -18, 3);
      branch(109, 16, 36, 4, 1);
      branch(51, 32, 33, 17, 3);
      branch(80, 48, 33, -7, 1);
      branch(15, 46, 24, -47, 15);
      branch(32, 43, 14, 25, 4);
      branch(43, 67, 30, 7, 2);
      branch(2, 118, 29, -56, 6);
      branch(25, 75, 27, 17, 1);
      poly(
        bark,
        0,
        0,
        19,
        28,
        21,
        57,
        15,
        102,
        7,
        138,
        21,
        192,
        46,
        211,
        0,
        221,
      );
      poly(edge, 15, 110, 24, 77, 16, 91, 9, 132, 22, 188, 12, 137);
      cluster(54, 6, 47, 20);
      cluster(57, 78, 27, 12);
      cluster(94, 47, 27, 8);
      cluster(153, 17, 28, 11);
      cluster(190, 3, 28, 7);
      cluster(16, 87, 20, 15);
    }
    ctx.restore();
  }
  function foreground(p, n) {
    const { line, box, oval, poly, ctx } = p;
    const rand = random(370);
    for (let d of [0, 1]) {
      ctx.save();
      if (d) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      const c = "#101123";
      for (let i = 0; i < 230; i++) {
        let x = rand(135),
          y = 221 + x * 0.54 + rand(23);
        let h = rand(29, 3),
          w = rand(19, -13);
        poly(
          i % 6 ? c : "#301c36",
          x - 2,
          y + 5,
          x + w * 0.4,
          y - h * 0.63,
          x + w,
          y - h,
          x + w * 0.6,
          y - h * 0.52,
          x + 2,
          y + 5,
        );
        if (i % 4 === 0)
          line(x + w, y - h, x + w * 0.6, y - h * 0.55, "#8e3b48");
        oval(x, y + 5, 9, 6, c);
        if (i % 7 === 0) box(x + w, y - h, 3, 2, i % 2 ? "#df4936" : "#913044");
      }
      for (let i = 0; i < 35; i++) {
        const x = rand(102);
        oval(x, 234 + x * 0.54, 19, 13, c);
      }
      ctx.restore();
    }
    for (let i = 0; i < 99; i++) {
      let x = rand(512),
        y = rand(247, 199);
      if (abs(x - 256) < 156 && i % 3) continue;
      box(x, y, rand(5, 1), 1, i % 2 ? "#ee6341" : "#a52e32");
      box(x - 1, y + 1, 3, 1, "#713246");
    }
  }
  function lantern(p, x, y, s = 1) {
    const { ctx, glow, box, oval, line } = p;
    const c = "#25172b";
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(s, s);
    glow(0, 0, 31, "#ff6039", 0.44);
    glow(0, 0, 20, "#ffb548", 0.47);
    box(-1, 10, 3, 6, "#a9282b");
    box(0, 12, 1, 6, "#ff6a30");
    box(-4, -13, 9, 25, c);
    box(-5, -12, 11, 24, c);
    oval(0, 0, 9, 11, "#842335");
    oval(0, 0, 8, 11, "#fa412a");
    oval(0, 0, 6, 10, "#ff9034");
    oval(0, 0, 4, 8, "#ffcf52");
    oval(0, 0, 3, 6, "#ffed97");
    for (let i = -8; i <= 8; i += 3) box(-7, i, 15, 1, "#a8222245");
    box(-4, -12, 9, 1, "#e47842");
    box(-4, 11, 9, 1, "#e47842");
    glow(0, 0, 15, "#ff9b38", 0.32);
    ctx.restore();
  }
  const cached = [];
  function still(n) {
    if (!cached[n]) {
      const bg = surface(),
        p = pens(bg.getContext("2d"));
      horizon(p, n);
      sea(p, n);
      platform(p, n);
      maple(p, n, 0);
      maple(p, n, 1);
      foreground(p, n);
      cached[n] = bg;
    }
    return cached[n];
  }
  function draw(p, n, time, lights = 0) {
    if (n === 5) return Maai.pavilion.draw(p, time, lights);
    const { ctx, box, line, sparkle, glow } = p;
    const b = palettes[n],
      randomWave = random(50);
    ctx.drawImage(still(n), 0, 0);
    const t = time;
    if (n === 4) {
      for (let i = 0; i < 29; i++) {
        const x = 56 + ((i * 139 + t * 5) % 400) + sin(i + t * 0.6) * 11;
        const y = 110 + ((i * 37) % 81) + sin(t * 0.9 + i * 6.7) * 13;
        const flash = sin(t * 1.8 + i * 4.7);
        if (flash < -0.15) continue;
        glow(x, y, 9, "#adff77", 0.42 * max(0, flash));
        box(x, y, flash > 0.8 ? 2 : 1, 1, flash > 0.35 ? "#eeff91" : "#7eb589");
      }
    }
    for (let i = 0; i < 115; i++) {
      let x = randomWave(451, 52) + sin(i + t) * 5,
        y = randomWave(197, 149),
        a = sin(i * 4 + t * 2);
      box(
        x,
        y,
        randomWave(14, 3) * a,
        1,
        a > 0.7 ? b.sun + "b0" : b.peaks[3] + "4f",
      );
    }
    for (let i = 0; i < 23; i++) {
      const x = SUN + randomWave(52, -52),
        y = randomWave(194, 150);
      if (sin(t * 3 + i * 8) > 0.86) sparkle(x, y, b.sun, i % 3 ? 1 : 2);
    }
    for (let i = 0; i < 6; i++) {
      let x = round(286 - ((t * 4 + i * 10) % 160) + 100),
        y = round(61 - 10 * sin(t * 0.4 + i * 0.06) - i * 1.7 + (i % 3) * 3);
      let v = round(sin(t * 4 + i) * 1.5);
      line(x, y, x - 3, y - 1 + v, "#442343");
      line(x, y, x + 2, y - 2 + v, "#442343");
    }
    for (let [x, y, s] of [
      [462, 96, 1],
      [492, 134, 0.8],
      [82, 103, 0.8],
    ]) {
      const xx = x + sin(t * 0.9 + x) * 1.4;
      line(x, 22, xx, y - 10 * s, "#27172d");
      lantern(p, xx, y, s);
    }
    for (let i = 0; i < lights; i++) {
      const x =
        [
          78, 404, 195, 350, 137, 261, 385, 175, 108, 311, 433, 252, 159, 309,
          62, 222,
        ][i % 16] +
        sin(t * 0.46 + i) * 7;
      const y = 174 + sin(t * 1.9 + i) * 1.7 + ((i * 7) % 16);
      glow(x, y, 16, "#ffb038", 0.7);
      box(x - 5, y + 3, 11, 2, "#5b3038");
      box(x - 3, y - 3, 7, 6, "#ff9646");
      box(x - 2, y - 3, 4, 5, "#fff5b4");
      for (let j = 0; j < 4; j++)
        box(x - 3 + sin(t * 2 + j) * 2, y + 6 + j * 2, 5, 1, "#ffb747ad");
    }
  }
  function leaves(p, t) {
    const { box } = p,
      rand = random(24);
    for (let i = 0; i < 35; i++) {
      const y = (rand(240) + t * rand(20, 7)) % 245;
      const x = (rand(512) + t * rand(21, 9) + sin(i + t * 2) * 9) % 512;
      const s = sin(i + t * 4);
      if (i % 3 === 0) {
        box(x, y, 1, 1, "#ffe17b");
        continue;
      }
      box(x, y, 3, 1, i % 2 ? "#e6402b" : "#ff9644");
      box(x + s * 2, y + 1, 2, 1, i % 2 ? "#ff7b32" : "#ec462e");
      if (i % 5 === 0) box(x + 1, y - 1, 2, 1, "#ffca4c");
    }
  }
  function vista(p) {
    horizon(p, 5);
    sea(p, 5);
  }
  return { draw, leaves, lantern, vista };
})();
