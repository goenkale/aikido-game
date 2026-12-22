"use strict";
Maai.tatami = (() => {
  const { add, dot, cross, lerp, clamp, direction, rad } = Maai.rig;
  const { surface, pens, random } = Maai.pixel;
  const { pose, last } = Maai.ikkyo;
  const { min, max, round, sin, cos, PI } = Math;
  const cx = 307,
    cy = 125;
  const active = (frame) => frame.u.arms[frame.ukeSide];

  // Project world space onto two perpendicular screen axes. Fit the
  // silhouettes over a short interval, independent of playback direction.
  const samples = [];
  function camera(frame, yaw, pitch, zoom) {
    const { mirror } = frame;
    const theta = mirror ? 180 - yaw : yaw;
    const r = direction(-theta),
      d = direction(90 - theta, pitch),
      v = cross(d, r);
    let midX = 0,
      midY = 0,
      scale = 0;
    if (zoom) {
      const arm = active(frame);
      const target =
        zoom === 1
          ? lerp(arm.wrist, arm.elbow, 0.5)
          : lerp(frame.t.hip, frame.u.hip, 0.5);
      if (zoom === 2) target[1] = 22;
      // Keep the open hand and face visible during the atemi.
      const focus =
        !frame.ai && zoom === 1
          ? Maai.rig.ramp(frame.frame, 43, 56) *
            (1 - Maai.rig.ramp(frame.frame, 61, 75))
          : 0;
      target[1] += focus * 23;
      midX = dot(target, r);
      midY = dot(target, v);
      scale = zoom === 1 ? 2.45 - focus * 0.48 : 1.55;
    } else {
      const poses = (samples[Number(frame.ai)] ??= Array.from(
        { length: Math.floor(last / 6) + 1 },
        (_, i) => pose(6 * i, false, frame.ai),
      ));
      const i = frame.frame / 6;
      // Mirroring the skeleton and moving the camera to the opposite
      // side reflects the framing horizontally, never vertically.
      const right = direction(-yaw),
        vertical = cross(direction(90 - yaw, pitch), right);
      let total = 0;
      for (let j = Math.floor(i) - 2; j <= Math.floor(i) + 3; j++) {
        const key = poses[clamp(j, 0, poses.length - 1)];
        let x0 = Infinity,
          x1 = -Infinity,
          y0 = Infinity,
          y1 = -Infinity;
        function include(p, radius) {
          const x = dot(p, right),
            y = dot(p, vertical);
          x0 = min(x0, x - radius);
          x1 = max(x1, x + radius);
          y0 = min(y0, y - radius);
          y1 = max(y1, y + radius);
        }
        for (const actor of [key.t, key.u]) {
          include(actor.head, 18);
          include(actor.hip, 21);
          for (const l of actor.legs) {
            include(l.knee, 16);
            include(l.ankle, 9);
            include(l.toe, 7);
          }
          for (const a of actor.arms) {
            include(a.shoulder, 11);
            include(a.elbow, 10);
            include(a.palm, 10);
          }
        }
        const weight = 1 + cos(((j - i) * PI) / 3);
        midX += (weight * (x0 + x1)) / 2;
        midY += (weight * (y0 + y1)) / 2;
        scale += weight * min(1.48, 352 / (x1 - x0), 170 / (y1 - y0));
        total += weight;
      }
      midX *= (mirror ? -1 : 1) / total;
      midY /= total;
      scale /= total;
    }
    const project = (p) => [
      cx + scale * (dot(p, r) - midX),
      cy - scale * (dot(p, v) - midY),
      scale * dot(p, d),
    ];
    return { project, scale, r, v, d, pitch };
  }
  let wall, straw;
  function scenery(p, cam) {
    if (!wall) {
      wall = surface();
      Maai.pavilion.draw(pens(wall.getContext("2d")), 0, 0);
      straw = surface();
      const b = pens(straw.getContext("2d")),
        rand = random(833);
      b.grad(0, 0, 512, 288, ["#907066", "#dbab72", "#f5c780", "#bb7958"]);
      for (let y = 0; y < 288; y++) {
        for (let x = 0; x < 512; x += 3) {
          b.box(x, y, 1, 1, (x + y) % 2 ? "#fbe89c4a" : "#59334939");
          if (rand() < 0.12) b.box(x + 1, y, 2, 1, "#64403a1c");
        }
      }
      b.poly("#fff9b22e", 110, 0, 436, 0, 240, 288, 38, 288);
      b.poly("#6639553e", 366, 0, 436, 0, 308, 288, 282, 288);
      b.poly("#67385542", 467, 0, 510, 0, 467, 288, 395, 288);
      b.grad(
        95,
        0,
        417,
        288,
        ["#36182c78", "#36182c00", "#36182c00", "#36182c38"],
        true,
      );
    }
    const { box, grad, poly, ctx, line } = p;
    const { project, scale, pitch } = cam;
    const wallY = round(
      min(205, project([0, 0, 0])[1] - 220 * sin(pitch * rad) * scale),
    );
    box(0, 0, 512, 288, "#261630");
    ctx.drawImage(wall, 0, wallY - 188);
    grad(0, 15, 512, 190, ["#321d3991", "#36133361", "#30193840"]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, wallY, 512, 288 - wallY);
    ctx.clip();
    ctx.drawImage(straw, 0, 0);
    // Tatami seams and a few scattered blossoms are fixed to the floor.
    // In a close-up a seam may span over 2,500 pixels. Avoid sending
    // thousands of hidden pixels to Canvas on every frame of the orbit.
    const bottom = max(0, wallY);
    function stripe(a, b, axis) {
      const first = project(a),
        last = project(b);
      let from = 0,
        to = 1;
      for (let i = 0; i < 2; i++) {
        const lo = (i ? bottom : 0) - 6,
          hi = (i ? 288 : 512) + 6;
        const x = first[i],
          dx = last[i] - x;
        if (Math.abs(dx) < 1e-6) {
          if (x < lo || x > hi) return;
        } else {
          const l = (lo - x) / dx,
            h = (hi - x) / dx;
          from = max(from, min(l, h));
          to = min(to, max(l, h));
          if (from >= to) return;
        }
      }
      if (to < 1 || from > 0) [a, b] = [lerp(a, b, from), lerp(a, b, to)];
      const xy = (p, w) => project(add(p, axis, w)).slice(0, 2);
      poly(
        "#533a3f",
        ...xy(a, -1.7),
        ...xy(b, -1.7),
        ...xy(b, 1.7),
        ...xy(a, 1.7),
      );
      line(...xy(a, 0), ...xy(b, 0), "#79614a");
      line(...xy(a, 1.7), ...xy(b, 1.7), "#fcdb8d9f");
    }
    for (let i = -5; i <= 5; i++) {
      const n = 96 * i + 48;
      stripe([-530, 0, n], [530, 0, n], [0, 0, 1]);
      for (let j = -2; j <= 2; j++) {
        const x = 192 * j + (i % 2 ? 109 : 13);
        stripe([x, 0, n], [x, 0, n + 96], [1, 0, 0]);
      }
    }
    const rand = random(5267);
    for (let i = 0; i < 180; i++) {
      const point = [rand(270, -270), 0, rand(260, -260)];
      if (Math.hypot(point[0] - 25, point[2] + 38) < 141) continue;
      const [x, y] = project(point);
      box(x - 1, y + 1, 4, 1, "#682b4a63");
      box(x, y, 3, 1, i % 3 ? "#d97971" : "#ffc6aa");
      box(x + 2, y - 1, 2, 1, "#fff1c0");
    }
    ctx.restore();
    grad(0, 195, 512, 31, ["#31193500", "#2512297a"]);
  }
  function shade(p, cam, a) {
    const { project, scale, pitch } = cam;
    const ratio = sin(pitch * rad);
    function shadow(pt, radius, fill) {
      const [x, y] = project([pt[0], 0, pt[2]]);
      p.oval(x, y, radius * scale, max(1, radius * scale * ratio), fill);
    }
    shadow(a.hip, 37, "#49203638");
    for (const l of a.legs) {
      shadow(
        lerp(l.ankle, l.toe, 0.4),
        16,
        l.lift > 22 ? "#47223b25" : "#47223b52",
      );
      if (l.lift < 3) shadow(l.toe, 8, "#3e213c81");
      if (l.knee[1] < 16) shadow(l.knee, 15, "#4c203b73");
    }
    if (a.hip[1] < 45 || a.arms.some((arm) => arm.flat)) {
      for (const pt of [
        a.chest,
        a.head,
        ...a.arms.flatMap((b) => [b.elbow, b.palm]),
      ]) {
        if (pt[1] < 32) shadow(pt, 15, "#49203658");
      }
    }
  }
  function scene(p, frame, cam) {
    scenery(p, cam);
    shade(p, cam, frame.t);
    shade(p, cam, frame.u);
    const pen = Maai.relief.begin((pt) =>
      cam.project(pt[1] < 0 ? [pt[0], 0, pt[2]] : pt),
    );
    Maai.kimono.draw(pen, frame.t, false, frame);
    Maai.kimono.draw(pen, frame.u, true, frame);
    pen.finish(p);
  }
  return { scene, camera, active };
})();
