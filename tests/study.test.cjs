"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
for (const file of [
  "tide",
  "echo",
  "wave",
  "trail",
  "replay",
  "rig",
  "ikkyo",
  "study",
  "game",
])
  require("../src/" + file + ".js");
const { Study } = Maai.study;
const { fps, last, phases } = Maai.ikkyo;
const { Game } = Maai.game;

test("The viewer pauses on representative poses even when a tick crosses the stop", () => {
  for (const hz of [20, 30, 60, 120]) {
    const v = new Study();
    v.activate("mode");
    for (const f of [...phases.slice(1).map((p) => p.mark), last]) {
      v.activate("toggle");
      for (let j = 0; j < hz * 11 && v.running; j++) v.tick(1 / hz);
      assert(!v.running);
      assert.equal(v.frame, f);
    }
    v.activate("toggle");
    assert.equal(v.frame, 0);
    v.activate("right");
    assert(!v.running);
    assert.equal(v.frame, 1);
    v.activate("left");
    v.activate("left");
    assert.equal(v.frame, 0);
  }
});

test("Frame stepping, slow motion, phase loops and whole loops keep closed bounds", () => {
  for (const [speed, rate] of [1, 0.5, 0.25].entries()) {
    const s = new Study();
    s.speed = speed;
    s.activate("toggle");
    s.tick(2);
    assert.equal(s.frame, 60 * rate);
    s.activate("mode");
    s.activate("mode");
    for (const [index, p] of phases.entries()) {
      s.jump(index);
      assert.equal(s.frame, p.mark);
      const next = phases[index + 1]?.start ?? last + 1;
      s.activate("toggle");
      s.tick((next - p.mark) / (fps * rate));
      assert.equal(s.frame, p.start);
      for (let j = 0; j < 800; j++) {
        s.tick(1 / 60);
        assert.equal(s.index, index);
      }
    }
    s.activate("mode");
    s.seek(last);
    s.activate("toggle");
    assert.equal(s.frame, 0);
    s.tick((last + 1) / (fps * rate));
    assert.equal(s.frame, 0);
    s.seek(1e4);
    assert.equal(s.frame, last);
  }
});

test("Changing angle, wrist, overlay and crop never seeks; focus loss freezes the view", () => {
  const game = new Game();
  game.activate("ikkyo");
  const s = game.study;
  s.jump(3);
  for (const action of ["side", "zoom", "guide", "view"]) game.activate(action);
  s.orbit(-91, 100);
  assert.equal(s.yaw, 269);
  assert.equal(s.pitch, 90);
  assert.equal(s.frame, 75);
  const ref = s.reference;
  game.activate("action");
  game.pause();
  game.tick(2);
  assert.equal(s.reference, ref);
  game.activate("help");
  game.activate("right");
  game.activate("back");
  assert.equal(game.screen, "lab");
  assert.equal(s.reference, ref);
  game.activate("trial");
  assert.equal(s.zoom, 0);
  assert.equal(s.guide, 0);
  game.activate("side");
  game.activate("down");
  game.activate("back");
  assert.equal(s.reference, ref);
  game.activate("back");
  assert.equal(game.screen, "home");
  assert.equal(game.items[game.selected][0], "ikkyo");
});

function learn(v) {
  v.activate("trial");
  const t = v.trial;
  for (let pass = 0; pass < 2; pass++) {
    v.activate("toggle");
    assert.equal(t.pass, pass);
    for (const [frame, key] of [
      [37, "up"],
      [64, "right"],
      [108, "down"],
      [151, "action"],
    ]) {
      v.tick(20);
      assert.equal(t.state, "waiting");
      assert(!v.running);
      assert.equal(v.frame, frame);
      if (pass === 1) assert.equal(t.hint, "¿Qué movimiento sigue?");
      v.activate(key);
      assert(v.running);
    }
    v.tick(20);
    assert.equal(t.state, "done");
  }
  v.activate("toggle");
  assert.equal(t.pass, 2);
}
test("One-key timing trial requires both passes, rejects early and late inputs, and runs on either side", () => {
  for (const mirror of [true, false]) {
    for (const hz of [20, 30, 60, 120]) {
      const v = new Study();
      v.mirror = mirror;
      learn(v);
      const t = v.trial;
      v.tick(32 / fps);
      v.activate("one");
      assert.equal(t.state, "early");
      v.activate("toggle");
      v.tick(43 / fps);
      assert.equal(t.state, "late");
      for (const frame of [33, 42]) {
        v.activate("toggle");
        v.tick(frame / fps);
        v.activate("one");
        assert.equal(t.index, 1);
        assert.equal(t.trigger, frame);
        for (let i = 0; i < 11 * hz; i++) v.tick(1 / hz);
        assert.equal(t.state, "done");
        assert.equal(v.frame, last);
      }
    }
  }
});

