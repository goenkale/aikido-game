const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/tide.js");
require("../src/echo.js");
require("../src/replay.js");
require("../src/game.js");
const { Game } = Maai.game;
const { Echo } = Maai.echo;
function play(a, interval, band) {
  const e = a.level;
  for (let f = 0; f < 90 / interval && !e.finished; f++) {
    const dx = e.target - e.player;
    if (Math.abs(dx) > band) a.down(1, dx < 0 ? "left" : "right");
    a.tick(interval);
    a.up(1);
  }
  assert.equal(a.screen, "result");
  assert.equal(e.done, 5);
}
for (const side of [1, -1])
  for (const slow of [true, false]) {
    test(`Uke follows from side ${side}, slow=${slow} using visual prompts`, () => {
      for (const interval of [0.1, 0.15, 0.18, 0.2, 0.24]) {
        const a = new Game();
        a.data.slow = slow;
        a.echo(side);
        play(a, interval, 13);
        assert.equal(a.level.errors, 0);
        assert.equal(a.data.cleared, 0);
        a.activate("echo");
        assert.equal(a.level.dir, -side);
      }
    });
  }
test("Uke can earn all cranes without cues and keep a separate record", () => {
  const a = new Game();
  a.data.guide = false;
  a.activate("echo");
  play(a, 0.05, 3);
  assert.equal(a.data.echo, 5);
  assert.deepEqual(a.data.cranes, [0, 0, 0]);
  a.activate("retry");
  assert.equal(a.level.dir, 1);
  a.activate("pause");
  a.activate("home");
  a.activate("echo");
  assert.equal(a.level.dir, -1);
});
test("A player who remains still cannot complete the practice", () => {
  const e = new Echo();
  for (let i = 0; i < 1000; i++) e.tick(0.02);
  assert.equal(e.phase, "invite");
  assert.equal(e.done, 0);
  while (e.phase === "invite") e.tick(0.02, 1);
  for (let i = 0; i < 95; i++) e.tick(0.02, 0);
  assert.equal(e.error, "distant");
  e.press();
  for (let i = 0; i < 72; i++) e.tick(0.02, 1);
  assert.equal(e.error, "crowded");
});
test("A brief separation can be recovered before the light breaks", () => {
  const e = new Echo();
  for (let i = 0; i < 100; i++) e.tick(0.01, 1);
  for (let i = 0; i < 155; i++) e.tick(0.01, 0);
  assert(!e.stable);
  for (let i = 0; i < 65; i++) e.tick(0.01, 1);
  assert(e.stable);
  assert.equal(e.errors, 0);
});
