"use strict";
Maai.lab = (() => {
  const { text, icon, brush, diamond, gold, ivory, soft, ink, width } = Maai.ui;
  const { guides, zooms, speeds, modes, pad, glyph } = Maai.study;
  const { last, fps, pose, contacts, entry } = Maai.ikkyo;
  const { clamp, lerp } = Maai.rig;
  const { camera, active, scene } = Maai.tatami;
  const mint = "#8df5cb",
    coral = "#ff8b57";
  const xAt = (f) => 15 + (482 * f) / last;
  const frameAt = (x) => ((x - 15) * last) / 482;
  const faq = [
    ["Espacio", "Reproducir o pausar. Toca también el tatami."],
    ["←  →", "Un fotograma. Arrastra el rombo para buscar."],
    ["↑  ↓", "Cambiar de fase o pulsar su nombre."],
    ["V · WASD", "Vista fija o libre. Arrastra la escena para girar."],
    ["L · Z", "Cambiar muñeca de tori o acercar manos y pies."],
    ["G", "Ver apoyos, contactos y el rastro del brazo de uke."],
    ["R · B", "Velocidad y modo de reproducción o repetición."],
    ["N · E", "Anotar el fotograma o ensayar la secuencia."],
    ["M · F", "Sonido y pantalla completa si está disponible."],
    ["Esc", "Salir del ensayo o volver a la portada."],
  ];

  function marker(p, point, c, r = 5) {
    const [x, y] = point;
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16;
      const xx = x + r * Math.cos(a),
        yy = y + r * Math.sin(a);
      p.box(xx - 1, yy - 1, 3, 3, ink);
    }
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16;
      p.box(x + r * Math.cos(a), y + r * Math.sin(a), 1, 1, c);
    }
  }
  function overlay(p, frame, guide, cam) {
    const { project } = cam;
    const { box, line } = p;
    const arm = active(frame);
    const wrist = frame.t.arms[frame.toriSide].wrist;
    function tag(x, y, label, c) {
      const w = width(label) + 10;
      box(x - w / 2, y - 6, w, 14, "#120e24eb");
      text(p, label, x, y - 2, c, "center");
    }
    if (guide === 1) {
      for (const a of [frame.t, frame.u]) {
        const c = a === frame.t ? gold : mint;
        for (const [i, l] of a.legs.entries()) {
          const joint = l.tilt < 15 ? lerp(l.ankle, l.toe, 0.5) : l.toe;
          if (l.lift < 0.01) {
            const pt = project([joint[0], 0, joint[2]]);
            marker(p, pt, c, 7);
            box(pt[0] - 4, pt[1] - 4, 9, 10, ink);
            text(p, i ? "D" : "I", pt[0], pt[1] - 3, c, "center");
          }
          if (l.knee[1] <= 11) marker(p, project(l.knee), c, 4);
        }
        for (const b of a.arms) {
          if (b.palm[1] < 7) marker(p, project(b.palm), c, 4);
          if (b.flat && b.elbow[1] <= 9) marker(p, project(b.elbow), c, 4);
        }
      }
      tag(157, 43, "Tori · Uke", ivory);
      diamond(p, 122, 43, gold, 3);
      diamond(p, 192, 43, mint, 3);
    } else if (guide === 2) {
      const touch = contacts(frame);
      const controls = [
        [
          wrist,
          touch.toriWrist,
          "Muñeca de tori",
          gold,
          touch.ukeElbow ? 1 : -1,
        ],
        [arm.wrist, touch.ukeWrist, "Muñeca de uke", gold, 1],
        [arm.elbow, touch.ukeElbow, "Codo de uke", mint, -1],
      ];
      let visible = false;
      for (const [pt, held, caption, c, side] of controls) {
        if (!held) continue;
        const a = project(pt);
        if (a[0] < 103 || a[0] > 510 || a[1] < 29 || a[1] > 222) continue;
        visible = true;
        const x = clamp(a[0] + side * 58, 152, 463);
        const y = clamp(a[1] + side * 31, 44, 210);
        line(a[0], a[1], x, y, ink, 2);
        line(a[0], a[1], x, y, c);
        marker(p, a, c, 6);
        tag(x, y, caption, c);
      }
      if (!visible)
        tag(
          164,
          44,
          controls.some((row) => row[1]) ? "Fuera de plano" : "Sin contacto",
          ivory,
        );
    } else if (guide === 3) {
      const from = Math.max(0, frame.frame - 45);
      let prev;
      for (let f = from; f <= frame.frame; f++) {
        const a = active(pose(f, frame.mirror, frame.ai));
        const pts = [project(a.wrist), project(a.elbow)];
        for (const [i, b] of pts.entries()) {
          const c = i ? mint : gold;
          if (prev) {
            const a = prev[i];
            line(...a.slice(0, 2), ...b.slice(0, 2), ink, 2);
            line(...a.slice(0, 2), ...b.slice(0, 2), c);
          }
          if (f % 6 === 0) diamond(p, b[0], b[1], c, 2);
          if (f === frame.frame) marker(p, b, c);
        }
        prev = pts;
      }
      tag(137, 44, "Muñeca", gold);
      tag(137, 60, "Codo", mint);
    }
  }

  // While paused, hovering controls need not rasterize the scene again.
  let buffer, previous;
  function paintScene(p, s) {
    const angles = s.angles;
    const key = [s.ai, s.frame, s.mirror, ...angles, s.guide, s.zoom].join("/");
    if (!buffer) buffer = Maai.pixel.surface();
    if (key !== previous) {
      const pen = Maai.pixel.pens(buffer.getContext("2d"));
      const frame = pose(s.frame, s.mirror, s.ai);
      const cam = camera(frame, ...angles, s.zoom);
      scene(pen, frame, cam);
      overlay(pen, frame, s.guide, cam);
      previous = key;
    }
    p.ctx.drawImage(buffer, 0, 0);
  }
  function draw(p, app) {
    const { box, line, grad, poly } = p,
      s = app.study;
    const { trial, phases } = s;
    const hit = [];
    const area = (id, x, y, w, h) => hit.push({ id, x, y, w, h });
    function btn(id, x, y, w, label, kind = "", pressed = false, h = 25) {
      const hover = app.hover === id;
      if (kind === "primary") brush(p, x + 2, y, w - 4, h);
      else {
        const fill = hover ? "#753232" : pressed ? "#4d3040" : "#302236";
        box(x + 1, y, w - 2, h, fill);
        box(x, y + 2, w, h - 4, fill);
        box(x + 2, y + h - 1, w - 4, 1, pressed || hover ? coral : "#825054");
        if (pressed) box(x + 1, y, w - 2, 1, gold);
      }
      const c = kind === "primary" || hover ? ivory : pressed ? gold : soft;
      const cx = x + w / 2,
        cy = y + h / 2;
      if (kind === "back") icon(p, "back", cx, cy, gold);
      else if (kind === "prev" || kind === "next") {
        const d = kind === "prev" ? -1 : 1;
        poly(gold, cx + d * 3, cy, cx - d * 3, cy - 5, cx - d * 3, cy + 6);
        box(cx + d * 5, cy - 5, 1, 11, gold);
      } else if (kind === "play") {
        icon(p, s.running ? "pause" : "play", x + 13, cy, gold);
        text(p, label, cx + 6, cy - 3, c, "center", 1, 1);
      } else
        text(p, label, cx, cy - 3, c, "center", 1, kind === "primary" ? 1 : 0);
      area(id, x, y, w, h);
    }
    paintScene(p, s);
    grad(0, 0, 512, 30, ["#1e162b", "#160f21"]);
    box(0, 28, 512, 1, "#965054");
    btn("back", 4, 2, 27, "", "back");
    text(p, "IKKYO OMOTE", 39, 5, ivory, "left", 2, 1);
    text(p, "Katatedori · " + s.hanmi, 39, 17, gold);
    btn(
      "side",
      182,
      2,
      74,
      s.mirror ? "Tori · Izq." : "Tori · Der.",
      "",
      s.mirror,
    );
    btn("view", 260, 2, 69, s.viewName, "", s.view !== 0);
    btn("zoom", 333, 2, 66, zooms[s.zoom], "", s.zoom !== 0);
    btn("guide", 403, 2, 71, guides[s.guide], "", s.guide !== 0);
    btn("help", 478, 2, 29, "?", "", true);
    grad(
      0,
      29,
      116,
      194,
      ["#140e24ff", "#1c1128fc", "#211228fa", "#22132bed", "#24162c00"],
      true,
    );
    box(0, 29, 97, 194, "#1b1128c2");
    text(p, trial ? "ENSAYO" : "EXPERIMENTAL", 12, 38, gold, "left", 1, 1);
    box(10, 51, 78, 1, "#74404b");
    const spacing = s.ai ? 17 : 21;
    const height = spacing - 2,
      mid = Math.floor(height / 2);
    line(12, 65, 12, 211, "#865555");
    for (let i = 0; i < phases.length; i++) {
      const y = 55 + i * spacing;
      const current = s.index === i,
        id = "phase" + i;
      if (current) brush(p, 6, y, 86, height);
      else if (!trial && app.hover === id) box(3, y, 92, height, "#542139");
      diamond(
        p,
        13,
        y + mid,
        current ? ivory : i < s.index ? gold : "#95555a",
        current ? 4 : 2,
      );
      text(
        p,
        phases[i].name,
        23,
        y + mid - 3,
        current ? ivory : soft,
        "left",
        1,
        Number(current),
      );
      if (!trial) area(id, 0, y, 99, spacing);
    }
    box(0, 223, 512, 65, "#170f24");
    box(0, 223, 512, 1, "#af5a48");
    if (trial) {
      text(p, trial.title.toUpperCase(), 11, 232, gold, "left", 1, 1);
      text(p, trial.hint, 122, 232, ivory);
      text(p, trial.pass + 1 + " / 3", 498, 232, mint, "right");
      box(11, 247, 490, 1, "#7f4745");
      box(11, 247, (490 * s.frame) / last, 1, gold);
      if (trial.pending && (trial.pass !== 2 || s.running)) {
        if (trial.pass === 2) {
          if (s.frame >= entry.start && s.frame < entry.end) {
            const frame = pose(s.frame, s.mirror, s.ai);
            const cam = camera(frame, ...s.angles, s.zoom);
            const a = cam.project(frame.t.arms[frame.toriSide].wrist);
            if (a[0] > 115 && a[0] < 498 && a[1] > 44 && a[1] < 208)
              marker(p, a, mint, 12);
          }
          btn("one", 9, 255, 124, "1 · Ikkyo", "primary");
          btn("toggle", 140, 255, 89, s.running ? "Pausa" : "Seguir");
        } else {
          ["up", "right", "down", "action"].forEach((id, i) =>
            btn(
              id,
              9 + 69 * i,
              255,
              65,
              glyph[id],
              trial.pass === 0 && id === trial.expected ? "primary" : "",
            ),
          );
        }
      } else {
        const moving = trial.state === "moving";
        const label = moving
          ? s.running
            ? "Pausa"
            : "Seguir"
          : trial.state === "ready"
            ? "Comenzar"
            : trial.state === "done" && trial.pass < 2
              ? "Siguiente"
              : "Reintentar";
        btn("toggle", 9, 255, 124, label, "primary");
        if (trial.pass === 0) text(p, "↑  →  ↓  Espacio", 153, 265, gold);
        if (trial.pass === 2)
          text(
            p,
            trial.index === 0
              ? "1 al contacto"
              : trial.state === "done"
                ? "Entrada en F" + pad(trial.trigger)
                : s.running
                  ? "Técnica en curso"
                  : "En pausa",
            153,
            265,
            gold,
          );
      }
      btn("restart", 291, 255, 72, "Reiniciar");
      btn(
        "speed",
        368,
        255,
        52,
        String(speeds[s.speed]).replace(".", ",") + "×",
      );
      btn("trial", 425, 255, 79, "Al visor", "", true);
    } else {
      text(p, s.current.note, 13, 230, ivory);
      text(p, "F" + pad(s.frame) + " / " + last, 407, 230, gold, "right", 1, 1);
      text(
        p,
        (s.frame / fps).toFixed(2).replace(".", ",") + " s",
        498,
        230,
        soft,
        "right",
      );
      const x = xAt(s.frame);
      box(15, 246, 482, 3, "#693d4b");
      if (s.mode === 2)
        box(
          xAt(s.current.start),
          244,
          xAt(phases[s.index + 1]?.start ?? last) - xAt(s.current.start),
          7,
          "#da4424",
        );
      box(15, 246, x - 15, 3, "#ec7344");
      for (const { start } of phases) box(xAt(start), 244, 1, 7, gold);
      diamond(p, x, 247, ink, 8);
      diamond(p, x, 247, ivory, 6);
      diamond(p, x, 247, coral, 3);
      area("time", 2, 238, 508, 17);
      btn("left", 5, 257, 31, "", "prev");
      btn(
        "toggle",
        40,
        257,
        94,
        s.running ? "Pausa" : s.frame === last ? "Repetir" : "Reproducir",
        "play",
        true,
      );
      btn("right", 138, 257, 31, "", "next");
      btn(
        "speed",
        174,
        257,
        49,
        String(speeds[s.speed]).replace(".", ",") + "×",
        "",
        !!s.speed,
      );
      btn("mode", 227, 257, 91, modes[s.mode], "", !!s.mode);
      btn("notes", 322, 257, 83, "Anotar");
      btn("trial", 412, 257, 92, "Ensayar", "primary");
    }
    area("orbit", 101, 29, 411, 194);
    if (s.help) {
      hit.length = 0;
      box(0, 0, 512, 288, "#100c20be");
      box(44, 11, 424, 266, "#1c152bf9");
      for (const y of [11, 276]) box(44, y, 424, 1, gold);
      text(p, "REVISIÓN DE IKKYO", 61, 25, ivory, "left", 2, 1);
      text(
        p,
        "Borrador para el instructor · Tori de blanco, uke de azul.",
        61,
        42,
        gold,
      );
      faq.forEach(([key, label], i) => {
        text(p, key, 62, 63 + i * 16, mint);
        text(p, label, 143, 63 + i * 16, ivory);
      });
      text(
        p,
        "El ensayo no desbloquea la técnica en la campaña.",
        61,
        229,
        gold,
      );
      text(
        p,
        "La animación no sustituye la práctica supervisada.",
        61,
        248,
        soft,
      );
      btn("help", 385, 238, 68, "Cerrar", "primary");
    }
    return hit;
  }
  return { draw, frameAt, faq };
})();
