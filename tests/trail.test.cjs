const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/tide.js");
require("../src/trail.js");
const { Trail, gates, at, paths } = Maai.trail;

function until(g, condition, hz = 120, input = () => [0, 0]) {
  for (let i = 0; i < 10 * hz; i++) {
    if (condition()) return;
    g.tick(1 / hz, ...input());
  }
  assert.fail([g.done, g.phase, g.error, g.x, g.y, g.flower].join(" "));
}
function aim(g, p) {
  g.aim(p.x, p.y);
}
function pad(angle) {
  const a = (Math.round(angle / (Math.PI / 4)) * Math.PI) / 4;
  return [Math.round(Math.cos(a)), Math.round(Math.sin(a))];
}
for (const pointer of [false, true])
  for (const mirror of [false, true]) {
    test(`La estela: five paths with ${pointer ? "points" : "eight keys"}, opposite bank=${mirror}`, () => {
      for (const slow of [false, true])
        for (const hz of [20, 30, 60, 120]) {
          let g = new Trail({ slow, guide: false }, mirror);
          for (const lap of [0, 1]) {
            if (lap) g = new Trail({ slow, guide: false }, !mirror, g.traces);
            for (let i = 0; i < paths.length; i++) {
              const { axis, flowers } = g.route;
              const side = (i + lap) % 2;
              const sign = side ? 1 : -1;
              if (pointer) aim(g, gates(g)[side]);
              until(
                g,
                () => g.phase !== "enter",
                hz,
                () => {
                  if (pointer) return [0, 0];
                  const open = Math.abs(at(-axis, g.x, g.y).y) < 43;
                  return pad(axis + (open ? (sign * Math.PI) / 4 : 0));
                },
              );
              assert.equal(g.phase, "pivot");
              const foot = [g.x + 8 * Math.cos(axis), g.y + 8 * Math.sin(axis)];
              until(
                g,
                () => g.phase === "carry",
                hz,
                () => {
                  assert(
                    Math.hypot(
                      g.x + 8 * Math.cos(g.heading) - foot[0],
                      g.y + 8 * Math.sin(g.heading) - foot[1],
                    ) < 1e-6,
                  );
                  return [0, 0];
                },
              );
              for (let j = 0; j < flowers.length; j++) {
                const flower = flowers[j];
                if (pointer) aim(g, flower);
                until(
                  g,
                  () => g.flower > j,
                  hz,
                  () => {
                    assert.equal(g.phase, "carry", g.error);
                    assert(
                      Math.abs(
                        Math.hypot(g.x - g.ux, g.y - g.uy) -
                          Math.abs(g.offset) * 2,
                      ) < 1e-6,
                    );
                    return pointer
                      ? [0, 0]
                      : pad(
                          Math.atan2(
                            flower.y - g.centerY,
                            flower.x - g.centerX,
                          ),
                        );
                  },
                );
              }
              assert.equal(g.phase, "lit");
              assert.equal(g.done, i + 1);
              assert.equal(g.cranes, i + 1);
              const frames = g.archive();
              assert(frames.length <= 120 && frames[0].phase === "enter");
              assert.equal(frames.at(-1).phase, "lit");
              assert(frames.some((f) => f.phase === "pivot"));
              until(g, () => g.finished || g.phase === "enter", hz);
            }
            assert.equal(g.longest, g.total);
            assert(g.finished);
            assert.equal(g.traces.length, paths.length);
          }
        }
    });
  }
