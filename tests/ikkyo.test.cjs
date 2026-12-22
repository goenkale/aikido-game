"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/rig.js");
require("../src/ikkyo.js");
const { norm, sub, add } = Maai.rig;
const { pose, last, phases } = Maai.ikkyo;
const gap = (a, b) => norm(sub(a, b));
const near = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);

test("A seek reconstructs both figures without relying on drawing order", () => {
  for (const { start, mark } of phases) {
    assert(start <= mark);
    const before = pose(mark);
    pose(mark + 75, true);
    pose(0);
    assert.deepEqual(pose(mark), before);
  }
  assert.deepEqual(pose(-10), pose(0));
  assert.deepEqual(pose(last + 10), pose(last));
});

for (const ai of [false, true]) {
  const name = ai ? "Ai hanmi" : "Gyaku hanmi";
  test(
    name +
      " preserves bone lengths, clears the mat and has continuous joints even between frames",
    () => {
      let prev;
      for (let f = 0; f <= last; f += 0.25) {
        const { t, u } = pose(f, false, ai);
        const points = [];
        for (const a of [t, u]) {
          near(gap(a.hip, a.chest), 51);
          assert(
            a.legs.some((l) => l.lift === 0 || l.knee[1] <= 10) ||
              a.arms.some((b) => b.palm[1] <= 5),
            "no contact with the mat at " + f,
          );
          assert(a.head[1] >= 10 && a.hip[1] >= 10, "torso at " + f);
          points.push(a.hip, a.head);
          for (const { shoulder, elbow, wrist, palm } of a.arms) {
            near(gap(shoulder, elbow), 32);
            near(gap(elbow, wrist), 27);
            near(gap(wrist, palm), 7);
            assert(
              elbow[1] >= 5 && wrist[1] >= 4 && palm[1] >= 4,
              "arm at " + f,
            );
            points.push(shoulder, elbow, wrist, palm);
          }
          for (const { root, knee, ankle, toe } of a.legs) {
            near(gap(root, knee), 44);
            near(gap(knee, ankle), 43);
            assert(knee[1] >= 8 && ankle[1] >= 7 && toe[1] >= 4, "leg at " + f);
            points.push(root, knee, ankle, toe);
          }
        }
        if (prev)
          points.forEach((p, i) =>
            assert(gap(p, prev[i]) < 2.25, "jump at " + f),
          );
        prev = points;
      }
    },
  );
}

test("The grip changes hands without losing both contacts, then releases", () => {
  for (const mirror of [true, false]) {
    const i = mirror ? 1 : 0;
    for (let f = 33; f <= 187; f++) {
      const { t, u } = pose(f, mirror);
      const target = u.arms[i];
      if (f <= 86)
        near(gap(add(t.arms[1 - i].wrist, [0, 4, 0]), target.palm), 0);
      if (f >= 86) near(gap(t.arms[i].palm, target.wrist), Math.sqrt(29));
      if (f >= 101) near(gap(t.arms[1 - i].palm, target.elbow), 11);
    }
    const { t, u } = pose(212, mirror);
    assert(gap(t.arms[i].palm, u.arms[i].wrist) > 25);
    assert(gap(t.arms[1 - i].palm, u.arms[i].elbow) > 25);
  }
});

test("Changing sides swaps anatomical hands and feet, keeping the correct height", () => {
  for (const ai of [false, true])
    for (let f = 0; f <= last; f++) {
      const a = pose(f, false, ai),
        b = pose(f, true, ai);
      const flip = ([x, y, z]) => [x, y, -z];
      for (const id of ["t", "u"]) {
        assert.deepEqual(flip(a[id].head), b[id].head);
        for (let i = 0; i < 2; i++) {
          for (const [part, names] of [
            ["arms", ["shoulder", "elbow", "wrist", "palm"]],
            ["legs", ["root", "knee", "ankle", "toe"]],
          ])
            for (const k of names)
              assert.deepEqual(flip(a[id][part][i][k]), b[id][part][1 - i][k]);
        }
      }
    }
});

