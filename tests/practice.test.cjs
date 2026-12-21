const test = require("node:test");
const assert = require("node:assert/strict");
for (const name of ["tide", "echo", "wave", "trail", "replay", "game"])
  require("../src/" + name + ".js");
const { Game, SAVE } = Maai.game;
const { gates } = Maai.trail;

function until(app, check) {
  for (let i = 0; i < 600; i++) {
    if (check()) return;
    app.tick(1 / 60);
  }
  assert.fail(
    [app.screen, app.level.phase, app.level.error, app.level.done].join(" "),
  );
}
function walk(g, point) {
  g.aim(point.x, point.y);
}
function round(app, lap) {
  const g = app.level;
  for (let i = 0; i < g.total; i++) {
    const side = (i + lap) % 2;
    const before = g.chain;
    if (lap) {
      // The reference is rotated into the new view, not reflected left-to-right.
      const ref = g.route.trace;
      assert(
        Math.abs(ref.entry[0][0] - g.x) < 1e-8 &&
          Math.abs(ref.entry[0][1] - g.y) < 1e-8,
      );
      walk(g, gates(g)[1 - side]);
      until(app, () => g.phase === "miss");
      assert.equal(g.error, "same");
      assert.equal(g.chain, before);
      assert.equal(g.errors, 0);
      app.activate("undo");
      assert.equal(g.length, 0);
      assert.equal(g.route.trace, ref);
      assert.equal(g.phase, "enter");
      app.activate("watch");
      app.activate("focus");
      assert.equal(app.review.current.error, "same");
      assert.equal(app.review.focus.label, "Entrada");
      app.activate("back");
    }
    walk(g, gates(g)[side]);
    until(app, () => g.phase === "carry");
    for (const [j, flower] of g.route.flowers.entries()) {
      walk(g, flower);
      until(app, () => g.flower > j);
    }
    assert.equal(g.phase, "lit");
    assert.equal(g.traces[i].side, side ? 1 : -1);
    if (lap) {
      const percent = Math.round(100 * (g.carry / g.route.trace.length - 1));
      assert.match(
        g.comparison(),
        percent === 0
          ? /misma distancia/
          : new RegExp(
              Math.abs(percent) + " % " + (percent < 0 ? "menos" : "más"),
            ),
      );
    } else assert.equal(g.comparison(), "");
    const frozen = JSON.stringify(g);
    app.activate("watch");
    app.activate("focus");
    assert.equal(app.review.current.phase, "pivot");
    app.tick(2);
    app.activate("back");
    assert.equal(JSON.stringify(g), frozen);
    until(app, () => g.phase === "enter" || g.finished);
  }
  assert.equal(app.screen, "result");
  assert.equal(g.longest, g.total);
  assert.equal(g.cranes, g.total);
  return g.traces;
}
test("Otra orilla remembers one round, distinguishes relative sides, and saves only the two records", () => {
  const store = new Map();
  const storage = {
    getItem: (k) => store.get(k),
    setItem: (k, v) => store.set(k, v),
  };
  const app = new Game(storage);
  app.activate("trail");
  const first = round(app, 0);
  assert.equal(app.data.trail, 5);
  assert.equal(app.data.opposite, null);
  const original = structuredClone(first);
  app.activate("other");
  assert(app.level.mirror);
  walk(app.level, gates(app.level)[1]);
  app.tick(0.25);
  app.pause();
  assert.equal(app.level.destination, null);
  app.activate("retry");
  assert.deepEqual(app.level.previous, original);
  const second = round(app, 1);
  assert.deepEqual(first, original);
  app.activate("other");
  assert(!app.level.mirror);
  assert.equal(app.level.previous, second);
  for (const trace of second)
    assert.deepEqual(Object.keys(trace).sort(), [
      "curve",
      "entry",
      "length",
      "side",
    ]);
  const saved = JSON.parse(store.get(SAVE));
  assert.deepEqual(saved, { ...new Game().data, trail: 5, opposite: 5 });
  const restored = new Game(storage);
  assert.deepEqual(restored.data, saved);
  restored.activate("trail");
  assert.equal(restored.level.previous, null);
});
test("A legacy or partial save cannot unlock or lose a valid practice record by accident", () => {
  for (const [raw, expected] of [
    [
      { school: 0, trail: 3 },
      { school: 0, trail: 3 },
    ],
    [{ school: -1, free: 9, trail: 2.5, opposite: "2" }, {}],
    [
      { free: 8, trail: 6, opposite: 0 },
      { free: 8, opposite: 0 },
    ],
  ]) {
    const app = new Game({ getItem: () => JSON.stringify(raw) });
    assert.deepEqual(app.data, { ...new Game().data, ...expected });
    app.activate("wave");
    assert.equal(app.items[1][3], expected.school === undefined);
  }
});
