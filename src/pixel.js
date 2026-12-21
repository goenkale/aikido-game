"use strict";
globalThis.Maai ??= {};
Maai.pixel = (() => {
  const { round, abs, min, max, sqrt, floor } = Math;
  const W = 512,
    H = 288;
  function random(seed) {
    return (a = 1, b = 0) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return b + ((a - b) * seed) / 4294967296;
    };
  }
  function mix(a, b, t) {
    let hex = "#";
    for (let k = 1; k < 7; k += 2) {
      let u = parseInt(a.slice(k, k + 2), 16),
        v = parseInt(b.slice(k, k + 2), 16);
      hex += min(255, max(0, round(u + (v - u) * t)))
        .toString(16)
        .padStart(2, "0");
    }
    return hex;
  }
  function pens(ctx) {
    ctx.imageSmoothingEnabled = false;
    const box = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(round(x), round(y), round(w), round(h));
    };
    function line(x, y, x1, y1, c, weight = 1) {
      let length = Math.ceil(max(abs(x1 - x), abs(y1 - y), 1));
      for (let i = 0; i <= length; i++)
        box(
          x + ((x1 - x) * i) / length,
          y + ((y1 - y) * i) / length,
          weight,
          weight,
          c,
        );
    }
    function oval(x, y, rx, ry, c) {
      rx = abs(rx);
      ry = max(1, round(abs(ry)));
      for (let i = -ry; i <= ry; i++) {
        const w = round(rx * sqrt(1 - (i * i) / (ry * ry)));
        box(x - w, y + i, 2 * w + 1, 1, c);
      }
    }
    // Integer scanlines keep silhouettes crisp even on animated, angled limbs.
    function poly(color, ...points) {
      let lo = Infinity,
        hi = -Infinity;
      for (let i = 1; i < points.length; i += 2) {
        lo = min(lo, points[i]);
        hi = max(hi, points[i]);
      }
      for (let y = round(lo); y <= round(hi); y++) {
        let cuts = [];
        for (
          let i = 0, j = points.length - 2;
          i < points.length;
          j = i, i += 2
        ) {
          const ax = points[i],
            ay = points[i + 1],
            bx = points[j],
            by = points[j + 1];
          if ((ay <= y && by > y) || (by <= y && ay > y))
            cuts.push(round(ax + ((y - ay) * (bx - ax)) / (by - ay)));
        }
        cuts.sort((a, b) => a - b);
        for (let i = 1; i < cuts.length; i += 2)
          box(cuts[i - 1], y, cuts[i] - cuts[i - 1] + 1, 1, color);
      }
    }
    function glow(x, y, r, c, a = 1) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, c + "00");
      const old = ctx.globalAlpha;
      ctx.globalAlpha *= a;
      box(x - r, y - r, r * 2, r * 2, g);
      ctx.globalAlpha = old;
    }
    function grad(x, y, w, h, colors, horizontal = false) {
      const g = ctx.createLinearGradient(
        x,
        y,
        x + (horizontal ? w : 0),
        y + (horizontal ? 0 : h),
      );
      colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
      box(x, y, w, h, g);
    }
    function sparkle(x, y, c, size = 2) {
      box(x - size, y, size * 2 + 1, 1, c);
      box(x, y - size, 1, size * 2 + 1, c);
    }
    return { box, line, oval, poly, glow, grad, sparkle, ctx };
  }
  function surface(w = W, h = H) {
    const buffer = document.createElement("canvas");
    buffer.width = w;
    buffer.height = h;
    return buffer;
  }
  return { W, H, mix, pens, random, surface };
})();