test("Planted feet stay still during contact, entry and pin", () => {
  for (const [id, index, from, to] of [
    ["t", 0, 0, 53],
    ["t", 1, 0, 42],
    ["u", 0, 32, 75],
    ["u", 1, 42, 78],
    ["t", 0, 155, 201],
    ["t", 1, 155, 201],
    ["u", 0, 150, 223],
    ["u", 1, 150, 223],
  ]) {
    const ref = pose(from)[id].legs[index];
    for (let i = from + 1; i <= to; i++) {
      const joint = pose(i)[id].legs[index];
      near(gap(joint.toe, ref.toe), 0);
      near(gap(joint.ankle, ref.ankle), 0);
    }
  }
});

test("Knees clear uke's controlled arm during descent, pin and release", () => {
  const { dot, lerp, clamp } = Maai.rig;
  function distance(p, a, b) {
    const axis = sub(b, a);
    const t = clamp(dot(sub(p, a), axis) / dot(axis, axis), 0, 1);
    return gap(p, lerp(a, b, t));
  }
  for (let f = 110; f <= 245; f += 0.25) {
    const { t, u } = pose(f);
    const { shoulder, elbow, palm } = u.arms[0];
    for (const { knee } of t.legs) {
      const clearance = Math.min(
        distance(knee, shoulder, elbow),
        distance(knee, elbow, palm),
      );
      assert(
        clearance > (f >= 154 && f <= 195 ? 22 : 18),
        "knee against arm at " + f,
      );
      for (const leg of u.legs)
        assert(
          distance(knee, leg.knee, leg.ankle) > 15,
          "legs crossed at " + f,
        );
    }
  }
});

test("Both partners keep the kneeling leg in place until the other foot has landed", () => {
  for (const mirror of [false, true]) {
    const side = mirror ? 0 : 1;
    for (const [id, from, to] of [
      ["t", 218, 237],
      ["u", 242, 263],
    ]) {
      const knee = pose(from, mirror)[id].legs[side].knee;
      for (let f = from; f <= to; f += 0.25) {
        const { legs } = pose(f, mirror)[id];
        const support = legs[side];
        assert(support.knee[1] < 11, "unsupported rise at " + f);
        assert(gap(knee, support.knee) < 2, "knee sliding at " + f);
        if (f === to) assert.equal(legs[1 - side].lift, 0);
      }
    }
  }
  for (let f = 195; f <= last; f += 0.25) {
    const { t, u } = pose(f);
    for (const a of t.legs)
      for (const b of u.legs)
        assert(gap(a.knee, b.knee) > 22, "knees crossed at " + f);
  }
});

test("The contact guide distinguishes the two wrists and the elbow during handover and release", () => {
  const { contacts, entry } = Maai.ikkyo;
  for (const mirror of [true, false]) {
    const at = (f) => contacts(pose(f, mirror));
    const none = { toriWrist: false, ukeWrist: false, ukeElbow: false };
    assert.deepEqual(at(0), none);
    for (let i = entry.start; i < entry.end; i++)
      assert.deepEqual(at(i), { ...none, toriWrist: true });
    const strike = pose(58, mirror),
      cut = pose(75, mirror);
    const free = mirror ? 1 : 0;
    const distance = gap(strike.t.arms[free].palm, strike.u.head);
    assert(distance > 15 && distance < 25);
    assert(cut.u.head[0] < cut.u.hip[0] - 20);
    assert(cut.t.arms[free].palm[1] < strike.t.arms[free].palm[1] - 30);
    assert.deepEqual(at(58), { ...none, toriWrist: true });
    assert.deepEqual(at(75), { ...none, toriWrist: true, ukeElbow: true });
    assert.deepEqual(at(99), { ...none, ukeWrist: true, ukeElbow: true });
    assert.deepEqual(at(86), { ...none, toriWrist: true, ukeWrist: true });
    assert.deepEqual(at(92), { ...none, ukeWrist: true });
    for (let i = 101; i <= 187; i++)
      assert.deepEqual(at(i), { ...none, ukeWrist: true, ukeElbow: true });
    assert.deepEqual(at(195), none);
    assert.deepEqual(at(last), none);
  }
});

