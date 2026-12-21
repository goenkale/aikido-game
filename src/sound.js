"use strict";
Maai.instrument = function () {
  let audio,
    bus,
    buffer,
    beat = 0,
    next = 0;
  const tune = [
    0,
    7,
    9,
    14,
    12,
    9,
    7,
    null,
    -3,
    4,
    7,
    9,
    16,
    null,
    14,
    12,
    0,
    9,
    7,
    4,
    2,
    7,
    4,
    null,
    -5,
    2,
    4,
    7,
    9,
    4,
    2,
    null,
  ];
  const frequency = (note) => 220 * 2 ** (note / 12);
  function note(
    pitch,
    amp,
    duration,
    delay = 0,
    mode = "sine",
    attack = 0.009,
  ) {
    const start = audio.currentTime + delay;
    const o = audio.createOscillator(),
      gain = audio.createGain();
    o.type = mode;
    o.frequency.value = frequency(pitch);
    o.connect(gain);
    gain.connect(bus);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(amp, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    o.start(start);
    o.stop(start + duration + 0.01);
  }
  function pluck(pitch, volume = 1, delay = 0) {
    note(pitch, 0.118 * volume, 1.9, delay, "triangle");
    note(pitch + 12, 0.043 * volume, 0.8, delay);
    note(pitch + 19.08, 0.018 * volume, 0.36, delay);
  }
  function surf(volume, freq, length, attack) {
    const noise = audio.createBufferSource(),
      filter = audio.createBiquadFilter(),
      gain = audio.createGain();
    noise.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = 0.74;
    const t = audio.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    noise.start(t);
    noise.stop(t + length);
  }
  function start(enabled) {
    if (!enabled) return;
    try {
      if (!audio) {
        const Synth = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Synth) return;
        audio = new Synth();
        bus = audio.createGain();
        bus.gain.value = 0.62;
        bus.connect(audio.destination);
        buffer = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++)
          samples[i] = Math.random() * 2 - 1;
      }
      if (audio.state === "suspended") audio.resume().catch(() => {});
    } catch {
      audio = null;
    }
  }
  function play(id, count) {
    if (!audio) return;
    switch (id) {
      case "mute":
      case "unmute":
        bus.gain.setTargetAtTime(
          id === "mute" ? 0 : 0.62,
          audio.currentTime,
          0.015,
        );
        break;
      case "move":
        pluck(12, 0.38);
        break;
      case "select":
        pluck(7, 0.6);
        pluck(14, 0.48, 0.07);
        break;
      case "bell":
        note(0, 0.35, 3.8);
        note(19.09, 0.12, 2.4);
        note(24.1, 0.07, 1.3);
        break;
      case "near":
        note(14, 0.09, 0.38);
        break;
      case "align":
        note(21, 0.12, 0.43);
        break;
      case "brake":
        pluck(7, 0.55);
        pluck(2, 0.5, 0.19);
        break;
      case "surge":
        pluck(7, 0.55);
        pluck(14, 0.58, 0.07);
        break;
      case "turn":
        surf(0.24, 630, 0.87, 0.15);
        note(-12, 0.14, 0.53);
        break;
      case "pivot":
        surf(0.16, 870, 0.62, 0.19);
        pluck(2, 0.64);
        break;
      case "carry":
        pluck(9, 0.65);
        break;
      case "bloom":
        pluck(14, 0.78);
        pluck(21, 0.58, 0.09);
        break;
      case "undo":
        pluck(9, 0.44);
        pluck(4, 0.42, 0.055);
        break;
      case "roll":
        surf(0.18, 780, 0.94, 0.32);
        note(-5, 0.076, 0.7);
        break;
      case "land":
        surf(0.11, 175, 0.28, 0.018);
        note(-17, 0.13, 0.34);
        pluck(12, 0.46, 0.025);
        break;
      case "miss":
        surf(0.12, 128, 0.5, 0.03);
        note(-17, 0.17, 0.46);
        note(-24, 0.11, 0.46, 0.1);
        break;
      case "lit":
      case "crane": {
        const n = [0, 2, 4, 7, 9, 12][(count - 1) % 6];
        pluck(n);
        pluck(n + 7, 0.8, 0.085);
        note(n + 12, 0.125, 1.65, 0.16);
        if (id === "crane") note(n + 24, 0.076, 1.8, 0.26);
        break;
      }
      case "final":
        [-12, 0, 7, 9, 14, 19, 24].forEach((n, i) => pluck(n, 1, i * 0.13));
        break;
    }
  }
  function music(data, playing) {
    if (
      !audio ||
      audio.state !== "running" ||
      !data.sound ||
      audio.currentTime < next
    )
      return;
    next = audio.currentTime + (playing ? 0.82 : 1.04);
    const k = beat % tune.length;
    if (k % 4 === 0) {
      note(tune[k] - 12, 0.059, 3.6, 0.01, "sine", 0.26);
      surf(0.064, 440, 4.3, 0.75);
    }
    if (tune[k] !== null) pluck(tune[k], playing ? 0.21 : 0.35);
    beat++;
  }
  return { start, play, music };
};