test("Idle time cannot move either player, change the route or fill up the replay", () => {
  const g = new Trail();
  g.tick(30);
  assert.equal(g.path.length, 1);
  assert.equal(g.x, -100);
  assert.equal(g.ux, 100);
  aim(g, gates(g)[0]);
  until(g, () => g.phase === "carry");
  const frames = g.archive(),
    x = g.centerX;
  for (let i = 0; i < 1200; i++) g.tick(0.1);
  assert.equal(g.centerX, x);
  assert.deepEqual(g.archive(), frames);
});
test("A head-on approach, excessive clearance and a retreat fail for different reasons", () => {
  for (const [x, y, code] of [
    [1, 0, "clash"],
    [1, 1, "apart"],
    [-1, 0, "bank"],
  ]) {
    const g = new Trail();
    until(
      g,
      () => g.error,
      60,
      () => [x, y],
    );
    assert.equal(g.error, code);
    g.undo();
    assert.equal(g.phase, "enter");
    assert.equal(g.errors, 1);
    assert.equal(g.error, null);
    g.press();
    assert.equal(g.length, 0);
  }
  const g = new Trail();
  until(
    g,
    () => g.length > 115,
    60,
    () => [
      0,
      g.y > 55 ? -1 : g.y < 0 ? 1 : Math.floor(g.length / 50) % 2 ? -1 : 1,
    ],
  );
  until(
    g,
    () => g.error,
    60,
    () => [1, 0],
  );
  assert.equal(g.error, "yielding");
});
test("Rewind restores both positions and can cross the pivot without changing the prior replay", () => {
  const g = new Trail();
  aim(g, gates(g)[1]);
  until(g, () => g.phase === "carry");
  const before = g.path.at(-1);
  g.tick(1 / 120, 1, 0);
  assert.equal(g.error, "reverse");
  const last = g.archive();
  g.undo();
  assert.equal(g.phase, "carry");
  assert.equal(g.x, before.x);
  assert.equal(g.uy, before.uy);
  assert.equal(g.carry, 0);
  g.undo();
  assert.equal(g.phase, "enter");
  while (g.canUndo) g.undo();
  assert.equal(g.length, 0);
  aim(g, gates(g)[0]);
  until(g, () => g.phase === "carry");
  aim(g, g.route.flowers[0]);
  until(g, () => g.phase === "lit");
  g.undo();
  assert.equal(g.phase, "lit");
  assert.equal(g.done, 1);
  assert.equal(last.at(-1).error, "reverse");
  assert.equal(last.at(-1).offset, before.offset);
});
test("The same two flowers can require a longer detour depending on the chosen side", () => {
  const routes = [0, 1].map((side) => {
    const g = new Trail();
    g.done = 2;
    g.begin();
    aim(g, gates(g)[side]);
    until(g, () => g.phase === "carry");
    for (const f of g.route.flowers) {
      aim(g, f);
      until(g, () => !g.destination);
    }
    assert.equal(g.phase, "lit");
    return g;
  });
  assert(routes[0].carry + 35 < routes[1].carry);
  assert(routes[0].perfect && !routes[1].perfect);
});
test("All 32 choices of flanks survive two more crossings with variable frame times", () => {
  const hz = [30, 60, 90, 120, 59];
  function advance(g, reached) {
    for (let frame = 0; frame < 1200; frame++) {
      if (reached()) return;
      assert.equal(
        g.error,
        null,
        "Unexpected miss on course " + (g.done + 1) + ": " + g.error,
      );
      g.tick(1 / hz[frame % hz.length]);
    }
    assert.fail("Stuck on course " + (g.done + 1) + " in " + g.phase);
  }
  for (let choices = 0; choices < 2 ** paths.length; choices++) {
    let previous = null;
    for (let lap = 0; lap < 3; lap++) {
      const g = new Trail(
        { guide: false, slow: lap === 1 },
        Boolean(lap % 2),
        previous,
      );
      for (let i = 0; i < paths.length; i++) {
        const flank = ((choices >> i) & 1) ^ (lap % 2);
        aim(g, gates(g)[flank]);
        advance(g, () => g.phase === "carry");
        for (const [j, flower] of g.route.flowers.entries()) {
          aim(g, flower);
          advance(g, () => g.flower > j);
        }
        if (previous) assert.equal(g.traces[i].side, -previous[i].side);
        advance(g, () => g.phase === "enter" || g.finished);
      }
      assert.equal(g.done, paths.length);
      assert(g.finished);
      previous = g.traces;
    }
  }
});
