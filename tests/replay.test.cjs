const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/tide.js");
require("../src/echo.js");
require("../src/replay.js");
require("../src/game.js");
const { Game } = Maai.game;
test("Replay is bounded, shows the actual outcome and never advances the active encounter", () => {
  const game = new Game();
  game.activate("start");
  game.tick(30);
  game.down("hand", "action");
  game.tick(0.41);
  game.up("hand");
  const original = JSON.stringify(game.level);
  game.activate("watch");
  assert.equal(game.screen, "review");
  assert(game.review.frames.length <= 120);
  assert(game.review.frames[0].gap > 150);
  game.tick(50);
  assert.equal(game.review.progress, 1);
  assert.equal(game.review.current.error, "short");
  game.activate("left");
  assert(!game.review.running && game.review.progress < 1);
  game.review.seek(-1);
  assert.equal(game.review.progress, 0);
  game.activate("toggle");
  game.tick(0.5);
  assert.equal(game.review.cursor, 6);
  game.activate("back");
  assert.equal(game.screen, "play");
  assert.equal(JSON.stringify(game.level), original);
  game.down("hand", "action");
  game.up("hand");
  game.tick(0.2);
  assert.equal(game.level.error, null);
  assert.equal(game.recording.last.at(-1).error, "short");
});
test("A fast early input can be reviewed and cleared by a chapter restart", () => {
  const game = new Game();
  game.activate("start");
  game.down(0, "action");
  game.up(0);
  game.pause();
  game.activate("watch");
  game.tick(0.25);
  assert.equal(game.review.progress, 1);
  assert.equal(game.review.current.error, "early");
  game.activate("back");
  assert.equal(game.screen, "paused");
  game.activate("retry");
  assert(!game.canReview);
});
test("Practice and campaign recordings have independent roles", () => {
  const game = new Game();
  game.activate("echo");
  game.down("d", "right");
  game.tick(1.37);
  game.up("d");
  game.activate("watch");
  game.review.seek(1);
  assert.equal(game.review.current.error, "crowded");
  assert.match(Maai.replay.read(game.review.current)[0], /espacio/);
  game.activate("back");
  game.pause();
  game.activate("home");
  game.activate("start");
  assert(!game.canReview);
});

test("The review shortcut finds the entry or release and leaves the attempt untouched", () => {
  for (const turn of [false, true]) {
    const game = new Game();
    game.data.guide = false;
    game.activate("start");
    game.tick(3.75);
    if (turn) game.down("hand", "action");
    game.tick(1.7);
    assert.equal(game.level.error, turn ? "long" : "late");
    const active = JSON.stringify(game.level);
    game.activate("watch");
    game.activate("focus");
    assert(!game.review.running);
    assert.equal(game.review.focus.label, turn ? "Giro" : "Entrada");
    assert.equal(Maai.replay.read(game.review.current)[1], true);
    const frame = game.review.cursor;
    game.tick(2);
    assert.equal(game.review.cursor, frame);
    game.activate("left");
    assert.equal(Maai.replay.read(game.review.current)[1], false);
    game.activate("back");
    assert.equal(JSON.stringify(game.level), active);
  }
});

test("An early attempt stops at its actual end without inventing a valid opportunity", () => {
  const game = new Game();
  game.activate("start");
  game.down("hand", "action");
  game.activate("watch");
  game.activate("focus");
  assert.equal(game.review.focus.label, "Último instante");
  assert.equal(game.review.progress, 1);
  assert.equal(game.review.current.error, "early");
});

require("../src/wave.js");
function cue(step) {
  const app = new Game();
  app.wave(false, 1, [Maai.wave.SCHOOL[step]]);
  for (let i = 0; i < 300 && !app.level.ready; i++) app.tick(1 / 120);
  assert(app.level.ready);
  return app;
}
test("Review of a short step retains the visible direction all the way to the last frame", () => {
  const app = cue(2);
  app.down("right", "right");
  app.tick(1);
  assert.equal(app.level.phase, "lit");
  app.activate("watch");
  app.review.seek(1);
  const last = app.review.current;
  assert.equal(last.ready, true);
  assert.match(Maai.replay.read(last)[0], /Un paso basta.*→/);
  app.activate("focus");
  assert.equal(app.review.focus.label, "Paso");
});
test("An immediate release retains the attempted roll and distinguishes the mistake from its cue", () => {
  for (const [action, error] of [
    ["roll-right", "short"],
    ["roll-left", "direction"],
    ["action", "alone"],
  ]) {
    const app = cue(0);
    app.down("hand", action);
    app.up("hand");
    app.activate("watch");
    app.review.seek(1);
    assert.equal(app.review.current.error, error);
    assert.deepEqual(Maai.replay.read(app.review.current), [
      Maai.wave.errors[error][1],
      false,
    ]);
    if (error === "short") assert.equal(app.review.frames.at(-2).phase, "roll");
    app.activate("focus");
    assert.equal(app.review.focus.label, "Descenso");
    assert(Maai.replay.read(app.review.current)[1]);
  }
});
test("A paused two-key ukemi never consumes a delayed direction and C finds the first actual landing", () => {
  const app = cue(0);
  app.down("space", "action");
  app.pause();
  assert.equal(app.level.pending, 0);
  app.up("space");
  app.activate("resume");
  app.down("right", "right");
  app.tick(0.25);
  assert.equal(app.level.phase, "lead");
  app.down("space", "action");
  for (let i = 0; i < 300 && !app.level.aligned; i++) app.tick(1 / 120);
  assert(app.level.aligned);
  const roll = app.level.roll;
  app.up("space");
  app.up("right");
  app.tick(0.8);
  app.activate("watch");
  app.activate("focus");
  assert.equal(app.review.focus.label, "Apoyo");
  assert.equal(app.review.current.roll, roll);
  app.activate("left");
  assert.equal(app.review.current.aligned, false);
});