test("The final rehearsal can be paused but only accepts 1 during live contact", () => {
  const v = new Study();
  learn(v);
  v.tick(37 / fps);
  v.activate("action");
  v.tick(10);
  v.activate("one");
  assert.equal(v.frame, 37);
  assert.equal(v.trial.index, 0);
  v.activate("action");
  v.activate("one");
  assert.equal(v.trial.index, 1);
  v.tick(20);
  assert.equal(v.trial.state, "done");
});

test("A wrong input can be retried and neither the trial nor a seek awards campaign progress", () => {
  const writes = [];
  const game = new Game({
    getItem: () => JSON.stringify({ cleared: 2, school: 4 }),
    setItem: (k, v) => writes.push([k, v]),
  });
  const save = structuredClone(game.data);
  game.activate("ikkyo");
  const v = game.study;
  game.activate("last");
  game.activate("trial");
  game.activate("one");
  assert.equal(v.trial.pass, 0);
  assert.equal(v.frame, 0);
  game.activate("action");
  game.tick(2);
  game.activate("down");
  assert.equal(v.trial.state, "mistake");
  game.activate("toggle");
  game.tick(2);
  assert.equal(v.frame, 37);
  game.activate("back");
  learn(v);
  game.tick(37 / fps);
  game.activate("one");
  game.tick(12);
  assert.equal(v.trial.state, "done");
  game.activate("back");
  game.activate("back");
  assert.equal(game.screen, "home");
  game.activate("ikkyo");
  game.activate("trial");
  assert.equal(game.study.trial.pass, 0);
  assert.deepEqual(game.data, save);
  assert.deepEqual(writes, []);
});

test("Ai hanmi has its own prompts, camera, selected menu item and rehearsal, isolated from Gyaku and the campaign", () => {
  const writes = [];
  const g = new Game({
    getItem: () => JSON.stringify({ cleared: 2, school: 4 }),
    setItem: (k, v) => writes.push([k, v]),
  });
  const save = structuredClone(g.data);
  for (const mirror of [false, true]) {
    g.activate("ai-hanmi");
    const s = g.study;
    assert.equal(s.id, "ai-hanmi");
    assert.equal(s.hanmi, "Ai hanmi");
    assert.match(s.current.note, /mismo lado/);
    assert.deepEqual([s.yaw, s.pitch], Maai.study.aiViews[0].slice(1));
    s.activate("down");
    assert.match(s.label, /Ai hanmi.*Fotograma 37\..*agarre cruzado/);
    s.activate("mode");
    s.activate("toggle");
    s.tick(2);
    assert.equal(s.frame, 58);
    assert.match(s.current.note, /elevar/);
    s.activate("view");
    s.activate("zoom");
    if (mirror) s.activate("side");
    const paused = s.reference;
    learn(s);
    s.tick(37 / fps);
    s.activate("one");
    s.tick(20);
    assert.equal(s.trial.trigger, 37);
    assert.equal(s.trial.state, "done");
    g.activate("back");
    assert.equal(s.reference, paused);
    g.activate("back");
    assert.equal(g.items[g.selected][0], "ai-hanmi");
    g.activate("ikkyo");
    g.activate("phase2");
    assert.match(g.study.label, /Gyaku hanmi.*atemi/);
    assert.equal(g.study.trial, null);
    g.activate("trial");
    assert.equal(g.study.trial.pass, 0);
    g.activate("back");
    g.activate("back");
    assert.equal(g.items[g.selected][0], "ikkyo");
  }
  assert.deepEqual(g.data, save);
  assert.deepEqual(writes, []);
});

