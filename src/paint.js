"use strict";
Maai.paint = (() => {
  const {
    ivory,
    gold,
    ink,
    soft,
    red,
    text,
    width,
    diamond,
    icon,
    title,
    brush,
  } = Maai.ui;
  const { chapters, clamp, messages } = Maai.tide;
  const { pages } = Maai.game;
  const { sin, cos, PI, round, max, abs } = Math;
  const mint = "#98f3cb";
  function precedingLights(n) {
    return chapters.slice(0, n).reduce((sum, c) => sum + c.steps.length, 0);
  }
  function farewell(p, app) {
    const { ctx, grad, glow, poly, line, sparkle } = p;
    const { wind, data, finale: t, level: g } = app;
    Maai.bay.draw(p, g.light, wind, 15);
    // The pair separate and bow as the paper cranes rise.
    const spread = Maai.tide.ease(clamp(t / 1.1, 0, 1));
    const bow = sin(PI * clamp((t - 1.1) / 2.3, 0, 1));
    const pose = Object.create(g);
    pose.player = g.player + (202 - g.player) * spread;
    pose.uke = g.uke + (310 - g.uke) * spread;
    pose.age = bow * 0.5;
    pose.resting = spread;
    const cranes = 2 + data.cranes.reduce((sum, n) => sum + n, 0);
    for (let i = 0; i < cranes; i++) {
      const u = clamp((t - 0.18 * i - 0.7) / 5, 0, 1);
      if (u <= 0 || u >= 1) continue;
      const left = i % 2 === 0;
      const x =
        (left ? 72 : 420) + (left ? 240 : -70) * u + sin(i * 7.04 + u * 5) * 32;
      const y = 172 - (110 + (i % 5) * 11) * u + cos(i * 13.85 + u * 6) * 12;
      ctx.save();
      ctx.globalAlpha = Math.min(1, u * 7, (1 - u) * 7);
      glow(x, y, 16, "#ffe282", 0.66);
      ctx.translate(round(x), round(y));
      ctx.scale(left ? 1 : -1, 1);
      const flap = round(sin((data.calm ? 0.4 : 4.7) * t + i) * 5);
      poly("#ceb5aa", -3, 1, -7, -4 + flap, 1, 1, 4, 0, 0, 3);
      poly(ivory, -8, -2, -2, 0, 6, -1, 2, 2, -1, 3);
      poly("#fff9d6", -1, 1, -3, -5 + flap, 4, 1);
      line(4, 0, 7, -4, ivory);
      line(7, -4, 9, -3, gold);
      sparkle(-10, -2, gold, 1);
      ctx.restore();
    }
    Maai.actors.draw(p, pose, wind);
    Maai.bay.leaves(p, wind);
    grad(0, 236, 512, 52, ["#12112300", "#121123ef", "#0e0e21"]);
    ctx.globalAlpha = clamp(t - 0.35, 0, 1);
    text(p, "Gracias por practicar conmigo.", 256, 253, ivory, "center", 1, 1);
    text(p, "Ver resultado  →", 491, 272, gold, "right");
    ctx.globalAlpha = 1;
  }
  function failure(g, pointer) {
    if (g.trail) return Maai.trail.errors[g.error];
    if (g.wave) return Maai.wave.explain(g.error, pointer);
    return (g.isUke ? Maai.echo.errors : messages)[g.error];
  }
  const waveInstructions = (pointer) =>
    pointer
      ? [
          "Sigue la luz a cada lado.",
          "Si sigue alta, mantén Paso.",
          "Si baja, mantén Ukemi.",
          "Suelta al volver a pisar.",
        ]
      : [
          "Sigue la luz con la flecha.",
          "Si baja, mantén también",
          "Espacio hasta volver a pisar.",
          "En pantalla, mantén Ukemi.",
        ];
  function wavePrompt(g, held, pointer) {
    const arrow = g.flow > 0 ? "→" : "←";
    if (g.phase === "listen") return "Observa la luz entre las manos.";
    if (g.phase === "lead") {
      if (g.pending > 0) return "Añade la flecha que sigue la luz.";
      if (!g.ready || !g.hints) return "Sigue el movimiento de las manos.";
      if (pointer)
        return (
          (g.lower
            ? "La luz baja. Mantén Ukemi  "
            : "Luz alta. Mantén Paso  ") + arrow
        );
      if (!g.lower) return "Luz alta. Solo un paso  " + arrow;
      return "La luz baja. Mantén  " + arrow + " + Espacio";
    }
    if (g.phase === "roll") {
      if (!held)
        return pointer
          ? "Mantén Seguir  " + arrow
          : "Mantén Espacio para seguir.";
      if (g.hints && g.aligned)
        return pointer ? "¡Apoyo! Suelta el botón." : "¡Apoyo! Suelta Espacio.";
      return "Mantén hasta recuperar el apoyo.";
    }
    if (g.phase === "rise") return "Vuelve a mirar a tu pareja.";
    if (g.phase === "lit") {
      const name = !g.lower
        ? "Paso corto"
        : g.along > 0
          ? "Mae ukemi"
          : "Ushiro ukemi";
      return name + (g.perfect ? "  ·  Grulla de luz" : "  ·  Farol encendido");
    }
    return "";
  }
  function invitation(g) {
    if (g.required === "brake") return "Pisa el aro pronto para que frene.";
    if (g.required === "surge") return "Espera fuera hasta que acelere.";
    return "Elige cuándo avanzar al aro.";
  }
  function prompt(g, held, pointer) {
    if (g.trail) return Maai.garden.prompt(g);
    if (g.wave) return wavePrompt(g, held, pointer);
    if (g.isUke) {
      const arrow = (direction) => (direction < 0 ? "←" : "→");
      if (g.phase === "invite")
        return "Eres uke. Acércate con la flecha " + arrow(g.dir);
      if (g.phase === "follow") {
        if (!g.stable) {
          const d = Math.sign(g.offset) * g.dir;
          return (
            (g.offset > 0 ? "Recupera el contacto" : "Deja más espacio") +
            (g.guide ? "  " + arrow(d) : ".")
          );
        }
        if (g.age < 0.61 && g.done === 0)
          return "¡Contacto! Ahora sigue a tu pareja.";
        return "Mantén la luz entre las manos.";
      }
    }
    const on = g.brighter;
    if (g.phase === "turn") {
      if (!held)
        return pointer
          ? "Mantén pulsado Seguir."
          : "Vuelve a mantener Espacio para seguir.";
      if (g.aligned && on) return "¡Suelta!  Ya miráis al mismo lado.";
      return on ? "Mantén y acompaña el giro." : "Suelta al completar el giro.";
    }
    if (g.phase === "approach") {
      if (g.duet && !g.response && !(g.arrived && !g.placed))
        return g.arrived && g.placed
          ? "Ya estás en el aro. Observa su paso."
          : invitation(g);
      if (g.response === "surge" && !g.placed)
        return g.player > g.pool
          ? "←  Tu pareja acelera. Ve al aro."
          : "Tu pareja acelera. Ve al aro.  →";
      if (!g.placed)
        return g.player > g.pool
          ? "←  Camina hasta el aro de luz."
          : "Camina hasta el aro de luz.  →";
      if (on && g.ready)
        return pointer
          ? "Mantén pulsado Entrar."
          : "Mantén Espacio para entrar.";
      if (g.response === "brake" && !g.speed)
        return "Has llegado pronto. Tu pareja frena.";
      if (g.response === "surge") return "Tu pareja acelera. Elige la entrada.";
      if (g.assisted && g.done === 0 && g.index === 0)
        return "Vas de blanco. Espera a que se acerque.";
      if (!g.speed) return "Ha frenado. Observa sus pies.";
      if (g.index === 0 && g.done === 2)
        return "Ahora sin pausa. Entra cuando se acerque.";
      return on ? "Deja que se acerque." : "Elige el momento de entrar.";
    }
    if (g.phase === "lit" && g.duet)
      return (
        (g.response === "brake" ? "Pausa" : "Impulso") +
        (g.perfect ? "  ·  Grulla de luz" : "  ·  Farol encendido")
      );
    if (g.phase === "lit")
      return g.perfect ? "¡Una grulla de luz!" : "Farol encendido";
    if (g.phase === "return") {
      if (g.required === "brake")
        return "Cambio de lado. Busca ahora la pausa.";
      if (g.required === "surge")
        return "Cambio de lado. Busca ahora el impulso.";
      return "Cambio de lado";
    }
    return "";
  }
  function draw(p, app) {
    if (app.screen === "lab") return Maai.lab.draw(p, app);
    const { box, poly, grad, line, glow, ctx, oval, sparkle } = p;
    const {
      screen,
      level: g,
      data,
      clock: t,
      wind,
      items,
      selected,
      hover,
    } = app;
    const buttons = [];
    const hit = (id, x, y, w, h) => buttons.push({ id, x, y, w, h });
    function tile(id, img, x, y, selected = false, r = 12) {
      const active = selected || id === hover;
      box(
        x - r + 1,
        y - r,
        r * 2 - 2,
        r * 2 + 1,
        active ? "#ad3629" : "#140f24d9",
      );
      box(x - r, y - r + 2, r * 2, r * 2 - 3, active ? "#be3626" : "#19142af0");
      box(x - r + 2, y + r - 1, r * 2 - 4, 1, active ? gold : "#a6735a");
      icon(p, img, x, y, active ? ivory : gold);
      hit(id, x - r, y - r, 2 * r, 2 * r + 1);
    }
    function music(x, y) {
      tile("sound", data.sound ? "sound" : "mute", x, y);
    }
    function keys(x, y, key, label) {
      let w = width(key) + 10;
      box(x, y, w, 14, "#110f20d9");
      for (let i of [0, 13]) box(x + 1, y + i, w - 2, 1, "#ae8269");
      for (let i of [0, w - 1]) box(x + i, y + 1, 1, 12, "#ae8269");
      text(p, key, x + w / 2, y + 4, gold, "center");
      text(p, label, x + w + 6, y + 4, soft);
    }
    function row(index, x, y, w, h = 24) {
      let [id, label, mark, locked] = items[index],
        active = index === selected;
      if (!locked) hit(id, x - 2, y, w + 4, h);
      if (active) brush(p, x, y, w, h);
      const cy = y + h / 2;
      if (mark) icon(p, mark, x + 15, cy, locked ? "#85687a" : gold);
      else diamond(p, x + 15, cy, active ? gold : "#866064", 2);
      const color = locked ? "#a18992" : ivory;
      const caption = label.toUpperCase();
      const spacing = width(caption, 2, 1) > w - 43 ? 1 : 2;
      text(p, caption, x + 29, cy - 3, color, "left", spacing, 1);
      if (active) icon(p, "right", x + w - 13 + sin(t * 4), cy, ivory);
    }
    function panel(head, sub, top = 30, bottom = 258, w = 314) {
      const x = 256 - w / 2,
        h = bottom - top;
      box(0, 0, 512, 288, "#120d237e");
      box(x - 3, top + 2, w + 6, h, "#100c20d5");
      box(x, top, w, h, "#181327f5");
      for (let d of [0, 1]) {
        let y = d ? bottom : top;
        box(x, y, w, 1, "#a5654c");
        box(x + 9, y + 3 * (d ? -1 : 1), w - 18, 1, "#593343");
        for (let r of [x, x + w]) diamond(p, r, y, gold, 3);
      }
      text(p, head.toUpperCase(), 256, top + 19, ivory, "center", 1, 0, 2);
      if (sub) text(p, sub, 256, top + 43, gold, "center", 1);
    }
    if (screen === "wave") {
      Maai.pavilion.draw(p, wind, 0);
      const demo = app.demo;
      ctx.save();
      ctx.translate(74, 0);
      Maai.actors.draw(p, demo, wind);
      ctx.restore();
      grad(
        0,
        0,
        259,
        288,
        ["#140f25ff", "#181025fd", "#21122cf5", "#21122c00"],
        true,
      );
      grad(202, 235, 310, 53, ["#19132c00", "#130f27e6", "#141023"]);
      icon(p, "wave", 36, 32);
      text(p, "PRÁCTICA DE UKE", 53, 29, gold, "left", 2);
      text(p, "LA OLA", 27, 49, ivory, "left", 2, 1, 2);
      box(28, 74, 164, 1, "#965653");
      waveInstructions(app.pointer).forEach((line, i) =>
        text(p, line, 27, i === 3 ? 134 : 88 + 14 * i, i === 3 ? gold : ivory),
      );
      items.forEach((_, i) => row(i, 27, 159 + i * 27, 155, 25));
      const note =
        data.school === null
          ? "Completa los 6 faroles para"
          : "Escuela " +
            data.school +
            "/6    ·    Libre " +
            (data.free ?? 0) +
            "/8";
      text(p, note, 28, 250, soft);
      if (data.school === null) text(p, "abrir la ronda libre.", 28, 262, soft);
      const tag = demo.lower
        ? demo.along > 0
          ? "MAE UKEMI"
          : "USHIRO UKEMI"
        : "PASO CORTO";
      box(267, 45, 158, 29, "#18132aeb");
      text(p, "EJEMPLO", 346, 49, gold, "center", 2);
      text(p, tag, 346, 61, ivory, "center", 1, 1);
      const arrow = demo.flow === 1 ? "→" : "←";
      const cue =
        demo.phase === "roll"
          ? demo.aligned
            ? "Soltar"
            : "Mantener"
          : demo.phase === "lead" && demo.ready
            ? arrow +
              (demo.lower ? (app.pointer ? " Ukemi" : " + Espacio") : " Paso")
            : demo.phase === "lit" || demo.phase === "rise"
              ? "Recuperar la postura"
              : "Observar";
      text(p, cue, 347, 250, gold, "center", 1, 1);
      text(
        p,
        "Ejercicio de juego. Practica en el dojo.",
        347,
        269,
        soft,
        "center",
      );
      return buttons;
    }
    if (screen === "farewell") {
      farewell(p, app);
      hit("summary", 0, 0, 512, 288);
      return buttons;
    }
    if (screen === "curves") {
      const view = app.review;
      Maai.garden.compare(p, view, wind);
      box(0, 0, 512, 39, "#111328eb");
      text(p, view.title.toUpperCase(), 256, 8, ivory, "center", 2, 1);
      text(p, view.note, 256, 23, gold, "center");
      tile("back", "back", 28, 19, false, 15);
      text(p, "Volver", 50, 16, ivory);
      hit("back", 8, 0, 85, 39);
      box(370, 6, 131, 26, hover === "focus" ? "#27504c" : "#302032");
      diamond(p, 381, 18, mint, 3);
      keys(389, 11, "C", "Primera llegada");
      hit("focus", 366, 1, 145, 37);
      tile("left", "left", 81, 192, false, 16);
      tile("right", "right", 431, 192, false, 16);
      text(p, "Anterior", 81, 216, ivory, "center");
      text(p, "Siguiente", 431, 216, ivory, "center");
      hit("left", 43, 172, 76, 58);
      hit("right", 393, 172, 76, 58);
      box(0, 247, 512, 41, "#131123f7");
      tile("toggle", view.running ? "pause" : "play", 34, 267, false, 15);
      text(p, view.running ? "Pausar" : "Reproducir", 60, 264, ivory);
      hit("toggle", 10, 248, 145, 40);
      text(
        p,
        "Tras el giro  ·  Las dos luces a igual velocidad",
        172,
        253,
        ivory,
      );
      box(172, 268, 309, 3, "#896468");
      box(172, 268, 309 * view.progress, 3, gold);
      diamond(p, 172 + (309 * view.short) / view.long, 269, mint, 4);
      diamond(p, 172 + 309 * view.progress, 269, ivory, 3);
      hit("seek", 169, 252, 315, 32);
      return buttons;
    }
    if (screen === "review") {
      const replay = app.review,
        f = replay.current;
      const [tip, good] = Maai.replay.read(f, app.pointer);
      const actorTime = replay.cursor / Maai.replay.RATE;
      if (f.trail)
        Maai.garden.scene(
          p,
          f,
          actorTime,
          replay.frames.slice(0, Math.round(replay.cursor) + 1),
          true,
        );
      else
        Maai.bay.draw(
          p,
          f.light,
          actorTime,
          f.done + (g.isUke || g.duet ? 0 : precedingLights(g.index)),
        );
      box(0, 0, 512, 288, "#1915323b");
      grad(0, 0, 512, 50, ["#100d23ef", "#161221aa", "#100d2300"]);
      text(p, "REPETICIÓN", 17, 15, ivory, "left", 1, 1);
      text(p, f.trail ? "Recorrido" : "Cámara lenta", 111, 15, gold);
      const focus = replay.focus;
      const highlight =
        hover === "focus" || (!replay.running && replay.cursor === focus.index);
      box(224, 6, 148, 25, highlight ? "#27504c" : "#16142de6");
      diamond(p, 236, 18, mint, 3);
      keys(246, 11, "C", focus.label);
      hit("focus", 218, 1, 160, 37);
      text(p, "Esc  Volver", 490, 15, soft, "right");
      const w = width(tip) + 30,
        c = good ? mint : gold;
      const top = f.trail ? 32 : 47;
      box(256 - w / 2, top, w, 24, "#171225ed");
      box(256 - w / 2, top, w, 1, c);
      text(p, tip, 256, top + 9, c, "center");
      // Mark the measured range on the boards, anchored to the body at that instant.
      if (f.wave) {
        if (f.phase === "lead" && f.ready) {
          const x = f.player,
            dx = f.flow;
          line(x, 234, x + dx * 27, 234, mint, 2);
          icon(p, dx === 1 ? "right" : "left", x + dx * 27, 234, mint);
        }
      } else if (!f.trail && f.phase !== "turn") {
        const x = f.isUke ? f.target : f.pool;
        const r = f.isUke ? 13 : g.chapter.radius;
        oval(x, 224, r, 6, "#ffcf756d");
        line(x - r, 231, x + r, 231, gold, 2);
        if (!f.isUke) {
          const center = f.player + f.dir * Maai.tide.REACH;
          const margin = g.chapter.margin;
          line(center - margin, 230, center + margin, 230, mint, 2);
          for (let a of [-1, 1])
            line(center + a * margin, 226, center + a * margin, 232, mint);
          diamond(p, f.uke, 236, f.near ? mint : red, 3);
        }
        diamond(
          p,
          f.player,
          236,
          (f.isUke ? f.stable : f.placed) ? gold : red,
          3,
        );
      }
      if (!f.trail) Maai.actors.draw(p, f, actorTime);
      box(0, 247, 512, 41, "#131123f7");
      tile("back", "back", 32, 268);
      tile("left", "left", 80, 268);
      tile("toggle", replay.running ? "pause" : "play", 110, 268);
      tile("right", "right", 140, 268);
      const x = 172,
        y = 269,
        len = 309;
      text(
        p,
        f.trail
          ? f.phase === "pivot"
            ? "PIVOTE"
            : f.offset
              ? "CURVA"
              : "ENTRADA"
          : f.wave
            ? f.phase === "roll" || f.phase === "rise"
              ? "APOYO"
              : "RECEPCIÓN"
            : f.isUke
              ? "CONTACTO"
              : f.phase === "turn"
                ? "GIRO"
                : "ENTRADA",
        x,
        253,
        soft,
        "left",
        1,
      );
      for (let i = 0; i < replay.frames.length; i++) {
        const frame = replay.frames[i];
        const ok = Maai.replay.read(frame)[1];
        const a = x + (len * i) / (replay.frames.length - 1);
        box(
          a,
          y - 2,
          i === replay.frames.length - 1
            ? 1
            : Math.ceil(len / (replay.frames.length - 1)) + 1,
          ok ? 5 : 3,
          ok ? mint : "#896468",
        );
        if (i > 0 && frame.phase !== replay.frames[i - 1].phase)
          box(a, y - 6, 1, 13, ivory);
        if (i === focus.index) diamond(p, a, y - 8, mint, 3);
      }
      diamond(p, x + len * replay.progress, y, gold, 5);
      hit("seek", x - 3, 252, len + 6, 32);
      return buttons;
    }
    const inGame =
      g &&
      (["play", "paused", "result"].includes(screen) ||
        (["book", "options"].includes(screen) && app.previous === "paused"));
    if (inGame && g.trail) {
      if (screen === "play") Maai.garden.play(p, g, wind, hover, hit);
      else Maai.garden.scene(p, g, wind, g.path);
    } else
      Maai.bay.draw(
        p,
        inGame ? g.light : screen === "duet" ? Maai.tide.duet.light : 0,
        wind,
        inGame
          ? g.isUke || g.duet
            ? g.done
            : g.done + precedingLights(g.index)
          : screen === "duet"
            ? 0
            : precedingLights(data.cleared),
      );
    if (screen === "play" && !g.trail) {
      grad(0, 0, 512, 58, ["#100d23ef", "#1a13289a", "#21132800"]);
      grad(0, 236, 512, 52, ["#10102300", "#121123eb", "#100d20"]);
      if (g.isUke && g.assist && ["invite", "follow"].includes(g.phase)) {
        const x = g.target;
        const c = g.stable ? mint : gold;
        glow(x, 226, 28, "#ffc450", 0.44);
        for (let i = 0; i < 40; i++) {
          const a = (i * PI) / 20;
          box(x + cos(a) * 13, 224 + sin(a) * 6, 2, 1, c);
        }
        diamond(p, x, 236, c, 3);
      }
      if (
        !g.isUke &&
        (["approach", "miss"].includes(g.phase) || g.phase === "turn")
      ) {
        const x = g.pool,
          r = g.chapter.radius;
        const c = g.placed
          ? g.ready && g.brighter
            ? mint
            : "#fff4ad"
          : "#ffd072";
        glow(x, 220, r * 1.65, "#ffc450", 0.36);
        oval(x, 224, r + 4, 7, "#ffb94535");
        for (let i = 0; i < 60; i++) {
          let a = (PI * i) / 30;
          box(x + r * cos(a), 224 + sin(a) * 6, 3, 1, c);
        }
        for (let k = 0; k < 8; k++) {
          let v = (k / 8 + wind * 0.55) % 1;
          box(x + sin(k * 7.7) * r, 220 - v * 15, 1, 2, c);
        }
        diamond(p, x, 236, c, 3);
        if (g.phase === "approach" && !g.placed) {
          const d = g.player < x ? 1 : -1;
          const x1 = g.player + d * 27;
          for (let j = 0; j < 3; j++) {
            const a = x1 + j * d * 8 + d * sin(t * 6) * 2;
            if ((x - a) * d > r + 4)
              icon(p, d > 0 ? "right" : "left", a, 223, gold);
          }
        }
      }
      if (!g.isUke && (g.phase === "turn" || g.phase === "lit")) {
        const c = g.entry + g.dir * 16;
        const a = g.phase === "lit" ? 1 : g.turn;
        const fade = ctx.globalAlpha;
        ctx.globalAlpha = g.phase === "lit" ? max(0, 1 - g.age * 2) : 0.93;
        for (let i = 0; i < 58; i++) {
          const angle = 2 * PI * (a - 0.55 + i * 0.01);
          box(
            c + g.dir * cos(angle) * 54,
            223 + sin(angle) * 10,
            i < 22 ? 1 : 3,
            i < 39 ? 1 : 2,
            i < 28 ? "#ff8b38" : i < 44 ? gold : ivory,
          );
        }
        ctx.globalAlpha = fade;
      }
    }
    if (!inGame || !g.trail) {
      Maai.actors.draw(p, inGame ? g : null, wind);
      if (!inGame || !g.wave) Maai.bay.leaves(p, wind);
    }
    if (screen === "home") {
      grad(
        0,
        0,
        295,
        288,
        ["#100d22ec", "#150e26da", "#190e27ab", "#180e2500"],
        true,
      );
      title(p, 27, 29);
      for (let i = 0; i < items.length - 2; i++)
        row(i, 46, 106 + 21 * i, 164, 20);
      for (const [id, x, label] of [
        ["ai-hanmi", 221, "AI HANMI"],
        ["ikkyo", 360, "GYAKU HANMI"],
      ]) {
        const chosen = items[selected]?.[0] === id;
        brush(p, x, 247, 133, 33, chosen);
        text(p, "IKKYO · LAB", x + 66, 253, chosen ? ivory : gold, "center", 2);
        text(p, label, x + 66, 266, ivory, "center", 1, 1);
        hit(id, x, 247, 133, 33);
      }
      keys(35, 262, "↑ ↓", "Elegir");
      keys(114, 262, "Enter", "Confirmar");
      music(app.fullscreen ? 463 : 492, 20);
      if (app.fullscreen) tile("full", "full", 492, 20);
    } else if (screen === "play") {
      if (g.trail) icon(p, "lotus", 21, 19, gold);
      else if (g.duet) icon(p, "gate", 21, 19, gold);
      else
        text(
          p,
          g.isUke ? "UKE" : "0" + (g.index + 1),
          12,
          16,
          gold,
          "left",
          1,
          1,
        );
      diamond(p, 39, 19, gold, 2);
      text(p, g.chapter.name.toUpperCase(), 49, 16, ivory, "left", 1, 1);
      for (let i = 0; i < g.total; i++) {
        let x = 256 + (i - (g.total - 1) * 0.5) * 17;
        if (g.duet) x += i < 2 ? -6 : 6;
        if (i < g.done) Maai.bay.lantern(p, x, 19, 0.57);
        else {
          box(x - 3, 12, 7, 14, "#e1ab76");
          oval(x, 19, 5, 6, "#dfa275");
          oval(x, 19, 4, 5, "#352136");
          if (i === g.done) box(x, 18, 1, 3, gold);
        }
      }
      icon(p, "crane", 399, 19, ivory);
      text(p, "× " + g.cranes, 414, 16, ivory);
      if (g.duet && g.phase === "approach") {
        const label = g.response
          ? g.response === "brake"
            ? "Pausa"
            : "Impulso"
          : !g.required
            ? g.done === 0
              ? "Primer par"
              : "Segundo par"
            : g.required === "brake"
              ? "Falta la pausa"
              : "Falta el impulso";
        const w = width(label) + 18;
        box(256 - w / 2, 30, w, 13, "#10152be8");
        text(p, label, 256, 33, gold, "center");
      } else if (
        g.guide &&
        g.done === 0 &&
        g.retries === 0 &&
        ((g.phase === "approach" && !g.ready) || g.phase === "invite")
      ) {
        const objective = "Encended juntos " + g.total + " faroles";
        const labelWidth = width(objective) + 14;
        box(256 - labelWidth / 2, 30, labelWidth, 13, "#160f24df");
        text(p, objective, 256, 33, gold, "center");
      }
      music(462, 19);
      tile("pause", "pause", 492, 19);
      if (g.trail) {
        const info =
          g.phase === "lit" && g.previous
            ? g.comparison()
            : g.phase === "enter" && g.previous
              ? "En rosa, tu recorrido anterior"
              : g.phase === "enter" && g.done === 0
                ? "Toca el suelo o usa las flechas"
                : g.phase === "carry"
                  ? "Flor " +
                    (g.flower + 1) +
                    " / " +
                    g.route.flowers.length +
                    "   ·   Sigue la luz"
                  : g.phase === "enter"
                    ? "Uke avanza cuando tú caminas"
                    : null;
        if (info) {
          const w = width(info) + 14;
          box(256 - w / 2, 31, w, 14, "#0b172be8");
          text(p, info, 256, 35, gold, "center");
        }
        return buttons;
      }
      if (
        g.phase === "approach" ||
        g.phase === "invite" ||
        (g.wave && g.phase === "listen")
      ) {
        let x = g.player;
        poly(ink, x - 6, 130, x + 6, 130, x, 138);
        poly("#ff5133", x - 4, 131, x + 4, 131, x, 136);
        if (g.done === 0 && (g.index === 0 || g.isUke) && g.guide) {
          box(x - 12, 115, 24, 13, ink);
          text(p, "TÚ", x, 118, ivory, "center", 1, 1);
        }
        if (g.ready && g.brighter) {
          const hx = (g.player + g.uke) * 0.5;
          glow(hx, 170, 22, "#ffbe3f", 0.78);
          sparkle(hx, 170, "#fffada", 6);
        }
      }
      if (g.phase === "lit") {
        let x = g.entry + g.age * 10 * g.dir,
          y = 158 - g.age * 53;
        glow(x, y, 30, "#ffbc50", 0.65);
        if (g.perfect) icon(p, "crane", x, y, ivory);
        else Maai.bay.lantern(p, x, y, 0.75);
        for (let i = 0; i < 20; i++)
          sparkle(x + sin(i * 2.7) * g.age * 41, y + ((i * 7) % 39), gold, 1);
      }
      let message = prompt(g, app.holding, app.pointer);
      if (g.phase === "miss") {
        const [title, tip] = failure(g, app.pointer);
        const w = width(tip) + 30;
        box(256 - w / 2, 47, w, 44, "#191226f5");
        box(256 - w / 2, 47, w, 1, g.repeated ? gold : red);
        text(
          p,
          title.toUpperCase(),
          256,
          56,
          g.repeated ? gold : "#ffab72",
          "center",
          2,
          1,
        );
        text(p, tip, 256, 74, ivory, "center");
      } else if (message) {
        const w = width(message) + 34;
        box(256 - w / 2, 48, w, 24, "#171225ed");
        diamond(p, 256 - w / 2 + 8, 60, gold, 2);
        diamond(p, 256 + w / 2 - 8, 60, gold, 2);
        text(p, message, 256, 57, g.phase === "lit" ? gold : ivory, "center");
      }
      const inactive = g.phase === "lit" || g.phase === "return";
      if (inactive) ctx.globalAlpha = 0.54;
      if (g.wave && g.phase !== "miss") {
        const hold = g.phase === "roll";
        const value = hold
          ? !app.holding
            ? "SEGUIR"
            : g.aligned && g.hints
              ? "SOLTAR"
              : "MANTÉN"
          : "UKEMI";
        for (const d of [-1, 1]) {
          const id = d === -1 ? "left" : "right",
            x = d < 0 ? 24 : 373;
          const indicate = g.ready && g.hints && g.flow === d;
          const selected = (hold && g.flow === d) || (indicate && g.lower);
          brush(p, x, 250, 115, 33, selected || hover === "roll-" + id);
          icon(p, id, x + (d === -1 ? 17 : 96), 266, selected ? ivory : gold);
          text(
            p,
            hold && !selected ? "UKEMI" : value,
            x + 57 - 9 * d,
            263,
            ivory,
            "center",
            2,
            1,
          );
          hit("roll-" + id, x - 6, 246, 127, 42);
          const a = d < 0 ? 160 : 263;
          brush(
            p,
            a,
            250,
            89,
            33,
            (!hold && (app.axis === d || (indicate && !g.lower))) ||
              hover === id,
          );
          text(
            p,
            d === -1 ? "← PASO" : "PASO →",
            a + 44,
            263,
            ivory,
            "center",
            1,
            1,
          );
          hit(id, a - 5, 246, 99, 42);
        }
        ctx.globalAlpha = 1;
        return buttons;
      }
      if (g.isUke && g.phase !== "miss") {
        tile("left", "left", 79, 266, app.axis === -1, 18);
        tile("right", "right", 433, 266, app.axis === 1, 18);
        text(p, "←   PASOS CORTOS   →", 256, 263, ivory, "center", 2, 1);
        ctx.globalAlpha = 1;
        return buttons;
      }
      if (g.phase === "miss" && app.canReview) {
        brush(p, 46, 252, 131, 28, hover === "watch");
        keys(56, 259, "R", "Ver jugada");
        hit("watch", 40, 247, 144, 41);
      } else {
        tile("left", "left", 61, 266, app.axis === -1, 16);
        tile("right", "right", 101, 266, app.axis === 1, 16);
        text(p, "Caminar", 128, 263, soft);
      }
      const emphasis =
        g.phase === "miss" || g.phase === "turn" || (g.ready && g.brighter);
      const action =
        g.phase === "miss"
          ? "REINTENTAR"
          : g.phase === "turn"
            ? !app.holding
              ? "SEGUIR"
              : !g.brighter
                ? "GIRO"
                : g.aligned && g.brighter
                  ? "SOLTAR"
                  : "MANTÉN"
            : "ENTRAR";
      brush(p, 292, 252, 174, 28, emphasis || hover === "action");
      keys(302, 259, "Espacio", "");
      text(p, action, 407, 263, ivory, "center", 1, 1);
      hit("action", 284, 247, 194, 41);
      ctx.globalAlpha = 1;
    } else if (screen === "chapters") {
      panel("Capítulos", "Récord de grullas por capítulo", 22, 267);
      const count = items.length - 1;
      for (let i = 0; i < count; i++) {
        const y = count > chapters.length ? 81 + i * 33 : 86 + i * 40;
        row(i, 128, y, 191, 26);
        const c = chapters[i];
        let unlocked = i <= data.cleared;
        if (!c && data.duet === null)
          text(p, "NUEVO", 370, y + 10, mint, "center", 1);
        else if (unlocked) {
          icon(p, "crane", 350, y + 13, ivory);
          const record = c ? data.cranes[i] : data.duet;
          text(
            p,
            record + "/" + (c || Maai.tide.duet).steps.length,
            369,
            y + 10,
            gold,
          );
        }
      }
      row(count, 176, 224, 160);
    } else if (screen === "duet") {
      panel("Dos aguas", "Dos ritmos para cada par de faroles", 22, 267, 352);
      for (const [x, label, action] of [
        [179, "PAUSA", "Pisa pronto el aro"],
        [333, "IMPULSO", "Espera a que acelere"],
      ]) {
        Maai.bay.lantern(p, x, 101, 0.86);
        text(p, label, x, 124, gold, "center", 2, 1);
        text(p, action, x, 139, ivory, "center");
      }
      text(
        p,
        "Prueba ambos ritmos en el orden que elijas.",
        256,
        161,
        soft,
        "center",
      );
      row(0, 170, 190, 172);
      row(1, 170, 219, 172);
    } else if (screen === "paused") {
      panel(
        "Pausa",
        g.chapter.name + "  ·  " + g.done + " / " + g.total + " faroles",
      );
      items.forEach((_, i) => row(i, 155, 87 + i * 27, 202));
    } else if (screen === "options") {
      panel("Ajustes", "Se aplican al momento", 21, 269);
      items.slice(0, -1).forEach(([id, label, value], i) => {
        let y = 83 + 29 * i;
        if (selected === i) brush(p, 140, y, 232, 24);
        text(p, label, 153, y + 9, ivory, "left", 1, 1);
        text(p, value, 359, y + 9, gold, "right", 1, 1);
        hit(id, 140, y, 232, 24);
      });
      text(
        p,
        [
          "Música y efectos · tecla M",
          "Pistas y pausas para aprender el giro.",
          "El ritmo lento da más tiempo para actuar.",
          "Reduce el movimiento del paisaje.",
          "",
        ][selected],
        256,
        207,
        soft,
        "center",
      );
      row(4, 176, 226, 160);
    } else if (screen === "book") {
      const page = pages[app.page];
      panel(page.head, page.sub, 21, 266, 356);
      page.body.forEach((s, i) =>
        text(p, s, 256, 93 + 16 * i, ivory, "center"),
      );
      box(110, 159, 292, 1, "#8e5147");
      text(p, page.tip, 256, 173, gold, "center");
      text(
        p,
        "CUADERNO    " + (app.page + 1) + " / " + pages.length,
        256,
        204,
        soft,
        "center",
        2,
      );
      tile("prev", "left", 119, 207, selected === 0, 15);
      tile("next", "right", 393, 207, selected === 1, 15);
      row(2, 178, 225, 156);
    } else if (screen === "result") {
      const last = g.index === chapters.length - 1;
      const note = g.trail
        ? "Estanque  ·  Récord de grullas " +
          data[g.previous ? "opposite" : "trail"] +
          " / " +
          g.total
        : g.wave
          ? (g.free ? "Ronda libre" : "Escuela") +
            "  ·  Récord de grullas " +
            data[g.free ? "free" : "school"] +
            " / " +
            g.total
          : g.isUke
            ? "Uke  ·  Récord de grullas " + data.echo + " / " + g.total
            : g.duet
              ? "Pausa e impulso  ·  Récord de grullas " +
                data.duet +
                " / " +
                g.total
              : [
                  "La distancia cambia con cada paso.",
                  "Entrar también es tomar la iniciativa.",
                  "La última luz ya flota en la bahía.",
                ][g.index];
      const extra = items.length > 3;
      panel(
        last ? "Entre mareas" : g.chapter.name,
        note,
        23,
        extra ? 278 : 267,
        340,
      );
      for (let i = 0; i < g.total; i++)
        Maai.bay.lantern(
          p,
          256 + (i - (g.total - 1) / 2) * 23,
          98 + sin(wind * 2 + i) * 1.5,
          0.75,
        );
      text(
        p,
        g.cranes +
          (g.cranes === 1 ? " grulla" : " grullas") +
          "  ·  Mejor racha " +
          g.longest +
          "  ·  Fallos " +
          g.errors,
        256,
        122,
        ivory,
        "center",
      );
      items.forEach((_, i) =>
        row(i, 152, (extra ? 136 : 145) + i * (extra ? 27 : 29), 208),
      );
      text(
        p,
        app.writable
          ? "Progreso guardado en este dispositivo"
          : "Progreso disponible solo en esta sesión",
        256,
        extra ? 254 : 240,
        soft,
        "center",
      );
    }
    return buttons;
  }
  return { draw, prompt, failure, waveInstructions };
})();
