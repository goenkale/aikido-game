const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/tide.js");
const { Tide, chapters } = Maai.tide;
const advance = (game, condition, axis = () => 0, rate = 120) => {
  for (let i = 0; i < rate * 10; i++) {
    if (condition()) return;
    game.tick(1 / rate, axis());
  }
  assert.fail(JSON.stringify(game));
};
function approach(game, rate) {
  advance(
    game,
    () => game.gap <= 93 && game.placed,
    () =>
      Math.abs(game.pool - game.player) < 2
        ? 0
        : Math.sign(game.pool - game.player),
    rate,
  );
}
function connect(game, rate) {
  approach(game, rate);
  game.press();
  assert.equal(game.phase, "turn");
  advance(game, () => game.turn >= 0.98, undefined, rate);
  game.release();
  assert.equal(game.phase, "lit");
}
for (const guide of [true, false])
  for (const slow of [true, false])
    for (const rate of [30, 120]) {
      test(`Every lantern reachable at ${rate} Hz, guide=${guide}, slow=${slow}`, () => {
        chapters.forEach((c, i) => {
          const g = new Tide(i, { guide, slow });
          c.steps.forEach((_, n) => {
            assert.equal(g.dir, (-1) ** n);
            connect(g, rate);
            advance(
              g,
              () => g.phase === "approach" || g.finished,
              undefined,
              rate,
            );
          });
          assert(g.finished);
          assert.equal(g.longest, g.total);
          assert.equal(g.cranes, g.total);
          assert.equal(g.errors, 0);
        });
      });
    }
test("An early entry and a late one are different mistakes, no light is lost on retry", () => {
  const g = new Tide(0, { guide: false });
  g.press();
  assert.equal(g.error, "early");
  g.press();
  advance(g, () => !!g.error);
  assert.equal(g.error, "late");
  g.press();
  connect(g);
  advance(g, () => g.phase === "approach");
  g.press();
  assert.equal(g.error, "away");
  assert.equal(g.done, 1);
  assert.equal(g.chain, 0);
});
test("Releasing before shared alignment or waiting too long both break the connection", () => {
  const g = new Tide(0, { guide: false });
  approach(g);
  g.press();
  g.release();
  assert.equal(g.error, "short");
  g.press();
  approach(g);
  g.press();
  advance(g, () => !!g.error);
  assert.equal(g.error, "long");
  assert.equal(g.done, 0);
  assert.equal(g.errors, 2);
});
test("The first guide can wait for both actions indefinitely", () => {
  const g = new Tide();
  for (let i = 0; i < 1800; i++) g.tick(1 / 60);
  assert(g.ready);
  g.press();
  for (let i = 0; i < 1800; i++) g.tick(1 / 60);
  assert(g.aligned);
  g.release();
  assert.equal(g.done, 1);
});
test("A turn can be released only once", () => {
  const g = new Tide();
  connect(g);
  g.release();
  g.press();
  assert.equal(g.done, 1);
});