test("The second irimi, standing control and descent are distinct review stops in Ai hanmi", () => {
  const s = new Study(false, true);
  assert.equal(new Study().phases.length, 8);
  assert.equal(s.phases.length, 10);
  s.seek(99);
  s.activate("mode");
  for (const [frame, name] of [
    [114, "Irimi II"],
    [134, "Control"],
    [151, "Descenso"],
    [173, "Osae"],
  ]) {
    s.activate("toggle");
    s.tick(2);
    assert(!s.running);
    assert.equal(s.frame, frame);
    assert.equal(s.current.name, name);
  }
  s.activate("up");
  s.activate("up");
  assert.equal(s.frame, 134);
  s.activate("mode");
  s.activate("toggle");
  for (let i = 0; i < 80; i++) {
    s.tick(1 / 24);
    assert(s.frame >= 126 && s.frame < 140);
  }
});

test("The oblique shot follows tori. Manual, lateral and reduced-motion views stay fixed", () => {
  const s = new Study(false, true);
  s.seek(75);
  assert.deepEqual(s.angles, [15, 24]);
  s.seek(114);
  assert.deepEqual(s.angles, [318, 17]);
  s.seek(134);
  assert.match(s.reference, /Control.*318°, 17°/);
  s.activate("view");
  s.activate("view");
  assert.match(s.viewName, /Lateral/);
  const lateral = s.angles;
  s.seek(173);
  assert.deepEqual(s.angles, lateral);
  s.orbit(145, 26);
  s.seek(134);
  const note = s.reference;
  s.activate("trial");
  s.seek(108);
  s.activate("trial");
  assert.equal(s.reference, note);
  // A note made with the old oblique or overhead view must reopen
  // at the identical angle after adding the side view.
  s.restoreCamera({ view: 0, yaw: 15, pitch: 24 });
  assert.deepEqual(s.angles, [15, 24]);
  s.restoreCamera({ view: 3, yaw: 28, pitch: 90 });
  assert.equal(s.viewName, "Cenital");
  assert.deepEqual(s.angles, [28, 90]);
  s.restoreCamera({ view: 0, yaw: 318, pitch: 17 });
  assert.equal(s.viewName, "Oblicua");
  const calm = new Study(false, true, true);
  for (let i = 0; i <= last; i++) {
    calm.seek(i);
    assert.deepEqual(calm.angles, [318, 17]);
  }
});

test("Both labs keep the bodies and the timed grip cue in view for every preset and side", () => {
  require("../src/pixel.js");
  require("../src/tatami.js");
  const { active, camera } = Maai.tatami;
  const { pose, entry } = Maai.ikkyo;
  for (const ai of [false, true])
    for (const mirror of [false, true]) {
      const s = new Study(false, ai);
      for (let i = 0; i <= last; i++) {
        const frame = pose(i, mirror, ai);
        assert.equal(active(frame), frame.u.arms[frame.ukeSide]);
        s.seek(i);
        for (const [index, [name]] of s.views.entries()) {
          s.preset(index);
          const { project, scale } = camera(frame, ...s.angles, 0);
          const inside = (p, r) => {
            const [x, y] = project(p);
            assert(
              Math.min(x - 102, 510 - x, y - 29, 222 - y) > r * scale,
              s.hanmi + " " + name + " at " + i,
            );
          };
          for (const actor of [frame.t, frame.u]) {
            inside(actor.head, 14);
            inside(actor.hip, 17);
            for (const arm of actor.arms) {
              inside(arm.elbow, 9);
              inside(arm.palm, 9);
            }
            for (const leg of actor.legs) {
              inside(leg.knee, 11);
              inside(leg.ankle, 6);
              inside(leg.toe, 4);
            }
          }
          if (i >= entry.start && i < entry.end) {
            const [x, y] = project(frame.t.arms[frame.toriSide].wrist);
            assert(x > 115 && x < 498 && y > 44 && y < 208);
          }
        }
      }
    }
});
