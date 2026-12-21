"use strict";
Maai.ui = (() => {
  const { pens, surface, random } = Maai.pixel;
  const ivory = "#ffefc8",
    gold = "#ffd082",
    red = "#f34c32",
    ink = "#121023",
    soft = "#dbc3ae";
  // Five columns per capital, seven rows. Lowercase uses a five-pixel x-height.
  const alphabet = {
    A: "0e11111f111111",
    B: "1e11111e11111e",
    C: "0f10101010100f",
    D: "1e11111111111e",
    E: "1f10101e10101f",
    F: "1f10101e101010",
    G: "0f10101311110f",
    H: "1111111f111111",
    I: "07020202020207",
    J: "0701010101110e",
    K: "11121418141211",
    L: "1010101010101f",
    M: "111b1515111111",
    N: "11191915131311",
    O: "0e11111111110e",
    P: "1e11111e101010",
    Q: "0e11111115120d",
    R: "1e11111e141211",
    S: "0f10100e01011e",
    T: "1f040404040404",
    U: "1111111111110e",
    V: "11111111110a04",
    W: "1111111515150a",
    X: "11110a040a1111",
    Y: "11110a04040404",
    Z: "1f01020408101f",
    a: "00000e010f110f",
    b: "1010161911111e",
    c: "00000708080807",
    d: "01010d1311110f",
    e: "00000e111f100e",
    f: "0304040e040404",
    g: "00000f11110f010e",
    h: "10101e11111111",
    i: "01000101010101",
    j: "0100030101010106",
    k: "0808090a0c0a09",
    l: "02020202020201",
    m: "00001a15151515",
    n: "00001e11111111",
    o: "00000e1111110e",
    p: "00001e11111e1010",
    q: "00000f11110f0101",
    r: "00000b0c080808",
    s: "0000070806010e",
    t: "04040e04040403",
    u: "0000111111110f",
    v: "00001111110a04",
    w: "0000111115150a",
    x: "0000110a040a11",
    y: "00001111110f010e",
    z: "00000f0102040f",
    0: "0e11131519110e",
    1: "02060202020207",
    2: "0e11010204081f",
    3: "1e01010e01011e",
    4: "02060a121f0202",
    5: "1f10101e01011e",
    6: "0e10101e11110e",
    7: "1f010204080808",
    8: "0e11110e11110e",
    9: "0e11110f01010e",
    ".": "00000000000303",
    ",": "0000000000030102",
    "·": "00000003030000",
    "/": "01010204081010",
    "?": "0e110102040004",
    "¿": "0400040810110e",
    "!": "01010101010001",
    "¡": "01000101010101",
    "+": "0004041f040400",
    "%": "19190204081313",
    "-": "00000007000000",
    "(": "01020404040201",
    ")": "04020101010204",
    " ": "00",
    "…": "00000000000015",
    "—": "0000001f000000",
    "↑": "040e1515040404",
    "↓": "04040415150e04",
    "←": "0004081f080400",
    "→": "0004021f020400",
    "×": "0000110a040a11",
  };
  const glyphs = {};
  for (let [char, hex] of Object.entries(alphabet)) {
    const rows = hex.match(/../g).map((s) => parseInt(s, 16));
    let w = char === " " ? 3 : Math.ceil(Math.log2(1 + Math.max(...rows)));
    glyphs[char] = { w, rows, y: 0 };
  }
  for (let [base, accent] of Object.entries({
    a: "á",
    e: "é",
    i: "í",
    o: "ó",
    u: "ú",
    n: "ñ",
    A: "Á",
    E: "É",
    I: "Í",
    O: "Ó",
    U: "Ú",
    N: "Ñ",
  })) {
    const { w, rows } = glyphs[base],
      pair = base.toUpperCase() === "N" ? [10, 20] : [2, 4];
    glyphs[accent] = {
      w: Math.max(w, 3),
      y: base === base.toUpperCase() ? -3 : -1,
      rows: [
        ...pair,
        0,
        ...(base === base.toUpperCase()
          ? rows
          : base === "i"
            ? [2, 2, 2, 2, 2]
            : rows.slice(2)),
      ],
    };
  }
  function width(s, spacing = 1, bold = 0) {
    return (
      Array.from(String(s)).reduce(
        (w, char) => w + (glyphs[char] || glyphs["?"]).w + spacing + bold,
        0,
      ) - spacing
    );
  }
  const words = new Map();
  function text(
    p,
    s,
    x,
    y,
    color = ivory,
    align = "left",
    spacing = 1,
    bold = 0,
    scale = 1,
  ) {
    const key = [s, color, spacing, bold].join("|");
    if (!words.has(key)) {
      if (words.size > 360) words.clear();
      let buf = surface(Math.max(width(s, spacing, bold), 1), 12),
        pen = pens(buf.getContext("2d")),
        xx = 0;
      for (let char of String(s)) {
        const g = glyphs[char] || glyphs["?"];
        g.rows.forEach((v, j) => {
          for (let i = 0; i < g.w; i++)
            if (v & (1 << (g.w - 1 - i)))
              pen.box(xx + i, 3 + g.y + j, 1 + bold, 1, color);
        });
        xx += g.w + spacing + bold;
      }
      words.set(key, buf);
    }
    const img = words.get(key),
      w = img.width * scale;
    p.ctx.drawImage(
      img,
      Math.round(x - (align === "center" ? w / 2 : align === "right" ? w : 0)),
      Math.round(y - 3 * scale),
      w,
      12 * scale,
    );
  }
  function diamond(p, x, y, c = gold, r = 3) {
    p.poly(c, x - r, y, x, y - r, x + r, y, x, y + r + 1);
  }
  function icon(p, id, x, y, c = gold) {
    const { box, line, poly, oval } = p;
    if (id === "lotus") {
      for (let d of [-1, 1]) {
        poly(c, x, y + 4, x + 6 * d, y + 3, x + 9 * d, y - 3, x + 4 * d, y - 1);
        line(x + d, y + 5, x + 6 * d, y + 5, c);
      }
      poly(c, x, y + 4, x - 3, y, x, y - 6, x + 3, y);
    }
    if (id === "play") {
      poly(c, x - 3, y - 5, x + 4, y, x - 3, y + 5);
    }
    if (id === "pause") {
      box(x - 4, y - 5, 3, 11, c);
      box(x + 2, y - 5, 3, 11, c);
    }
    if (id === "left" || id === "right") {
      const d = id === "left" ? -1 : 1;
      line(x - d * 3, y - 5, x + d * 2, y, c, 2);
      line(x + d * 2, y, x - d * 3, y + 5, c, 2);
    }
    if (id === "back") {
      line(x - 5, y, x + 6, y, c, 2);
      line(x - 5, y, x - 1, y - 4, c, 2);
      line(x - 5, y, x - 1, y + 4, c, 2);
    }
    if (id === "gate") {
      box(x - 7, y - 5, 15, 2, c);
      box(x - 8, y - 6, 2, 2, c);
      box(x + 7, y - 6, 2, 2, c);
      box(x - 6, y - 1, 13, 1, c);
      box(x - 5, y - 3, 2, 9, c);
      box(x + 4, y - 3, 2, 9, c);
      box(x, y - 3, 1, 2, c);
    }
    if (id === "wave") {
      line(x - 7, y + 3, x - 3, y + 1, c, 2);
      line(x - 3, y + 1, x, y - 4, c, 2);
      line(x, y - 4, x + 4, y - 5, c, 2);
      line(x + 4, y - 5, x + 6, y - 2, c, 2);
      line(x + 5, y - 2, x + 3, y - 2, c, 2);
      line(x, y + 3, x + 2, y + 1, c);
      line(x + 2, y + 1, x + 5, y + 3, c);
      box(x - 6, y + 5, 13, 1, c);
    }
    if (id === "book") {
      for (let d of [1, -1]) {
        line(x, y - 4, x + d * 6, y - 5, c);
        line(x, y + 5, x + d * 6, y + 4, c);
        box(x + d * 6, y - 5, 1, 9, c);
        box(x + d * 4, y - 2, d * -2, 1, c);
        box(x + d * 4, y, d * -2, 1, c);
      }
      box(x, y - 4, 1, 10, c);
    }
    if (id === "gear") {
      for (let i = 0; i < 8; i++) {
        let a = (Math.PI * i) / 4;
        box(x + Math.cos(a) * 5 - 1, y + Math.sin(a) * 5 - 1, 3, 3, c);
      }
      oval(x, y, 5, 5, c);
      oval(x, y, 3, 3, ink);
    }
    if (id === "sound" || id === "mute") {
      box(x - 6, y - 2, 4, 5, c);
      poly(c, x - 3, y - 2, x, y - 5, x, y + 6, x - 3, y + 2);
      if (id === "mute") {
        line(x + 3, y - 2, x + 7, y + 2, c);
        line(x + 3, y + 2, x + 7, y - 2, c);
      } else {
        box(x + 3, y - 2, 1, 5, c);
        box(x + 6, y - 2, 1, 5, c);
        line(x + 4, y - 4, x + 6, y - 2, c);
        line(x + 4, y + 4, x + 6, y + 2, c);
      }
    }
    if (id === "full")
      for (let d of [-1, 1])
        for (let f of [-1, 1]) {
          box(x + d * 6, y + f * 5, -d * 4, -f * 2, c);
          box(x + d * 6, y + f * 5, -2 * d, -f * 4, c);
        }
    if (id === "lock") {
      box(x - 4, y - 1, 9, 7, c);
      box(x - 3, y - 5, 7, 5, c);
      box(x - 2, y - 4, 5, 3, ink);
      box(x, y + 1, 1, 3, ink);
    }
    if (id === "crane") {
      poly(
        c,
        x - 9,
        y - 4,
        x - 2,
        y,
        x + 2,
        y - 6,
        x + 1,
        y,
        x + 7,
        y - 1,
        x + 9,
        y - 5,
        x + 10,
        y - 2,
        x + 8,
        y - 3,
        x + 5,
        y + 2,
        x - 1,
        y + 3,
        x - 6,
        y + 1,
      );
      line(x, y + 2, x - 4, y + 5, c);
    }
  }

  let logo;
  function title(p, x, y) {
    if (!logo) {
      logo = surface(218, 74);
      const a = pens(logo.getContext("2d"));
      const { ctx, poly, box, line } = a,
        rand = random(1700);
      function letters(c, ox, oy) {
        ctx.save();
        ctx.translate(ox, oy);
        poly(
          c,
          0,
          3,
          17,
          3,
          32,
          36,
          47,
          3,
          61,
          3,
          60,
          5,
          55,
          7,
          56,
          48,
          62,
          51,
          62,
          53,
          39,
          53,
          39,
          51,
          45,
          48,
          45,
          16,
          28,
          54,
          26,
          54,
          10,
          16,
          10,
          47,
          17,
          51,
          17,
          53,
          -1,
          53,
          -1,
          51,
          5,
          48,
          6,
          8,
          0,
          5,
        );
        for (let start of [62, 109]) {
          ctx.save();
          ctx.translate(start, 0);
          poly(
            c,
            -2,
            53,
            -2,
            51,
            3,
            48,
            23,
            2,
            26,
            1,
            44,
            47,
            50,
            51,
            50,
            53,
            26,
            53,
            26,
            51,
            33,
            48,
            28,
            35,
            13,
            35,
            8,
            48,
            15,
            51,
            15,
            53,
          );
          poly(c, 13, 35, 21, 14, 30, 35);
          ctx.restore();
        }
        poly(
          c,
          158,
          3,
          182,
          3,
          182,
          5,
          175,
          8,
          175,
          48,
          182,
          51,
          182,
          53,
          158,
          53,
          158,
          51,
          165,
          48,
          165,
          8,
          158,
          5,
        );
        ctx.restore();
      }
      // Cut the counterforms before adding the stamp.
      function holes(dx, dy) {
        ctx.globalCompositeOperation = "destination-out";
        for (let x of [62, 109])
          poly(
            ink,
            x + dx + 14,
            dy + 32,
            x + dx + 21,
            dy + 15,
            x + dx + 27,
            dy + 32,
          );
        ctx.globalCompositeOperation = "source-over";
      }
      letters("#712c32", 5, 4);
      holes(5, 4);
      letters("#dc8f59", 5, 2);
      holes(5, 2);
      letters("#fff2cd", 5, 0);
      holes(5, 0);
      ctx.globalCompositeOperation = "source-atop";
      for (let i = 0; i < 190; i++)
        box(
          rand(186),
          rand(55),
          rand(3, 1),
          1,
          i % 3 ? "#e7b77d52" : "#fff9e4",
        );
      ctx.globalCompositeOperation = "source-over";
      // Carved 合気道 seal.
      box(195, 5, 20, 47, "#ae3027");
      box(196, 6, 18, 45, "#e64229");
      box(197, 7, 16, 43, "#a92828");
      box(198, 8, 14, 41, "#cd3629");
      const c = "#ffe7ac";
      let sx = 205;
      line(sx, 10, sx - 6, 14, c);
      line(sx, 10, sx + 5, 14, c);
      box(sx - 3, 14, 7, 1, c);
      box(sx - 4, 16, 9, 5, c);
      box(sx - 3, 17, 7, 3, "#c5302a");
      line(sx - 3, 22, sx - 6, 26, c);
      box(sx - 4, 23, 10, 1, c);
      box(sx - 3, 25, 8, 1, c);
      box(sx - 5, 27, 10, 1, c);
      line(sx + 4, 27, sx + 5, 33, c);
      box(sx + 6, 32, 1, 2, c);
      line(sx - 4, 29, sx + 2, 33, c);
      line(sx + 2, 29, sx - 4, 34, c);
      line(sx - 6, 36, sx - 4, 38, c);
      line(sx, 35, sx + 1, 36, c);
      line(sx + 4, 35, sx + 3, 36, c);
      box(sx - 2, 37, 8, 1, c);
      box(sx + 1, 38, 1, 2, c);
      for (let k = 39; k < 45; k += 2) box(sx - 1, k, 6, 1, c);
      box(sx - 1, 39, 1, 6, c);
      box(sx + 4, 39, 1, 6, c);
      box(sx - 1, 44, 6, 1, c);
      box(sx - 6, 40, 3, 1, c);
      box(sx - 4, 40, 1, 5, c);
      line(sx - 6, 46, sx - 4, 44, c);
      line(sx - 4, 44, sx - 1, 46, c);
      box(sx - 1, 46, 7, 1, c);
      const sw = width("ENTRE MAREAS", 3);
      text(a, "ENTRE MAREAS", 109, 65, gold, "center", 3);
      for (let d of [-1, 1]) {
        let end = 109 + d * (sw * 0.5 + 11);
        diamond(a, end, 68, gold, 2);
        box(end + 6 * d, 68, 37 * d, 1, "#e7a25b");
      }
    }
    p.ctx.drawImage(logo, x, y);
  }
  function brush(p, x, y, w, h, active = true) {
    const { box, poly } = p;
    let c = active ? "#ce3525" : "#22182d",
      hi = active ? "#ff8141" : "#865555";
    poly(
      c,
      x - 3,
      y + 3,
      x + w - 5,
      y,
      x + w + 2,
      y + 2,
      x + w - 2,
      y + 6,
      x + w,
      y + h - 3,
      x + w - 5,
      y + h,
      x,
      y + h - 1,
      x + 1,
      y + h - 6,
    );
    box(x + 1, y + 3, w - 4, h - 6, active ? "#de4429" : "#2c2034");
    box(x + 3, y + 1, w - 5, 1, hi);
    box(x - 4, y + h - 2, w - 5, 1, active ? "#f05e29" : "#71414c");
    box(x - 1, y + h, w * 0.34, 1, c);
    box(x + w - 4, y + 1, 9, 1, c);
    box(x - 5, y + 5, 2, 3, c);
  }
  return {
    ivory,
    gold,
    red,
    ink,
    soft,
    text,
    width,
    diamond,
    icon,
    title,
    brush,
  };
})();
