"use strict";
Maai.ikkyo = (() => {
  const {
    track,
    add,
    mul,
    sub,
    lerp,
    norm,
    unit,
    bend,
    reflect,
    up,
    clamp,
    ramp,
    direction,
    body,
    plantKnee,
    plantElbow,
    extendLeg,
    foot,
    arm,
  } = Maai.rig;
  const fps = 30,
    last = 324;
  // start, representative frame for review, name and a question for the instructor
  const markers = (rows) =>
    rows.map(([start, mark, name, note]) => ({ start, mark, name, note }));
  const phases = markers([
    [0, 0, "Kamae", "¿Cómo ves la guardia y la distancia inicial?"],
    [15, 37, "Katatedori", "¿Se cierra la mano sobre la muñeca adecuada?"],
    [43, 58, "Irimi", "¿El atemi de la mano libre dirige la atención de uke?"],
    [
      65,
      75,
      "Kuzushi",
      "¿El corte desequilibra hacia delante sin soltar el agarre?",
    ],
    [83, 99, "Ikkyo", "¿La cadera guía el giro al elevar y bajar el codo?"],
    [112, 134, "Descenso", "¿Cuándo reciben el peso la mano y las rodillas?"],
    [154, 173, "Osae", "¿Dónde quedan la muñeca, el codo y las rodillas?"],
    [195, 266, "Zanshin", "¿Hay espacio y atención al soltar y levantarse?"],
  ]);

  const aiPhases = markers([
    [0, 0, "Kamae", "¿Adelantan ambos el pie del mismo lado?"],
    [15, 37, "Katatedori", "¿Cómo ves el agarre cruzado de la muñeca?"],
    [43, 58, "Irimi", "¿Entra tori al elevar la mano que recibe el agarre?"],
    [65, 75, "Kuzushi", "¿Acompaña la mano libre al codo en el desequilibrio?"],
    [83, 99, "Ikkyo", "¿Cómo guía la cadera el giro y el descenso del brazo?"],
    [
      103,
      114,
      "Irimi II",
      "¿Entra tori con la pierna de atrás y todo el cuerpo?",
    ],
    [
      126,
      134,
      "Control",
      "¿Queda tori erguido con ambas manos a la altura de la cadera?",
    ],
    [
      140,
      151,
      "Descenso",
      "¿Cómo lleva tori a uke al suelo sin soltar muñeca ni codo?",
    ],
    [165, 173, "Osae", phases[6].note],
    [195, 266, "Zanshin", phases[7].note],
  ]);

  // Frames in which a closed grasp precedes the prepared entry.
  const entry = { start: 33, end: phases[2].start };
  // Finger closure and sleeve travel start before two surfaces meet.
  // Show contacts only when the corresponding joints are also close,
  // including the brief interval when both wrists are held.
  function contacts({ t, u, toriSide, ukeSide, ai, grip, hold, control }) {
    const target = u.arms[ukeSide],
      wristHand = t.arms[ukeSide],
      elbowHand = t.arms[1 - ukeSide];
    return {
      toriWrist:
        grip >= 0.5 &&
        (!ai || hold < 0.5) &&
        norm(sub(target.palm, t.arms[toriSide].wrist)) <= 7,
      ukeWrist: hold >= 0.5 && norm(sub(wristHand.palm, target.wrist)) <= 7,
      ukeElbow:
        (!ai &&
          grip >= 0.5 &&
          norm(sub(wristHand.palm, target.elbow)) <= 12.5) ||
        (control >= 0.1 && norm(sub(elbowHand.palm, target.elbow)) <= 12.5),
    };
  }

  // Once uke turns, author the rests in the new frame of reference.
  // a = across the shoulders, b = towards the head, relative to uke's
  // pelvis on the mat. The approach is written in world coordinates.
  const forward = direction(-60),
    right = direction(30);
  function ground(a, b) {
    const [x, , z] = add(add([85, 0, -55], right, a), forward, b);
    return [x, z];
  }
  function rest(t, a, h, b, ...angles) {
    const [x, z] = ground(a, b);
    return [t, x, h, z, ...angles];
  }
  function step(t, a, b, ...angles) {
    return [t, ...ground(a, b), ...angles];
  }

  const toriKnee = rest(0, -37, 10, 25).slice(1);
  const ukeKnee = rest(0, 19, 10, -43).slice(1);
  // Uke pivots over the knee on the free side during the second irimi.
  const supportKnee = rest(0, 17.33, 8.75, -43.26).slice(1);

  // Ai hanmi is authored left to left so both entries end on the same
  // controlled arm. The default review reflects it to a right-handed grip.
  // Replace only the indicated keys, then interpolate the whole track once.
  // This keeps a single arc through the turn and into the shared pin.
  function approach(aiKeys, keys) {
    const gyaku = track(keys);
    const same = track([
      ...keys.filter(([f]) => f < aiKeys[0][0]),
      ...aiKeys,
      ...keys.filter(([f]) => f > aiKeys.at(-1)[0]),
    ]);
    return (f, ai) => (ai ? same : gyaku)(f);
  }
  const aiEntry = {
    tori: [
      [0, -65, 88, 0, 24, 3, 0, -24, 3],
      [37, -64, 86, 0, 23, 4, 0, -23, 6],
      [48, -58, 81, 3, 18, 6, 0, -19, 8],
      [60, -39, 79, 10, 5, 7, 0, -10, 5],
      [75, -30, 85, 9, 1, 6, -3, -9, 0],
      [86, -26, 83, 6, -8, 8, -2, -4, 7],
      [96, -13, 82, -5, -21, 8, 0, 0, 5],
      // The hips follow the passing foot. Finish upright, then kneel.
      rest(105, -57, 80, -75, -43, 6, 0, -1, 22),
      rest(116, -58, 78, -50, -52, 4, 0, -1, 30),
      rest(124, -58, 79, -32, -57, 2, 0, 0, 33),
      rest(130, -58, 81, -24, -60, 0, 0, 0, 35),
      rest(139, -58, 81, -24, -60, 0, 0, 0, 35),
      rest(146, -57, 67, -16, -60, 15, 0, 0, 40),
      rest(156, -57, 44, -12, -60, 39, 0, 0, 51),
      rest(168, -57, 30, -12, -60, 46, 0, 0, 53),
    ],
    uke: [
      [43, 51, 86, 0, 203, 5, 0, -23, 5],
      [58, 51, 86, 0, 205, 2, 1, -22, 3],
      [75, 56, 87, -2, 210, -5, 10, -22, -4],
      [86, 57, 85, -8, 222, -1, 10, -19, 4],
      [96, 60, 82, -17, 242, 10, 9, -17, 15],
      rest(105, -1, 77, -39, 278, 33, 5, -4, 30),
      rest(116, 0, 65, -35, 294, 63, 3, 0, 51),
      rest(124, 0, 55, -34, 300, 88, 0, 0, 72),
      // The hip travels around the same knee while uke folds to the mat.
      rest(130, 0, 51, -33.42, 300, 94, 0, 0, 82),
      rest(139, 0, 51, -33.42, 300, 94, 0, 0, 82),
      rest(142, 0, 50.35, -31.12, 300, 94, 0, 0, 84),
      rest(146, 0, 46, -21, 300, 94, 0, 0, 85),
      rest(151, 0, 37, -10.35, 300, 93, 0, 0, 86),
      rest(156, 0, 26, -3.45, 300, 92, 0, 0, 88),
      rest(161, 0, 16, -0.5, 300, 91, 0, 0, 90),
      rest(167, 0, 12, 0, 300, 90, 0, 0, 90),
    ],
    leadFoot: [
      [0, -45, -11, 0, 0, 0],
      [60, -45, -11, 0, 0, 0],
      [69, -33, -18, -24, 8, 6],
      [79, -21, -25, -44, 0, 0],
      [111, -21, -25, -44, 0, 0],
      [120, -21, -25, -44, 24, 0],
      step(125, -74, -61, -55, 16, 6),
      step(130, -70, -51, -60, 0, 0),
      step(139, -70, -51, -60, 0, 0),
      step(146, -70, -51, -60, 38, 0),
      step(155, -70, -51, -60, 114, 0),
      step(165, -70, -51, -60, 176, 0),
    ],
    rearFoot: [
      [0, -95, 11, 53, 0, 0],
      [42, -95, 11, 53, 0, 0],
      [51, -51, 28, 21, 8, 7],
      [60, -9, 28, 0, 0, 0],
      [81, -9, 28, 0, 0, 0],
      [94, -9, 28, -34, 0, 0],
      [100, -11, 12, -51, 15, 4],
      step(110, -45, -52, -57, 10, 7),
      step(120, -44, 2, -60, 0, 0),
      step(141, -44, 2, -60, 0, 0),
      step(148, -44, -23, -60, 40, 5),
      step(155, -44, -51, -60, 123, 0),
      step(162, -44, -51, -60, 157, 0),
      step(168, -44, -51, -60, 176, 0),
    ],
    raisedFoot: [
      [110, 32, 14, 300, 82, 0],
      [116, 32, 14, 300, 100, 0],
      step(123, -12, -98, 300, 103, 6),
      step(132, -13, -119, 300, 175, 12),
      step(139, -13, -119, 300, 175, 0),
      step(163, -13, -120, 300, 176, 0),
    ],
    supportingFoot: [
      [98, 89, -45, 287, 0, 0],
      step(103, 14, -28, 294, 43, 4),
      step(108, 17, -66, 298, 80, 7),
      step(113, 15, -104, 300, 134, 3),
      step(116, 13, -120, 300, 176, 0),
      step(150, 13, -120, 300, 176, 0),
    ],
    palm: [
      [33, -13, 107, 3],
      [42, -13, 107, 3],
      [58, 0, 130, 5],
      [75, 7, 148, 4],
      [86, 10, 142, -1],
      [97, 15, 126, -17],
      rest(108, -62, 104, -32),
      rest(117, -72, 88, -13),
      rest(130, -74.7, 77, 6),
      rest(139, -74.7, 77, 6),
      rest(146, -77, 59, 25),
      rest(157, -80, 23, 49),
      rest(168, -82, 6, 56),
    ],
    elbow: [
      [0, 0, -1, 0.3],
      [37, 0, -1, 0.3],
      [55, 0, -0.55, 1],
      [72, 0, 0.7, 1],
      [86, 0, 0.95, 0.8],
      [96, 0.15, 1, 0.6],
      [103, 0.3, 1, 0.25],
      [115, 0, 1, 0.4],
      [124, 0, 0.51, 1],
      [130, 0, 0.26, 1],
      [139, 0, 0.26, 1],
      [158, 0, 0.12, 1],
    ],
    freePalm: [
      rest(110, 17, 60, 37),
      rest(116, 20, 38, 50),
      rest(121, 24, 16, 59),
      rest(126, 28, 4.5, 62),
      rest(150, 28, 4.5, 62),
      rest(165, 27, 5, 70),
    ],
  };

  // Pelvis, facing, inclination, shoulder roll, gaze and head inclination.
  const tori = approach(aiEntry.tori, [
    [0, -70, 88, 0, -24, 3, 0, 24, 3],
    [16, -70, 87, 0, -24, 3, 0, 24, 3],
    [37, -69, 86, 0, -23, 4, 0, 23, 6],
    [45, -63, 83, 2, -14, 5, 0, 12, 10],
    [57, -38, 74, 10, 4, 12, 0, -13, 1],
    [66, -30, 80, 10, 5, 12, 0, -13, 13],
    [77, -29, 76, 8, 3, 17, -2, -10, 30],
    [86, -26, 77, 6, -6, 14, -2, -4, 24],
    [96, -13, 82, -5, -21, 8, 0, 0, 5],
    [110, 5, 76, -31, -53, 19, 3, -2, 31],
    rest(120, -57, 72, -39, -57, 34, 3, 0, 40),
    rest(131, -57, 59, -23, -60, 45, 2, 0, 50),
    rest(143, -57, 44, -14, -60, 49, 1, 0, 54),
    rest(157, -57, 30, -12, -60, 47, 0, 0, 51),
    rest(169, -57, 30, -12, -60, 46, 0, 0, 53),
    rest(187, -57, 30, -12, -60, 46, 0, 0, 53),
    rest(197, -57, 31, -12, -60, 31, 0, 9, 40),
    rest(209, -57, 39, -4, -60, 7, 0, 25, 22),
    rest(213, -56, 47, 4, -60, 6, 0, 29, 22),
    rest(218, -53, 52, 14, -60, 6, 0, 34, 23),
    rest(228, -50, 53, 17, -58, 8, 0, 41, 20),
    rest(237, -55, 52, 23, -53, 11, 0, 47, 15),
    rest(244, -67, 61, 24, -34, 17, 0, 40, 17),
    rest(256, -82, 82, 7, 4, 6, 0, 20, 16),
    rest(270, -96, 86, -10, 8, 4, 0, 16, 12),
    rest(287, -112, 82, -23, 8, 3, 0, 20, 6),
    rest(304, -127, 87, -35, 6, 3, 0, 24, 3),
    rest(last, -127, 88, -35, 6, 3, 0, 24, 3),
  ]);
  const uke = approach(aiEntry.uke, [
    [0, 101, 88, 0, 202, 3, 0, -22, 3],
    [13, 101, 87, 0, 202, 3, 0, -22, 3],
    [26, 71, 79, 0, 202, 5, -2, -22, 7],
    [34, 50, 82, 0, 203, 6, -2, -23, 8],
    [43, 51, 86, 0, 203, 5, 0, -23, 5],
    [57, 48, 85, 0, 203, 5, 0, -19, 3],
    [65, 50, 86, 0, 203, 2, 0, -20, 7],
    [77, 45, 80, 0, 205, 24, 5, -18, 30],
    [86, 47, 80, -4, 213, 23, 6, -16, 29],
    [96, 58, 83, -17, 242, 7, 9, -17, 12],
    [110, 73, 71, -34, 290, 51, 5, 0, 38],
    [121, 79, 56, -48, 298, 65, 4, 0, 52],
    rest(134, 0, 33, -1, 300, 75, 3, 0, 68),
    rest(146, 0, 16, 0, 300, 86, 1, 0, 82),
    rest(155, 0, 12, 0, 300, 90, 0, 0, 90),
    rest(195, 0, 12, 0, 300, 90, 0, 0, 90),
    rest(207, 0, 18, -1.5, 300, 78, 0, 0, 56),
    rest(223, 0, 39, -11, 300, 60, 0, 0, 46),
    rest(237, 0, 45, -18, 300, 34, 0, -15, 29),
    rest(248, 4, 50, -31, 295, 8, 0, -43, 14),
    rest(255, 7, 51, -33, 293, 8, 0, -51, 13),
    rest(264, 5, 51, -30, 278, 14, 0, -49, 10),
    rest(270, 7, 63, -30, 254, 17, 0, -37, 10),
    rest(281, 17, 82, -36, 229, 6, 0, -20, 7),
    rest(300, 34, 87, -35, 232, 3, 0, -22, 3),
    rest(last, 34, 88, -35, 232, 3, 0, -22, 3),
  ]);

  // Flat ankle position, foot direction, heel angle and floor clearance.
  const tFeet = [
    approach(aiEntry.leadFoot, [
      [0, -95, -11, -53, 0, 0],
      [53, -95, -11, -53, 0, 0],
      [65, -56, -19, -34, 10, 7],
      [79, -21, -25, -44, 0, 0],
      [114, -21, -25, -44, 0, 0],
      [121, 5, -54, -52, 18, 6],
      step(128, -70, -51, -60, 0, 0),
      step(135, -70, -51, -60, 55, 0),
      step(155, -70, -51, -60, 176, 0),
      step(201, -70, -51, -60, 176, 0),
      step(217, -70, -32, -60, 90, 0),
      step(218, -70, -32, -60, 90, 0),
      step(229, -71, 15, -41, 33, 11),
      step(237, -63, 39, -7, 0, 0),
      step(249, -63, 39, -7, 0, 0),
      step(258, -63, 39, 17, 0, 0),
      step(270, -95, 20, 3, 10, 7),
      step(283, -152, -24, -21, 0, 0),
    ]),
    approach(aiEntry.rearFoot, [
      [0, -45, 11, 0, 0, 0],
      [42, -45, 11, 0, 0, 0],
      [48, -24, 27, 6, 4, 4],
      [53, -9, 28, 0, 0, 0],
      [81, -9, 28, 0, 0, 0],
      [90, -9, 28, -34, 0, 0],
      [98, -11, -6, -53, 18, 8],
      step(114, -44, -51, -60, 0, 0),
      step(121, -44, -51, -60, 0, 0),
      step(136, -44, -51, -60, 90, 0),
      step(155, -44, -51, -60, 176, 0),
      step(201, -44, -51, -60, 176, 0),
      step(217, -44, -32, -60, 90, 0),
      step(243, -44, -32, -60, 90, 0),
      step(251, -79, -8, 3, 24, 6),
      step(258, -84, -21, 30, 0, 0),
      step(283, -84, -21, 30, 0, 0),
      step(293, -94, -37, 30, 8, 6),
      step(302, -102, -46, 30, 0, 0),
    ]),
  ];
  const uFeet = [
    approach(aiEntry.raisedFoot, [
      [0, 76, 11, 180, 0, 0],
      [11, 76, 11, 180, 0, 0],
      [18, 47, 14, 180, 0, 6],
      [26, 32, 14, 180, 0, 0],
      [75, 32, 14, 180, 0, 0],
      [96, 32, 14, 275, 0, 0],
      [110, 32, 14, 300, 82, 0],
      [130, 32, 14, 300, 100, 0],
      step(141, -13, -118, 300, 155, 4),
      step(150, -13, -120, 300, 176, 0),
      step(223, -13, -120, 300, 176, 0),
      step(239, -13, -102, 300, 96, 0),
      step(242, -13, -102, 300, 96, 0),
      step(254, -9, -53, 271, 35, 12),
      step(263, -12, -34, 210, 0, 0),
      step(284, -12, -34, 210, 0, 0),
      step(292, 0, -46, 210, 10, 5),
      step(300, 9, -46, 210, 0, 0),
    ]),
    approach(aiEntry.supportingFoot, [
      [0, 126, -11, 230, 0, 0],
      [18, 126, -11, 230, 0, 0],
      [26, 126, -11, 230, 25, 0],
      [34, 103, -13, 230, 16, 5],
      [42, 78, -11, 230, 0, 0],
      [78, 78, -11, 230, 0, 0],
      [87, 86, -30, 260, 5, 7],
      [98, 89, -45, 287, 0, 0],
      [106, 89, -45, 287, 0, 0],
      step(121, 23, -53, 296, 60, 8),
      step(134, 18, -100, 300, 115, 3),
      step(150, 13, -120, 300, 176, 0),
      step(223, 13, -120, 300, 176, 0),
      step(240, 13, -102, 300, 96, 0),
      step(266, 13, -102, 300, 96, 0),
      step(275, 44, -64, 268, 37, 11),
      step(283, 59, -24, 261, 0, 0),
    ]),
  ];

  // The receiving arm leads the whole phrase. First, the palm closes on
  // tori's wrist. Then the wrist and elbow become the two shared targets.
  const contact = approach(aiEntry.palm, [
    [33, -19, 107, 15],
    [41, -19, 107, 15],
    [58, -5, 110, 15],
    [66, -5, 108, 15],
    [78, -8, 91, 13],
    [86, -5, 94, 8],
    [97, 21, 129, -14],
    [112, 23, 86, -85],
    rest(123, -76, 57, 40),
    rest(136, -79, 29, 52),
    rest(156, -82, 6, 56),
    rest(202, -82, 6, 56),
    rest(213, -50, 8, 60),
    rest(219, -29, 5, 50),
  ]);
  const pole = approach(aiEntry.elbow, [
    [0, 0, -1, 0.3],
    [38, 0, -1, 0.3],
    [58, 0, -0.55, 1],
    [78, 0, -0.8, 0.6],
    [86, 0, -0.6, 1],
    [96, 0.15, 0.6, 1],
    [103, 0.3, 1, 0.25],
    [116, 0, 1, 0.4],
    [148, 0, 0.12, 1],
    [200, 0, 0.12, 1],
    [209, -0.8, 0.69, 0.29],
    [217, -0.87, 0, -0.48],
    [225, -0.62, -0.5, 0.03],
    [239, 0, -1, 0.4],
  ]);
  const free = track([
    [0, 32, -40, 0],
    [33, 18, -53, 0],
    [66, 14, -55, 5],
    [80, 17, -52, 12],
    [99, 34, -44, 14],
    [119, 23, -42, 5],
    [145, 30, -15, 14],
    [163, 21, -10, 2],
    [215, 21, -10, 2],
    [249, 32, -45, 1],
    [295, 32, -40, 0],
  ]);
  // The free hand draws attention to the face, then cuts at elbow level.
  const atemi = track([
    [40, -34, 94, -15],
    [51, 2, 138, -7],
    [58, 20, 154, -4],
    [60, 20, 154, -4],
    [66, 19, 136, 12],
  ]);
  // Offset of tori's palm on the outside of the sleeve. The palm
  // passes from below uke's upper arm to the top as the elbow turns.
  const roll = approach(
    [
      [130, 0, 1, 0.4],
      [139, 0, 1, 0.4],
    ],
    [
      [57, -1, -0.5, 0.5],
      [75, -1, -0.8, 0.6],
      [89, -1, 0, 1],
      [103, -0.4, 0.6, 1],
      [128, 0, 1, 0.5],
      [153, 0, 1, 0],
    ],
  );
  const support = approach(aiEntry.freePalm, [
    rest(121, 33, 5, 46),
    rest(139, 33, 5, 46),
    rest(157, 27, 5, 70),
    rest(194, 27, 5, 70),
    rest(211, 32, 5, 47),
    rest(230, 32, 5, 47),
  ]);
  function guard(actor, i, [f, h, s]) {
    const { forward, right } = actor.basis;
    return add(
      add(add(actor.shoulders[i], unit([forward[0], 0, forward[2]]), f), up, h),
      right,
      i ? s : -s,
    );
  }
  // As uke's hand opens, tori turns around the forearm. Keep the two
  // palms on opposite sides of the contact instead of passing through it.
  const receive = track([
    [42, 0, -4, 0],
    [49, 2.1, -4, -3.3],
    [54, 3, -3, -4],
    [61, 3, -2, -4],
  ]);
  const take = track([
    [65, 3, 0, -4],
    [82, 2, 2, -4],
    [96, 0, 3, -4],
    [111, -3, 4, -2],
  ]);
  function pose(frame, mirror = false, ai = false) {
    const f = clamp(frame, 0, last);
    const reflected = ai ? !mirror : mirror;
    const t = body(
      tori(f, ai),
      tFeet.map((fn) => foot(fn(f, ai))),
    );
    const fall = ai ? ramp(f, 104, 128) * (1 - ramp(f, 139, 166)) : 0;
    const u = body(
      uke(f, ai),
      uFeet.map((fn) => foot(fn(f, ai))),
      72 *
        (ai ? ramp(f, 113, 144) : ramp(f, 126, 150)) *
        (1 - ramp(f, 196, 219)),
      44 * fall,
    );
    if (ai) {
      plantKnee(
        u.legs[1],
        supportKnee,
        ramp(f, 116, 130) * (1 - ramp(f, 158, 168)),
      );
      // Straighten the opposite leg behind the hip, clear of the mat.
      extendLeg(
        u.legs[0],
        mul(forward, -1),
        ramp(f, 116, 132) * (1 - ramp(f, 139, 165)),
      );
    }
    // Each partner brings the left foot forward over a planted right knee
    // before rising. Release the anchor as the weight reaches the sole.
    plantKnee(t.legs[1], toriKnee, ramp(f, 204, 216) * (1 - ramp(f, 237, 245)));
    plantKnee(u.legs[1], ukeKnee, ramp(f, 230, 238) * (1 - ramp(f, 263, 272)));
    const transfer = ramp(f, 56, 64);
    const grip = ramp(f, 30, 35) * (1 - (ai ? transfer : ramp(f, 86, 95)));
    const hold = (ai ? transfer : ramp(f, 80, 86)) * (1 - ramp(f, 187, 201));
    const control =
      (ai ? ramp(f, 43, 59) : ramp(f, 86, 101)) * (1 - ramp(f, 189, 204));
    const engaged = ramp(f, 22, 33) * (1 - ramp(f, 219, 241));
    const uPalm = lerp(guard(u, 0, [45, -30, -15]), contact(f, ai), engaged);
    const active = arm(u, 0, uPalm, pole(f, ai), grip);
    const flat = ai ? ramp(f, 115, 126) * (1 - ramp(f, 150, 167)) : 0;
    const hand = lerp(
      guard(u, 1, free(f)),
      support(f, ai),
      (ai ? ramp(f, 101, 110) : ramp(f, 107, 130)) * (1 - ramp(f, 218, 244)),
    );
    const supportArm = arm(
      u,
      1,
      hand,
      lerp(
        add(mul(u.basis.right, 0.65), [0, -1, 0.8]),
        add(right, forward, -0.5),
        (ai ? ramp(f, 111, 137) : ramp(f, 121, 147)) * (1 - ramp(f, 202, 230)),
      ),
      0,
      (ai ? flat : ramp(f, 121, 129) * (1 - ramp(f, 140, 152))) +
        ramp(f, 196, 209) * (1 - ramp(f, 217, 225)),
      // Ease from a bent wrist to a nearly horizontal palm on landing.
      add(forward, up, -0.32 + 0.23 * flat),
    );
    if (flat) {
      supportArm.flat = flat;
      plantElbow(
        supportArm,
        right,
        ramp(f, 128, 131) * (1 - ramp(f, 150, 165)),
      );
    }
    const direct = add(active.elbow, unit(roll(f, ai)), 11);
    const out = add(mul(t.basis.right, 0.55), [0, -1, 0]);
    const left = add(mul(t.basis.right, -0.55), [0, -1, 0]);
    // Once both controls are established, the free positions only
    // influence the release. Both variants return to the same guard.
    const crossed = ai && transfer < 1;
    const start = lerp(contact(33, crossed), active.palm, ramp(f, 32, 33));
    const connect = crossed ? add(start, receive(f)) : add(start, up, -4);
    const bent = bend(
      t.shoulders[crossed ? 0 : 1],
      connect,
      crossed ? left : out,
      32,
      27,
    );
    const palm = add(connect, unit(sub(connect, bent)), 7);
    let lead, guide;
    if (crossed) {
      // The receiving hand takes the same wrist as the other hand
      // reaches under the elbow. Both hands rise with the step.
      lead = guard(t, 1, [31, -41, 2]);
      guide = palm;
    } else {
      lead = palm;
      const strike = lerp(guard(t, 0, [31, -41, 2]), atemi(f), ramp(f, 37, 47));
      guide = lerp(strike, add(active.elbow, [-4, 10, -3]), ramp(f, 60, 70));
    }
    lead = lerp(lead, guard(t, 1, [46, -30, -6]), ramp(f, 163, 193));
    const catchPoint = add(active.wrist, ai ? take(f) : [-3, 4, -2]);
    guide = lerp(
      lerp(guide, guard(t, 0, [31, -41, 2]), ramp(f, 150, 180)),
      catchPoint,
      hold,
    );
    arm(t, 0, guide, left, hold);
    const elbowHand = arm(
      t,
      1,
      lerp(lead, direct, control),
      add(out, t.basis.right, 1.4 * ramp(f, 87, 98) * (1 - ramp(f, 104, 116))),
      0.5 * control,
    );
    // Cup the outside of the sleeve as the straightening arm comes down.
    if (ai && f > 99 && f < 168)
      elbowHand.sleeve = ramp(f, 99, 114) * (1 - ramp(f, 154, 168));
    return {
      t: reflected ? reflect(t) : t,
      u: reflected ? reflect(u) : u,
      toriSide: mirror ? 0 : 1,
      ukeSide: reflected ? 1 : 0,
      mirror,
      ai,
      frame: f,
      grip,
      hold,
      control,
    };
  }
  return { fps, last, phases, aiPhases, pose, entry, contacts };
})();
