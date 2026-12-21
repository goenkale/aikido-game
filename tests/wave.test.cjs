const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/tide.js");
require("../src/wave.js");
const { Wave } = Maai.wave;
function until(g, check, axis = 0, hz = 120) {
  for (let i = 0; i < hz * 9; i++) {
    if (check()) return;
    g.tick(1 / hz, axis);
  }
  assert.fail(JSON.stringify(g));
}
function visit(g, hz) {
  const { flow, lower, dir, along, done } = g;
  until(g, () => g.ready, 0, hz);
  if (lower) {
    until(g, () => g.lead >= 0.66, flow, hz);
    g.press(flow);
    assert.equal(g.phase, "roll");
    until(g, () => g.roll >= 0.9, 0, hz);
    g.release();
    assert.equal(g.phase, "rise");
  }
  until(g, () => g.phase === "lit", flow, hz);
  assert.equal(g.done, done + 1);
  assert.equal(Math.sign(g.player - g.origin), flow);
  const next = lower && along > 0 ? -dir : dir;
  until(g, () => g.finished || g.phase === "listen", 0, hz);
  if (!g.finished) assert.equal(g.dir, next);
}
for (const mode of [false, true])
  for (const side of [-1, 1]) {
    test(`Each wave is reachable from side ${side}, mixed practice=${mode}`, () => {
      for (const slow of [false, true])
        for (const guide of [false, true])
          for (const hz of [30, 120]) {
            let n = 1;
            const g = new Wave(
              { slow, guide },
              mode,
              side,
              () => (n = (n * 16807) % 2147483647) / 2147483647,
            );
            while (!g.finished) visit(g, hz);
            assert.equal(g.longest, g.total);
            assert.equal(g.errors, 0);
            assert.equal(g.cranes, g.total);
            assert.equal(g.total, mode ? 8 : 6);
          }
    });
  }
test("Free rounds cover both signs and both levels twice. A retry preserves the sequence", () => {
  const g = new Wave({ guide: false }, true, 1, () => 0.72);
  for (const d of [1, -1])
    for (const b of [true, false])
      assert.equal(g.steps.filter(([m, l]) => m === d && l === b).length, 2);
  const snapshot = JSON.stringify(g.steps);
  g.press(1);
  assert.equal(g.error, "early");
  g.press();
  assert.equal(JSON.stringify(g.steps), snapshot);
});
test("A step stays a step even if the player tries to force a roll", () => {
  const g = new Wave();
  visit(g, 120);
  visit(g, 120);
  assert(!g.lower);
  until(g, () => g.ready);
  g.press(g.flow);
  assert.equal(g.error, "level");
  g.press();
  assert.equal(g.done, 2);
  visit(g, 120);
  assert.equal(g.longest, 2);
});
test("The two keys accept a short offset. Missing, reversed, late and premature actions are distinguished", () => {
  const g = new Wave({ guide: false });
  function retry(error) {
    assert.equal(g.error, error);
    g.press();
    until(g, () => g.ready);
  }
  g.press();
  retry("early");
  g.press(0);
  until(g, () => !!g.error);
  retry("alone");
  g.press(-g.flow);
  retry("direction");
  g.press(0);
  for (let i = 0; i < 8; i++) g.tick(1 / 120);
  g.tick(1 / 120, g.flow);
  assert.equal(g.phase, "roll");
  g.release();
  retry("short");
  g.press(g.flow);
  until(g, () => !!g.error);
  retry("late");
  until(g, () => !!g.error);
  assert.equal(g.error, "missed");
  assert.equal(g.done, 0);
});
test("Guided pauses keep both decisions open even after many seconds", () => {
  const g = new Wave();
  for (let i = 0; i < 2400; i++) g.tick(1 / 120);
  assert(g.ready);
  g.press(g.flow);
  for (let i = 0; i < 2400; i++) g.tick(1 / 120);
  assert(g.aligned);
  g.release();
  until(g, () => g.phase === "lit");
  assert(g.perfect);
});
test("An unguided short movement still needs an active response and recovers after two mistakes", () => {
  const g = new Wave({ guide: true });
  for (let i = 0; i < 3; i++) visit(g, 120);
  assert.equal(g.assisted, false);
  for (let i = 0; i < 2; i++) {
    until(g, () => g.phase === "miss");
    assert.equal(g.error, "still");
    g.press();
  }
  assert(g.assisted);
  visit(g, 30);
  assert.equal(g.done, 4);
});
