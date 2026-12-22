"use strict";
Maai.kimono = (() => {
  const { add, sub, unit, dot, cross, lerp, axes, up, ramp, norm } = Maai.rig;
  const { palette } = Maai.relief;
  const white = palette("534760 8a8298 beb8bc f7e6cb fff9d9");
  const whiteTrim = palette("332c48 625b72 a19daa dddada fff6dc");
  const blue = palette("11253d 164050 256171 488e8b a1ccae");
  const blueTrim = palette("0b182c 12344d 1e4e63 407479 80b39c");
  const indigo = palette("121023 1c1a32 302e49 544864 786276");
  const marine = palette("0e1326 152437 1e364c 36556a 578485");
  const silk = palette("541329 9f1d2c dc3324 ff6533 ffc04e");
  const skin = palette("722f35 b45846 e28b61 f4b078 ffe2a3");
  const tan = palette("592638 94443d c9704c e99761 ffd18f");
  const dark = palette("0f0b1c 1a1429 2c243e 473950 75515c");
  const grey = palette("302337 594754 907d87 c1adb2 f5cfac");
  const line = palette("190f24");
  const blush = palette("662537 8f4439 a9533c c16b52");
  const glint = palette("ffe6b4");
  const place = (center, basis) => (right, height, front) =>
    add(
      add(add(center, basis.right, right), basis.up, height),
      basis.forward,
      front,
    );
  // Section perpendicular to a limb, with a preferred direction for pleats.
  function section(a, b, side) {
    const along = unit(sub(b, a));
    const guide =
      Math.abs(dot(side, along)) > 0.98
        ? Math.abs(along[1]) < 0.9
          ? up
          : [1, 0, 0]
        : side;
    const front = unit(cross(guide, along));
    return { right: cross(along, front), up: along, forward: front };
  }

  // Three joints per finger follow the other forearm, so that closing
  // a grip seen from above still reads as a grip in the side view.
  function fingers(pen, arm, side, basis, face, target) {
    const { palm, grip, flat = 0 } = arm;
    const finger = place(palm, basis);
    let wrap = 0,
      arc;
    if (arm.sleeve) {
      // The thumb and fingertips straddle the fabric at the elbow.
      // Keep them outside the sleeve when the forearm rotates down.
      const axis = unit(sub(target.wrist, target.shoulder));
      const offset = sub(palm, target.elbow);
      const tangent = unit(cross(axis, offset));
      const radial = cross(tangent, axis);
      wrap = arm.sleeve;
      arc = (d, a) =>
        add(
          add(
            add(target.elbow, axis, dot(offset, axis) - side * d),
            radial,
            11 * Math.cos(a * 0.39),
          ),
          tangent,
          side * 11 * Math.sin(a * 0.39),
        );
    } else if (target && grip) {
      const offset = sub(palm, target.wrist);
      wrap = grip * (1 - ramp(norm(offset), 6, 11));
      const axis = unit(sub(target.wrist, target.elbow));
      const tangent = unit(cross(axis, offset));
      const radial = cross(tangent, axis);
      arc = (d, a) =>
        add(
          add(add(target.wrist, axis, d), radial, 4.6 * Math.cos(a)),
          tangent,
          -side * 4.6 * Math.sin(a),
        );
    }
    function curved(p, d, angle) {
      return wrap ? lerp(p, arc(d, angle), wrap) : p;
    }
    for (let j = 0; j < 4; j++) {
      const d = (j - 1.5) * side * 2.1,
        l = 8.5 - Math.abs(j - 1) * 1.15;
      const base = curved(finger(d, 1, 0), d, 0.42);
      const joint = curved(finger(d, 3 + grip * 2, grip * -1.5), d, 1.14);
      const end = curved(
        finger(
          d * (1.15 - grip * 0.25 + 0.16 * flat),
          l - grip * 5,
          -1 - grip * 4.8 - 1.6 * flat,
        ),
        d,
        2.1,
      );
      const tip = curved(end, d, 2.7);
      pen.tube(base, joint, 1.3, 1.25, face, basis.right, 6);
      pen.tube(joint, end, 1.3, 1.15, face, basis.right, 6);
      if (wrap > 0.01) pen.tube(end, tip, 1.15, 1, face, basis.right, 5);
    }
    const thumb = curved(
      finger(-side * (5 + 2.2 * flat), 4 - grip * 3, -3 + 0.36 * flat),
      -2,
      -1.7,
    );
    pen.tube(finger(-side * 3, -1, 0), thumb, 1.9, 1.45, face, basis.right, 6);
  }

  function draw(pen, actor, partner, pose) {
    const { seam, quad, loft, tube, bulb } = pen;
    const { basis, skull, hip, chest, head, arms, legs } = actor;
    const jacket = partner ? blue : white,
      collar = partner ? blueTrim : whiteTrim;
    const hakama = partner ? marine : indigo,
      hair = partner ? grey : dark;
    const face = partner ? tan : skin;
    const pt = place(hip, basis),
      at = place(head, skull);
    const { right, forward } = basis;
    seam();
    loft(
      right,
      forward,
      [
        [pt(0, 6, 0), 17, 11],
        [pt(0, 14, 0), 16, 10],
        [pt(0, 19, 0), 17, 12],
        [pt(0, 22, 0), 17, 12],
        [pt(0, 27, 0), 16.7, 11],
        [pt(0, 39, 0), 19, 12],
        [chest, 19, 10],
        [pt(0, 55, 0), 10, 8],
      ],
      jacket,
      12,
    );
    tube(pt(0, 49, 0), head, 6.6, 6.2, face);
    // Folded lapels and the loose overlap at the belt.
    quad(pt(-6, 54, 7), pt(6, 54, 7), pt(2, 43, 12.4), pt(-2, 43, 12.4), face);
    for (const s of [-1, 1]) {
      const mid = pt(s * 0.8, 40, 13 + s * 0.4);
      quad(
        pt(s * 5, 56, 6),
        pt(s * 11, 53, 10),
        add(mid, right, 3 * s),
        mid,
        collar,
      );
      quad(
        mid,
        add(mid, right, 3 * s),
        pt(-s * 10, 18, 11),
        pt(-s * 13, 18, 9),
        collar,
      );
      tube(pt(s * 7, 55, 6), mid, 0.9, 1, whiteTrim);
      quad(
        pt(s * 14, 22, 6),
        pt(s * 16, 29, 4),
        pt(s * 12, 18, 8),
        pt(s * 5, 17, 11),
        collar,
        -1,
      );
    }
    seam();
    loft(
      right,
      forward,
      [
        [pt(0, -15, 0), 22, 14, 0.12],
        [pt(0, 4, 0), 18, 13, 0.1],
        [pt(0, 14, 0), 16.8, 12],
      ],
      hakama,
      14,
    );
    loft(
      right,
      forward,
      [
        [pt(0, 8, 0), 18.3, 14],
        [pt(0, 16, 0), 17.3, 13],
      ],
      dark,
      12,
    );
    tube(pt(-5, 12, 12), pt(5, 12, 12), 3.7, 3.7, hakama);
    tube(pt(0, 15, 14), pt(0, 10, 14), 3, 3, dark);
    for (const s of [-1, 1]) {
      const i = (s + 1) / 2;
      const { root, knee, ankle, toe, yaw, tilt } = legs[i];
      const { shoulder, elbow, wrist, palm } = arms[i];
      const shoe = axes(yaw, tilt);
      const ball = lerp(ankle, toe, 0.87);
      const toes = place(ball, shoe);
      seam();
      bulb(ankle, shoe, 4.6, 5.6, 6, face, 8);
      tube(ankle, ball, 5, 4.1, face, shoe.right);
      bulb(ball, shoe, 5.4, 3.1, 6.5, face, 8);
      for (let j = 0; j < 4; j++)
        tube(
          toes((j - 1.6) * s * 2.35, 0, 2),
          toes((j - 1.6) * s * 2.35, 0, 7 - j * 0.9),
          j ? 1.3 : 2,
          j ? 1.1 : 1.75,
          face,
          shoe.right,
          5,
        );

      const thigh = section(knee, root, right);
      const shin = section(ankle, knee, shoe.right);
      seam();
      loft(
        thigh.right,
        thigh.forward,
        [
          [add(knee, thigh.up, -8), 10, 10, 0.12],
          [knee, 14.4, 14, 0.17],
          [lerp(knee, root, 0.55), 15.2, 15, 0.18],
          [root, 12, 13, 0.1],
          [pt(s * 7, 10, 0), 8.8, 10],
        ],
        hakama,
        16,
      );
      loft(
        shin.right,
        shin.forward,
        [
          [add(ankle, shin.up, 4), 16, 16, 0.22],
          [add(ankle, shin.up, 7), 16.2, 16, 0.22],
          [lerp(ankle, knee, 0.6), 15.6, 14, 0.17],
          [knee, 14, 13, 0.16],
          [add(knee, shin.up, 6), 10, 9, 0.07],
        ],
        hakama,
        16,
      );
      const sleeve = section(elbow, shoulder, right);
      const cuff = section(wrist, elbow, right);
      seam();
      bulb(shoulder, basis, 8.6, 8.4, 9, jacket, 10);
      loft(
        sleeve.right,
        sleeve.forward,
        [
          [add(elbow, sleeve.up, -5), 7.6, 7.4],
          [elbow, 9.3, 9.8, 0.08],
          [lerp(elbow, shoulder, 0.22), 9, 9.6, 0.15],
          [lerp(elbow, shoulder, 0.72), 10.4, 10.8, 0.04],
          [shoulder, 8.6, 8.9],
          [add(shoulder, sleeve.up, 4.7), 6.5, 6],
        ],
        jacket,
        12,
      );
      tube(lerp(elbow, wrist, 0.3), wrist, 5.3, 3.4, face, right);
      loft(
        cuff.right,
        cuff.forward,
        [
          [lerp(wrist, elbow, 0.35), 8.8, 8.4, 0.05],
          [lerp(wrist, elbow, 0.53), 8, 8, 0.1],
          [elbow, 9, 9.3, 0.12],
          [add(elbow, cuff.up, 5), 7, 8],
        ],
        jacket,
        12,
      );
      tube(
        lerp(wrist, elbow, 0.3),
        lerp(wrist, elbow, 0.38),
        8.7,
        8.9,
        collar,
        right,
        10,
      );
      seam();
      // As the free arm receives the fall, turn the back of the hand up.
      // The thumb stays on the inside on either side of the mirrored pose.
      const flat = arms[i].flat ?? 0;
      const hand = section(
        wrist,
        palm,
        flat ? lerp(right, unit(cross(sub(palm, wrist), up)), flat) : right,
      );
      tube(wrist, palm, 3.5, 4.3, face, hand.right);
      bulb(palm, hand, 4.6, 4.8, 2.9 + 1.6 * flat, face, 8);
      const contactSide = pose.ukeSide;
      const target =
        i === contactSide
          ? partner
            ? pose.t.arms[pose.toriSide]
            : pose.u.arms[i]
          : arms[i].sleeve
            ? pose.u.arms[contactSide]
            : null;
      fingers(pen, arms[i], s, hand, face, target);
    }

    seam();
    loft(
      skull.right,
      skull.forward,
      [
        [at(0, -11, 4), 5, 5],
        [at(0, -7, 2), 8, 8],
        [at(0, 0, 0), 9.2, 10.2],
        [at(0, 6, 0), 9, 10],
        [at(0, 10, 0), 6, 7],
      ],
      face,
      12,
    );
    for (const s of [-1, 1]) {
      bulb(at(s * 8.8, -1, 0), skull, 1.8, 3.4, 2.4, face, 6);
      tube(at(s * 1.6, 1, 10.1), at(s * 6.9, 2, 7.4), 0.84, 1.15, line);
      tube(at(s * 2.6, -0.6, 10.1), at(s * 5.7, -0.6, 8.9), 0.86, 1, glint);
      tube(at(s * 3.4, -1, 10.4), at(s * 3.4, 0.4, 10.4), 1.15, 0.85, line);
      tube(at(s * 4, -3, 9.4), at(s * 7, -2.5, 7.5), 0.55, 0.55, blush);
    }
    tube(at(0, 0.5, 9), at(0, -3.3, 11.7), 1.2, 1.8, face);
    tube(at(-2, -6.3, 10.4), at(2, -6.3, 10.4), 0.6, 0.6, blush);
    loft(
      skull.right,
      skull.forward,
      [
        [at(0, -7, -5.1), 8, 6],
        [at(0, 1, -3.3), 10.1, 8.8],
        [at(0, 5, 0.3), 10.8, 11.6],
        [at(0, 10, 0.4), 9.2, 10.1],
        [at(0, 13, -1), 5.4, 6],
      ],
      hair,
      12,
    );
    for (const s of [-1, 1]) {
      tube(at(s * 8, 6, 5), at(s * 8, -2, 4.6), 3.2, 1.1, hair);
      tube(at(s * 7, 6, 7), at(s * 4, 3.2, 10), 3.1, 0.24, hair);
    }
    if (partner) {
      for (let k = -2; k <= 2; k++)
        tube(
          at(k * 3, 7, 5),
          at(k * 3 + 3, 13 - Math.abs(k), -1),
          3.7,
          0.45,
          hair,
        );
      for (const s of [-1, 1])
        tube(at(s * 8, -3, 4), at(s * 2, -10, 8), 1.4, 2.7, hair);
      bulb(at(0, -10, 7), skull, 5.6, 3.1, 3, hair, 8);
    } else {
      tube(at(5, 7, 8), at(-5, 1.8, 10), 3.2, 0.1, hair);
      tube(at(8, 3, 7), at(7, -4, 6), 1.8, 0.55, hair);
      bulb(at(0, 8, -11), skull, 7.2, 6.8, 7.4, hair);
      tube(at(0, 4, -8), at(0, 7, -10), 6.3, 6.2, silk);
      // Two loose ends signal the motion of the head, also when seeking.
      for (const s of [-1, 1]) {
        let a = at(0, 5, -12);
        for (let j = 1; j <= 6; j++) {
          const wave = Math.sin(pose.frame * 0.19 + j * 0.72 + s);
          const b = at(
            s * j * 0.84,
            4 - j * (s > 0 ? 1.7 : 2.5) + wave * j * 0.42,
            -12 - j * (s > 0 ? 3.7 : 2.7),
          );
          tube(a, b, 1.35, 1.05, silk, skull.right, 6);
          a = b;
        }
      }
    }
  }
  return { draw };
})();
