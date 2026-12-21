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

test("Ikkyo preserves bone lengths, clears the mat and has continuous joints even between frames", () => {
  let prev;
  for (let f = 0; f <= last; f += 0.25) {
    const { t, u } = pose(f);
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
        assert(elbow[1] >= 5 && wrist[1] >= 4 && palm[1] >= 4, "arm at " + f);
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
      points.forEach((p, i) => assert(gap(p, prev[i]) < 2.25, "jump at " + f));
    prev = points;
  }
});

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
  for (let f = 0; f <= last; f++) {
    const a = pose(f),
      b = pose(f, true);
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
