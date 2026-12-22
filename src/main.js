"use strict";
(() => {
  const canvas = document.getElementById("bay");
  const status = document.getElementById("status");
  const p = Maai.pixel.pens(canvas.getContext("2d", { alpha: false }));
  const sounds = Maai.instrument();
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  const app = new Maai.game.Game(storage, sounds.play);
  app.pointer = !!window.matchMedia?.("(pointer: coarse)").matches;
  const stage = canvas.parentElement;
  const notes = document.getElementById("notes");
  // A shared lab link also works in a tab already showing the other lab.
  // Never discard an open note, a rehearsal or a game in progress.
  function openLabLink(event) {
    const hash = event ? new URL(event.newURL).hash : window.location?.hash;
    const link = hash?.match(
      /^#(ai-hanmi|ikkyo)(?:\/F(\d{3})(?:\/([a-z]+))?)?$/,
    );
    if (!link) return;
    const [, id, mark, angle] = link;
    const frame = Number(mark ?? 0);
    const view = angle
      ? Maai.study.aiViews.findIndex(([name]) => name.toLowerCase() === angle)
      : 0;
    if (frame > Maai.ikkyo.last || view < 0 || (angle && id !== "ai-hanmi"))
      return;
    if (app.screen === "lab") {
      if (notes?.open || app.study.help || app.study.trial) {
        setLabAddress(new URL(event.oldURL).hash);
        return;
      }
      if (app.study.id !== id) app.activate("back");
    }
    if (app.screen === "home") app.activate(id);
    if (app.screen === "lab") {
      if (app.study.ai) app.study.preset(view);
      app.study.seek(frame);
    }
  }
  // Share the paused frame and preset, never the contents of a private annotation.
  // Leave the address alone during playback, scrubbing and rehearsal.
  let lastLabHash;
  function syncLabLink() {
    if (!window.history) return;
    const s = app.study;
    let hash = "";
    if (s) {
      if (s.trial || s.running || inspection?.time) return;
      hash = "#" + s.id;
      if (s.ai && (s.frame || s.view > 0)) {
        hash += "/F" + Maai.study.pad(s.frame);
        if (s.view > 0) hash += "/" + s.viewName.toLowerCase();
      }
    }
    // A paint can land between a same-document navigation and hashchange.
    // Only write on a change of the viewer, not every animation frame.
    if (lastLabHash === hash) return;
    lastLabHash = hash;
    setLabAddress(hash);
  }
  function setLabAddress(hash) {
    if (window.location.hash === hash) return;
    try {
      const url = new URL(window.location.href);
      url.hash = hash;
      window.history.replaceState(window.history.state, "", url);
    } catch {} // Local files may lack History API access.
  }
  openLabLink();
  window.addEventListener("hashchange", openLabLink);
  app.fullscreen = !!(document.fullscreenEnabled && stage.requestFullscreen);
  const map = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    Space: "action",
  };
  let regions = [],
    then,
    announce = "",
    lastScreen;
  function redraw() {
    regions = Maai.paint.draw(p, app);
    const level = app.level;
    let label =
      app.screen === "play"
        ? level.error
          ? Maai.paint.failure(level, app.pointer).join(". ")
          : Maai.paint.prompt(level, app.holding, app.pointer)
        : app.items[app.selected]?.[1];
    if (app.screen === "lab")
      label = app.study.help
        ? Maai.lab.faq.map((row) => row.join(" ")).join(" ")
        : app.study.label;
    if (app.screen === "book")
      label = Maai.game.pages[app.page].body.join(" ") + " " + label;
    if (
      app.screen === "play" &&
      level.trail &&
      level.phase === "lit" &&
      level.previous
    )
      label += " " + level.comparison();
    if (app.screen === "duet")
      label =
        "Dos aguas. Pisa pronto el aro para que tu pareja frene o espera fuera hasta que acelere. Prueba los dos ritmos. " +
        label;
    if (app.screen === "wave")
      label =
        "La ola. " +
        Maai.paint.waveInstructions(app.pointer).join(" ") +
        " " +
        label;
    if (app.screen === "review")
      label =
        "Repetición. " + Maai.replay.read(app.review.current, app.pointer)[0];
    if (app.screen === "curves")
      label =
        app.review.title +
        ". " +
        app.review.note +
        ". Tras el giro, las dos luces avanzan a la misma velocidad. Rosa, vuelta anterior. Dorado, vuelta actual. Usa las flechas para cambiar de recorrido y C para ver la primera llegada.";
    if (label !== announce) {
      status.textContent = label;
      announce = label;
    }
    if (app.screen === "lab" || lastScreen === "lab") syncLabLink();
    if (lastScreen !== app.screen) {
      canvas.style.cursor = "default";
      lastScreen = app.screen;
    }
  }
  function frame(now) {
    const dt = then === undefined ? 0 : Math.min(0.1, (now - then) / 1000);
    then = now;
    app.tick(dt);
    if (!document.hidden) sounds.music(app.data, app.screen === "play");
    redraw();
    requestAnimationFrame(frame);
  }
  function full() {
    if (!app.fullscreen) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stage.requestFullscreen().catch(() => {});
  }
  function activate(id) {
    sounds.start(app.data.sound || id === "sound");
    if (id === "notes" && app.screen === "lab") {
      app.pause();
      Maai.notes.open(notes, app.study, storage, redraw);
    } else if (id === "full") full();
    else app.activate(id);
    redraw();
  }
  const labKeys = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    Space: "action",
    Enter: "toggle",
    NumpadEnter: "toggle",
    KeyP: "toggle",
    Escape: "back",
    KeyH: "help",
    KeyG: "guide",
    KeyZ: "zoom",
    KeyV: "view",
    KeyL: "side",
    KeyR: "speed",
    KeyB: "mode",
    KeyN: "notes",
    KeyE: "trial",
    Home: "first",
    End: "last",
    Digit1: "one",
    Numpad1: "one",
    KeyA: "west",
    KeyD: "east",
    KeyW: "north",
    KeyS: "south",
  };
  window.addEventListener("keydown", (event) => {
    if (notes?.open) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const code = event.code;
    if (app.screen === "lab" && code !== "KeyM" && code !== "KeyF") {
      const id = event.key === "?" ? "help" : labKeys[code];
      if (!id) return;
      event.preventDefault();
      const s = app.study;
      const orbit = ["west", "east", "north", "south"].includes(id);
      if (
        event.repeat &&
        !orbit &&
        (s.trial || !["left", "right"].includes(id))
      )
        return;
      if (orbit && !s.help) {
        s.orbit(
          s.yaw + (id === "east" ? 5 : id === "west" ? -5 : 0),
          s.pitch + (id === "north" ? 5 : id === "south" ? -5 : 0),
        );
        redraw();
      } else if (id !== "notes" || (!s.help && !s.trial)) activate(id);
      return;
    }
    if (map[code] || ["Enter", "NumpadEnter", "KeyZ"].includes(code))
      app.pointer = false;
    if (code === "KeyC" && app.reviewing) {
      event.preventDefault();
      if (!event.repeat) activate("focus");
      return;
    }
    if (code === "KeyZ" && app.screen === "play" && app.level.trail) {
      event.preventDefault();
      if (!event.repeat) activate("undo");
      return;
    }
    if (
      !map[code] &&
      ![
        "KeyM",
        "KeyP",
        "Enter",
        "NumpadEnter",
        "Escape",
        "KeyF",
        "KeyR",
      ].includes(code)
    )
      return;
    event.preventDefault();
    if (event.repeat) return;
    sounds.start(app.data.sound || code === "KeyM");
    if (code === "KeyM") return activate("sound");
    if (code === "KeyF") return full();
    if (code === "Escape") return activate("back");
    if (code === "KeyR") return activate("watch");
    if (app.reviewing) {
      if (map[code] === "left" || map[code] === "right")
        return activate(map[code]);
      if (["Space", "Enter", "NumpadEnter", "KeyP"].includes(code))
        return activate("toggle");
      return;
    }
    if (code === "KeyP" && ["play", "paused"].includes(app.screen))
      return activate(app.screen === "play" ? "pause" : "resume");
    if (app.screen === "play") {
      if (map[code]) app.down(code, map[code]);
      return;
    }
    const side = map[code];
    if (app.screen === "book" && (side === "left" || side === "right"))
      return activate(side === "left" ? "prev" : "next");
    if (["ArrowUp", "KeyW", "ArrowLeft", "KeyA"].includes(code)) app.choose(-1);
    else if (["ArrowDown", "KeyS", "ArrowRight", "KeyD"].includes(code))
      app.choose(1);
    else if (["Enter", "NumpadEnter", "Space"].includes(code))
      activate(app.items[app.selected]?.[0]);
    redraw();
  });
  window.addEventListener("keyup", (event) => app.up(event.code));
  function position(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * 512) / rect.width,
      y = ((event.clientY - rect.top) * 288) / rect.height;
    return [x, y];
  }
  function region(event) {
    const [x, y] = position(event);
    return regions.find(
      (b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h,
    )?.id;
  }
  let inspection = null;
  function inspect(event) {
    const s = app.study;
    if (!s || s.help || s !== inspection.study) return;
    const [x, y] = position(event);
    if (inspection.time) {
      if (!s.trial) s.seek(Maai.lab.frameAt(x));
    } else {
      const dx = x - inspection.x,
        dy = y - inspection.y;
      if (Math.hypot(dx, dy) > 2 || inspection.moved) {
        inspection.moved = true;
        s.orbit(inspection.yaw + dx * 0.84, inspection.pitch - dy * 0.54);
      }
    }
    redraw();
  }
  let scrubbing = null,
    guiding = null;
  function direct(event) {
    if (app.screen !== "play" || !app.level.trail) return;
    app.level.aim(...Maai.pond.world(...position(event)));
  }
  function scrub(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * 512) / rect.width;
    app.review.seek((x - 172) / 309);
  }
  canvas.addEventListener("pointermove", (event) => {
    if (inspection?.id === event.pointerId) return inspect(event);
    if (guiding === event.pointerId) return direct(event);
    if (scrubbing === event.pointerId && app.reviewing) return scrub(event);
    if (event.pointerType === "touch") return;
    const id = region(event);
    canvas.style.cursor =
      id === "orbit"
        ? "grab"
        : id === "time"
          ? "ew-resize"
          : id === "floor"
            ? "crosshair"
            : id
              ? "pointer"
              : "default";
    app.hover = id;
    const index = app.items.findIndex((r) => r[0] === id);
    if (index >= 0 && app.selected !== index) {
      app.selected = index;
      app.sound("move");
    }
  });
  canvas.addEventListener("pointerleave", () => {
    app.hover = "";
  });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  // Opening the modal on pointerdown can send the same tap's synthesized
  // click to a saved note underneath the finger. Wait for the complete tap.
  let noteTap = false;
  canvas.addEventListener("click", (event) => {
    if (noteTap && region(event) === "notes") activate("notes");
    noteTap = false;
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    noteTap = region(event) === "notes";
    if (noteTap) {
      app.pause();
      return;
    }
    event.preventDefault();
    canvas.focus({ preventScroll: true });
    const id = region(event);
    if (!id) return;
    app.pointer = true;
    if (id === "orbit" || id === "time") {
      if (inspection) return;
      canvas.setPointerCapture(event.pointerId);
      const [x, y] = position(event);
      const { yaw, pitch } = app.study;
      inspection = {
        id: event.pointerId,
        study: app.study,
        time: id === "time",
        x,
        y,
        yaw,
        pitch,
        moved: false,
      };
      return inspect(event);
    }
    if (id === "floor") {
      canvas.setPointerCapture(event.pointerId);
      sounds.start(app.data.sound);
      guiding = event.pointerId;
      return direct(event);
    }
    if (id === "seek") {
      canvas.setPointerCapture(event.pointerId);
      scrubbing = event.pointerId;
      return scrub(event);
    }
    if (
      app.screen === "play" &&
      ["left", "right", "action", "roll-left", "roll-right"].includes(id)
    ) {
      canvas.setPointerCapture(event.pointerId);
      sounds.start(app.data.sound);
      app.down("p" + event.pointerId, id);
    } else {
      const index = app.items.findIndex((r) => r[0] === id);
      if (index >= 0) app.selected = index;
      activate(id);
    }
  });
  canvas.addEventListener("pointerup", (event) => {
    if (inspection?.id === event.pointerId) {
      if (Number.isFinite(event.clientX)) inspect(event);
      const tap =
        !inspection.moved && !inspection.time && app.study === inspection.study;
      inspection = null;
      if (tap && !app.study.help && !app.study.trial) activate("toggle");
    }
    if (guiding === event.pointerId) guiding = null;
    if (scrubbing === event.pointerId) scrubbing = null;
    app.up("p" + event.pointerId);
  });
  function cancel(event) {
    if (inspection?.id === event.pointerId) inspection = null;
    if (guiding === event.pointerId) {
      guiding = null;
      app.pause();
    }
    if (scrubbing === event.pointerId) scrubbing = null;
    if (app.controls.has("p" + event.pointerId)) app.pause();
  }
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("lostpointercapture", cancel);
  function blur() {
    inspection = null;
    guiding = scrubbing = null;
    app.pause();
    then = undefined;
    redraw();
  }
  window.addEventListener("blur", blur);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) blur();
  });
  redraw();
  requestAnimationFrame(frame);
})();