test("Ai hanmi approaches with matching feet and grasps the offered wrist on the same anatomical side", () => {
  for (const mirror of [false, true]) {
    const side = mirror ? 0 : 1;
    const at = (f) => pose(f, mirror, true);
    for (const f of [0, 15, 33, 37, 42]) {
      const { t, u, toriSide, ukeSide } = at(f);
      assert.equal(toriSide, side);
      assert.equal(ukeSide, side);
      assert(t.legs[side].ankle[0] > t.legs[1 - side].ankle[0]);
      assert(u.legs[side].ankle[0] < u.legs[1 - side].ankle[0]);
      assert(t.arms[side].palm[0] > t.arms[1 - side].palm[0]);
      assert(u.arms[side].palm[0] < u.arms[1 - side].palm[0]);
    }
    const before = at(0);
    for (let f = 0; f <= 79; f++) {
      const { t, u } = at(f);
      if (f <= 60)
        assert.deepEqual(t.legs[side].ankle, before.t.legs[side].ankle);
      if (f <= 42)
        assert.deepEqual(t.legs[1 - side].ankle, before.t.legs[1 - side].ankle);
      if (f >= 60)
        assert.deepEqual(t.legs[1 - side].ankle, at(60).t.legs[1 - side].ankle);
      if (f >= 33 && f < 43) {
        near(gap(t.arms[side].wrist, u.arms[side].palm), 4);
        assert(gap(t.arms[side].wrist, u.arms[1 - side].palm) > 40);
      }
    }
    assert(at(51).t.legs[1 - side].lift > 0);
    assert(at(69).t.legs[side].lift > 0);
  }
});

test("Ai hanmi lifts through the grip, carries the elbow through one arc and keeps contact while uke turns", () => {
  const { contacts } = Maai.ikkyo;
  for (const mirror of [false, true]) {
    const at = (f) => pose(f, mirror, true);
    const i = mirror ? 0 : 1;
    let peak = false;
    for (let f = 33; f <= 187; f += 0.25) {
      const frame = at(f),
        { t, u } = frame;
      const a = t.arms[i],
        other = t.arms[1 - i],
        b = u.arms[i];
      const c = contacts(frame);
      assert.equal(c.toriWrist, f < 60, "grip at " + f);
      assert.equal(c.ukeWrist, f >= 60, "catch at " + f);
      if (f <= 55) assert(!c.ukeElbow);
      if (f >= 58) assert(c.ukeElbow, "elbow at " + f);
      if (f >= 59) near(gap(other.palm, b.elbow), 11);
      if (f > 112) continue;
      assert(gap(other.palm, u.head) > 40);
      assert(gap(a.palm, b.wrist) > 4 && gap(b.palm, a.wrist) >= 4 - 1e-6);
      assert(gap(a.palm, b.palm) > 6 && gap(a.wrist, b.wrist) > 7);
      for (const l of t.legs)
        for (const m of u.legs) {
          assert(gap(l.knee, m.knee) > 20, "knees at " + f);
          assert(gap(l.toe, m.toe) > 12, "feet at " + f);
        }
      if (f < 43) continue;
      const prev = at(f - 0.25).u.arms[i];
      if (f <= 75) assert(b.palm[1] >= prev.palm[1]);
      else assert(b.palm[1] <= prev.palm[1]);
      if (b.elbow[1] < prev.elbow[1]) {
        if (!peak) assert(f > 75 && f < 96 && b.elbow[1] > b.shoulder[1] + 15);
        peak = true;
      } else assert(!peak, "second lift at " + f);
    }
    assert(peak);
    assert.deepEqual(contacts(at(195)), {
      toriWrist: false,
      ukeWrist: false,
      ukeElbow: false,
    });
  }
});

test("Both entries converge on the same descent, pin and release for the controlled arm", () => {
  for (let f = 123; f <= last; f++) {
    const a = pose(f, false, true);
    const b = pose(f, true, false);
    for (const id of ["t", "u"]) {
      for (const key of ["hip", "head", "chest"])
        near(gap(a[id][key], b[id][key]), 0);
      for (const part of ["arms", "legs"])
        for (const i of [0, 1]) {
          for (const [key, value] of Object.entries(a[id][part][i])) {
            const corresponding = b[id][part][i][key];
            if (Array.isArray(value)) near(gap(value, corresponding), 0);
            else near(value, corresponding);
          }
        }
    }
  }
});
