"use strict";
globalThis.Maai ??= {};

// Coordinates in cm. Y is height, X is the initial line of attack, Z is
// tori's right. Only the renderer knows the position of the observer.
Maai.rig = (() => {
  const rad = Math.PI / 180;
  const up = [0, 1, 0];
  const add = (a, b, k = 1) => [
    a[0] + k * b[0],
    a[1] + k * b[1],
    a[2] + k * b[2],
  ];
  const sub = (a, b) => add(a, b, -1);
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const norm = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => mul(a, 1 / Math.max(1e-8, norm(a)));
  const lerp = (a, b, t) => add(a, sub(b, a), t);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  function ramp(t, a, b) {
    const x = clamp((t - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  }
  function direction(angle, elevation = 0) {
    const a = angle * rad,
      e = elevation * rad;
    return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)];
  }
  // Shape-preserving Hermite curves. Two equal keys lock a foot in place
  // even when a large stride precedes or follows the hold.
  function track(keys) {
    const slope = (i, j) =>
      (keys[i + 1][j] - keys[i][j]) / (keys[i + 1][0] - keys[i][0]);
    const v = keys.map((row, i) =>
      row.map((_, j) => {
        if (!i || i === keys.length - 1) return 0;
        const a = slope(i - 1, j),
          b = slope(i, j);
        return a * b > 0 ? (2 * a * b) / (a + b) : 0;
      }),
    );
    return (frame) => {
      if (frame <= keys[0][0]) return keys[0].slice(1);
      const i = keys.findIndex((row) => row[0] >= frame);
      if (i < 0) return keys.at(-1).slice(1);
      const a = keys[i - 1],
        b = keys[i],
        h = b[0] - a[0],
        u = (frame - a[0]) / h,
        w = u * u * (3 - 2 * u);
      const result = [];
      for (let j = 1; j < b.length; j++)
        result.push(
          a[j] +
            (b[j] - a[j]) * w +
            h * u * (1 - u) * ((1 - u) * v[i - 1][j] - u * v[i][j]),
        );
      return result;
    };
  }
  // Intersect two spheres and pick the point on their circle that faces
  // the pole. Unlike linear interpolation of all joints, this keeps bones
  // the same length between keys and also works when seeking backwards.
  function bend(start, end, pole, a, b) {
    const offset = sub(end, start),
      d = Math.max(0.001, norm(offset)),
      axis = mul(offset, 1 / d);
    const along = (a * a - b * b + d * d) / (2 * d);
    const out = unit(add(pole, axis, -dot(pole, axis)));
    return add(
      add(start, axis, along),
      out,
      Math.sqrt(Math.max(0, a * a - along * along)),
    );
  }
  function axes(yaw, pitch, roll = 0) {
    const forward = direction(yaw, -pitch),
      side = direction(yaw + 90),
      vertical = cross(side, forward);
    const right = add(
      mul(side, Math.cos(roll * rad)),
      vertical,
      -Math.sin(roll * rad),
    );
    return { forward, right, up: cross(right, forward) };
  }
  const thigh = 44,
    shin = 43,
    upperArm = 32,
    forearm = 27,
    hand = 7;
  // During a rise the pelvis can turn while one knee bears the weight.
  // Project its preferred contact back onto the IK circle, preserving both bones.
  function plantKnee(leg, target, weight) {
    if (weight <= 0) return;
    const pole = sub(lerp(leg.knee, target, weight), leg.root);
    leg.knee = bend(leg.root, leg.ankle, pole, thigh, shin);
  }
  // Swing the two bones into line as the back foot leaves the floor.
  // Keep the foot attached at the ankle and let its toe follow the lift.
  function extendLeg(leg, axis, weight) {
    if (!weight) return;
    const turn = (a, b) => unit(lerp(unit(sub(b, a)), axis, weight));
    const knee = add(leg.root, turn(leg.root, leg.knee), thigh);
    const ankle = add(knee, turn(leg.knee, leg.ankle), shin);
    leg.toe = add(leg.toe, sub(ankle, leg.ankle));
    leg.lift = leg.toe[1] - 4;
    leg.knee = knee;
    leg.ankle = ankle;
  }
  // With the hand planted, intersect both arm segments with the plane of
  // the resting elbow. The wrist stays put as the shoulder comes down.
  function plantElbow(arm, side, weight) {
    if (!weight) return;
    const { shoulder, wrist, elbow } = arm;
    const h = 8;
    const level = ([x, , z]) => [x, h, z];
    const radius = (p, r) => Math.sqrt(Math.max(0, r * r - (p[1] - h) ** 2));
    const target = bend(
      level(shoulder),
      level(wrist),
      side,
      radius(shoulder, upperArm),
      radius(wrist, forearm),
    );
    arm.elbow = bend(
      shoulder,
      wrist,
      sub(lerp(elbow, target, weight), shoulder),
      upperArm,
      forearm,
    );
  }
  function body(
    [x, y, z, yaw, pitch, roll, look, nod],
    feet,
    twist = 0,
    spineTurn = 0,
  ) {
    const basis = axes(yaw, pitch, roll);
    if (spineTurn) {
      // Turn the shoulders around the spine without tipping the hips.
      // In a forward fall this lets the free shoulder approach the mat.
      const a = spineTurn * rad;
      basis.right = add(
        mul(basis.right, Math.cos(a)),
        basis.forward,
        Math.sin(a),
      );
      basis.forward = cross(basis.up, basis.right);
    }
    const hip = [x, y, z],
      chest = add(hip, basis.up, 51);
    const skull = axes(yaw + look, nod);
    const gaze = add(
      mul(skull.forward, Math.cos(twist * rad)),
      skull.right,
      Math.sin(twist * rad),
    );
    skull.forward = gaze;
    skull.right = cross(gaze, skull.up);
    const neck = add(chest, basis.up, 9);
    const head = add(add(neck, skull.up, 11), skull.forward, 3);
    const legs = [],
      shoulders = [];
    for (const s of [-1, 1]) {
      const foot = feet[(s + 1) / 2];
      const root = add(hip, direction(yaw + 90), s * 10);
      const pole = direction(yaw + 0.6 * (foot.yaw - yaw) + s * 9);
      const knee = bend(root, foot.ankle, pole, thigh, shin);
      legs.push({ root, knee, ...foot });
      shoulders.push(add(chest, basis.right, s * 18));
    }
    return { hip, chest, neck, head, basis, skull, shoulders, legs, arms: [] };
  }
  // Toe is the point about which the heel lifts. The support at a
  // kneeling pose can therefore move from sole to toe to instep.
  function foot([x, z, yaw, tilt, lift]) {
    const f = direction(yaw),
      angle = tilt * rad;
    const toe = add([x, lift + 4, z], f, 17);
    const ankle = add(
      [x, lift + 7 + 17 * Math.sin(angle), z],
      f,
      17 * (1 - Math.cos(angle)),
    );
    return { ankle, toe, yaw, tilt, lift };
  }
  function arm(actor, i, palm, pole, grip = 0, brace = 0, braceAxis) {
    const shoulder = actor.shoulders[i];
    let elbow = bend(shoulder, palm, pole, upperArm, forearm + hand);
    let wrist = lerp(elbow, palm, forearm / (forearm + hand));
    if (brace > 0) {
      // As the support hand plants, flex at the wrist, not through the mat.
      const palmAxis = unit(lerp(unit(sub(palm, wrist)), braceAxis, brace));
      wrist = add(palm, palmAxis, -hand);
      elbow = bend(shoulder, wrist, pole, upperArm, forearm);
    }
    return (actor.arms[i] = { shoulder, elbow, wrist, palm, grip });
  }
  // Reflect every joint, swapping the anatomical sides. Reflecting the
  // final canvas would also flip the scene, light and annotations.
  function reflect(actor) {
    const flip = (v) => [v[0], v[1], -v[2]];
    const basis = ({ forward, up, right }) => ({
      forward: flip(forward),
      up: flip(up),
      right: mul(flip(right), -1),
    });
    const mirror = (part, keys) => {
      const result = { ...part };
      for (const key of keys) result[key] = flip(part[key]);
      return result;
    };
    return {
      ...mirror(actor, ["hip", "chest", "neck", "head"]),
      basis: basis(actor.basis),
      skull: basis(actor.skull),
      shoulders: actor.shoulders.map(flip).reverse(),
      arms: actor.arms
        .map((a) => mirror(a, ["shoulder", "elbow", "wrist", "palm"]))
        .reverse(),
      legs: actor.legs
        .map((l) => ({
          ...mirror(l, ["root", "knee", "ankle", "toe"]),
          yaw: -l.yaw,
        }))
        .reverse(),
    };
  }
  return {
    reflect,
    rad,
    up,
    add,
    sub,
    mul,
    dot,
    cross,
    norm,
    unit,
    lerp,
    clamp,
    ramp,
    direction,
    track,
    bend,
    axes,
    body,
    plantKnee,
    plantElbow,
    extendLeg,
    foot,
    arm,
  };
})();
