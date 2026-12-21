const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/tide.js");
require("../src/echo.js");
require("../src/replay.js");
require("../src/game.js");
const { Game, SAVE } = Maai.game;
function memoryStore() {
  const data = new Map();
  return { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) };
}
function until(app, expr) {
  for (let f = 0; f < 450; f++) {
    if (expr()) return;
    app.tick(1 / 50);
  }
  assert.fail(JSON.stringify(app.level));
}
function visit(app) {
  const g = app.level;
  if (!g.placed) {
    app.down(1, g.pool > g.player ? "right" : "left");
    until(app, () => Math.abs(g.player - g.pool) < 3);
    app.up(1);
  }
  until(app, () => g.ready && g.gap < 94);
  app.down(2, "action");
  until(app, () => g.turn >= 0.98);
  app.up(2);
  until(app, () => g.phase === "approach" || g.finished);
}
test("Complete the campaign without jumping over any transition and reload each save", () => {
  const store = memoryStore(),
    played = [];
  let a = new Game(store, (e) => played.push(e));
  a.activate("start");
  for (let i = 0; i < 3; i++) {
    const g = a.level;
    assert.equal(g.index, i);
    for (let j = 0; j < g.total; j++) visit(a);
    if (i === 2) {
      assert.equal(a.screen, "farewell");
      assert.equal(new Game(store).data.cleared, 3);
      a.tick(7.6);
    }
    assert.equal(a.screen, "result");
    let restored = new Game(store);
    assert.equal(restored.data.cleared, i + 1);
    assert.equal(restored.data.cranes[i], g.total);
    assert.equal(restored.data.chains[i], g.total);
    restored.activate("start");
    assert.equal(restored.level.index, (i + 1) % 3);
    a.activate(a.items[0][0]);
  }
  assert.equal(a.screen, "home");
  assert.equal(played.filter((e) => e === "crane").length, 15);
  assert.equal(played.filter((e) => e === "final").length, 3);
});
test("Locked chapter cannot be selected with arrows or opened directly", () => {
  const a = new Game();
  a.activate("chapters");
  a.choose(1);
  assert.equal(a.selected, 3);
  a.choose(1);
  assert.equal(a.selected, 0);
  a.activate("chapter2");
  assert.equal(a.screen, "chapters");
  a.activate("chapter0");
  assert.equal(a.screen, "play");
});
test("Dos aguas unlocks from a previous campaign save and preserves all earlier records", () => {
  const store = memoryStore();
  const locked = new Game(store);
  locked.activate("duet");
  locked.start("duet");
  assert.equal(locked.screen, "home");
  store.setItem(
    SAVE,
    JSON.stringify({ cleared: 3, cranes: [2, 4, 3], echo: 2 }),
  );
  const a = new Game(store);
  assert.equal(a.data.duet, null);
  a.activate("chapters");
  assert.equal(a.items[a.selected][0], "duet");
  a.activate("duet");
  a.activate("pair");
  a.pause();
  a.activate("retry");
  assert.equal(a.level.duet, true);
  for (const response of ["surge", "brake", "brake", "surge"]) {
    if (response === "surge") until(a, () => !!a.level.response);
    visit(a);
    const recorded = a.recording.last.find((f) => f.response);
    assert.equal(recorded.response, response);
    assert.match(
      Maai.replay.read(recorded)[0],
      response === "surge" ? /acelera/ : /frena/,
    );
  }
  assert.equal(a.screen, "result");
  const saved = new Game(store).data;
  assert.deepEqual(saved.cranes, [2, 4, 3]);
  assert.equal(saved.cleared, 3);
  assert.equal(saved.echo, 2);
  assert.equal(saved.duet, 4);
  a.activate("retry");
  assert(!a.canReview);
  assert.equal(a.level.done, 0);
});
test("Losing focus during the pivot preserves progress and needs a fresh hold", () => {
  const a = new Game();
  a.activate("start");
  until(a, () => a.level.ready);
  a.down(1, "action");
  a.tick(0.4);
  const t = a.level.turn;
  a.pause();
  a.up(1);
  a.activate("book");
  a.activate("next");
  a.activate("back");
  assert.equal(a.screen, "paused");
  a.activate("resume");
  a.tick(1);
  assert.equal(a.level.turn, t);
  a.down(2, "action");
  a.tick(2);
  a.up(2);
  assert.equal(a.level.done, 1);
});
test("Concurrent touch and keyboard input must not release a held action", () => {
  const a = new Game();
  a.activate("start");
  until(a, () => a.level.ready);
  a.down(1, "action");
  a.down(2, "action");
  a.up(1);
  a.tick(2);
  assert.equal(a.level.phase, "turn");
  a.up(2);
  assert.equal(a.level.phase, "lit");
});
test("Options survive a reload, malformed or unavailable storage cannot break play", () => {
  const s = memoryStore();
  s.setItem(SAVE, "{");
  let a = new Game(s);
  assert.equal(a.data.cleared, 0);
  s.setItem(SAVE, JSON.stringify({ cleared: -1, cranes: [987], sound: 3 }));
  a = new Game(s);
  assert.equal(a.data.sound, true);
  assert.equal(a.data.cranes[0], 0);
  a.activate("options");
  a.activate("guide");
  a.activate("slow");
  a.activate("sound");
  a = new Game(s);
  assert(!a.data.sound && !a.data.guide && a.data.slow);
  a = new Game();
  a.activate("start");
  for (let i = 0; i < 4; i++) visit(a);
  assert(!a.writable);
  assert.equal(a.screen, "result");
});
