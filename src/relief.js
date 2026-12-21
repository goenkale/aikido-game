"use strict";
// A tiny opaque, flat-shaded renderer at the game's native resolution.
// Adjacent parts can cross in any view, including when both hands overlap.
// The depth buffer (in screen pixels) also determines where to ink a seam.
Maai.relief = (() => {
  const { W, H, surface } = Maai.pixel;
  const { add, sub, mul, unit, cross, dot, norm, lerp } = Maai.rig;
  const { floor, ceil, min, max, cos, sin, PI, abs, sqrt } = Math;
  const area = W * H;
  const depth = new Float32Array(area);
  const parts = new Uint8Array(area);
  const dark = new Uint32Array(area);
  let layer, ctx, frame, rgba;

  function palette(colors) {
    return colors.split(" ").map((hex) => {
      const n = parseInt(hex, 16);
      return new Uint32Array(Uint8Array.of(n >> 16, n >> 8, n, 255).buffer)[0];
    });
  }
  const [ink] = palette("150f22");
  function begin(project) {
    if (!layer) {
      layer = surface();
      ctx = layer.getContext("2d");
      frame = ctx.createImageData(W, H);
      rgba = new Uint32Array(frame.data.buffer);
    }
    depth.fill(-Infinity);
    parts.fill(0);
    rgba.fill(0);
    let id = 1;
    const seam = () => id++;

    function face(a, b, c, colors, shade = 0) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2];
      const ex = c[0] - a[0],
        ey = c[1] - a[1],
        ez = c[2] - a[2];
      const nz = dx * ey - dy * ex;
      if (abs(nz) < 0.001) return;
      const x0 = max(1, ceil(min(a[0], b[0], c[0]))),
        x1 = min(W - 2, floor(max(a[0], b[0], c[0])));
      const y0 = max(1, ceil(min(a[1], b[1], c[1]))),
        y1 = min(H - 2, floor(max(a[1], b[1], c[1])));
      if (x0 > x1 || y0 > y1) return;
      const nx = dy * ez - dz * ey,
        ny = dz * ex - dx * ez;
      const light =
        ((nz < 0 ? -1 : 1) * (0.46 * nx - 0.8 * ny + 0.38 * nz)) /
        sqrt(nx * nx + ny * ny + nz * nz);
      const ix =
        (light < -0.46
          ? 0
          : light < -0.1
            ? 1
            : light < 0.29
              ? 2
              : light < 0.68
                ? 3
                : 4) + shade;
      const color = colors[max(0, min(colors.length - 1, ix))];
      const sx = ey / nz,
        tx = -dy / nz;
      for (let y = y0; y <= y1; y++) {
        let s = sx * (x0 - a[0]) - (ex * (y - a[1])) / nz;
        let t = tx * (x0 - a[0]) + (dx * (y - a[1])) / nz;
        for (let x = x0, i = y * W + x; x <= x1; x++, i++, s += sx, t += tx) {
          if (s < -0.00001 || t < -0.00001 || s + t > 1.00001) continue;
          const z = a[2] + s * dz + t * ez;
          if (z > depth[i]) {
            depth[i] = z;
            parts[i] = id;
            rgba[i] = color;
            dark[i] = colors[0];
          }
        }
      }
    }
    function quad(a, b, c, d, palette, shade = 0) {
      const A = project(a),
        B = project(b),
        C = project(c),
        D = project(d);
      face(A, B, C, palette, shade);
      face(C, D, A, palette, shade);
    }

    // Each row describes the center, half width, half depth and optional
    // fluting of a cross section. The same primitive makes hems and cuffs.
    function loft(side, front, rows, colors, n = 10) {
      let prev, center;
      for (let j = 0; j < rows.length; j++) {
        const [origin, w, d, fold = 0] = rows[j];
        const ring = [];
        center = project(origin);
        for (let k = 0; k < n; k++) {
          const a = (k * PI * 2) / n;
          const r = k % 2 ? 1 - fold : 1;
          ring.push(
            project(
              add(add(origin, side, w * r * cos(a)), front, d * r * sin(a)),
            ),
          );
        }
        for (let k = 0; k < n; k++) {
          const next = (k + 1) % n;
          if (prev) {
            const shade = fold && k % 2 ? -1 : 0;
            face(prev[k], ring[k], ring[next], colors, shade);
            face(ring[next], prev[next], prev[k], colors, shade);
          }
          if (!j || j === rows.length - 1)
            face(center, ring[k], ring[next], colors);
        }
        prev = ring;
      }
    }

    function tube(a, b, w, d, colors, side = [0, 1, 0], n = 8) {
      const axis = unit(sub(b, a));
      if (abs(dot(axis, side)) > 0.97)
        side = abs(axis[0]) < 0.7 ? [1, 0, 0] : [0, 0, 1];
      const front = unit(cross(axis, side)),
        across = cross(front, axis);
      loft(
        across,
        front,
        [
          [a, w, w],
          [b, d, d],
        ],
        colors,
        n,
      );
    }
    function bulb(c, basis, w, h, d, colors, n = 10) {
      loft(
        basis.right,
        basis.forward,
        [
          [add(c, basis.up, -h), w * 0.32, d * 0.32],
          [add(c, basis.up, -0.58 * h), w * 0.85, d * 0.85],
          [c, w, d],
          [add(c, basis.up, 0.62 * h), w * 0.8, d * 0.8],
          [add(c, basis.up, h), w * 0.32, d * 0.32],
        ],
        colors,
        n,
      );
    }
    function finish(p) {
      for (let i = W + 1; i < area - W - 1; i++) {
        const part = parts[i];
        if (!part) continue;
        const z = depth[i];
        for (let j = 0; j < 4; j++) {
          const other = i + (j === 0 ? -W : j === 1 ? -1 : j === 2 ? 1 : W);
          if (!parts[other]) rgba[other] = ink;
          else if (parts[other] !== part && depth[other] - z > 1.75)
            rgba[i] = dark[other] === dark[i] ? ink : dark[i];
        }
      }
      ctx.putImageData(frame, 0, 0);
      p.ctx.drawImage(layer, 0, 0);
    }
    return { seam, quad, loft, tube, bulb, finish };
  }
  return { begin, palette };
})();
