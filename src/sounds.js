// Original, short mono sounds. Synthesize each timbre once, then reuse the buffer
// at different pitches. No audio downloads or continuously running oscillators.
export const sampleRate = 32000;
const tau = Math.PI * 2;
const durations = {
  wake: 1.6,
  compass: 0.55,
  glass: 1.72,
  wind: 1.24,
  shutter: 0.38,
  star: 0.66,
  constellation: 1.04,
  moon: 0.87,
  city: 1.23,
  tooth: 0.1,
  unfold: 0.89,
  fold: 0.46,
  seal: 0.36,
  tap: 0.15,
};

export function synthesize(cue) {
  const samples = new Float32Array(Math.ceil(sampleRate * durations[cue]));
  let seed = 1025;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // A struck object rings in several modes, each with its own decay.
  function ring(at, hz, level, decay, attack = 0.002) {
    const start = Math.round(at * sampleRate);
    const end = Math.min(samples.length - start, Math.ceil(decay * 7 * sampleRate));
    const step = (tau * hz) / sampleRate;
    const falloff = Math.exp(-1 / (decay * sampleRate));
    for (let i = 0; i < end; i++) {
      samples[start + i] += level * Math.min(1, i / (attack * sampleRate)) * Math.sin(i * step);
      level *= falloff;
    }
  }

  // Band-pass a short noise burst. A long attack gives a brush stroke,
  // while clusters of tiny bursts give the texture of fibres or sand.
  function brush(at, length, hz, level, attack = 0.38) {
    const start = Math.round(at * sampleRate);
    const n = Math.min(samples.length - start, Math.round(length * sampleRate));
    const angle = (tau * hz) / sampleRate;
    const alpha = Math.sin(angle) / 1.6;
    const a = (2 * Math.cos(angle)) / (1 + alpha);
    const b = (1 - alpha) / (1 + alpha);
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    for (let i = 0; i < n; i++) {
      const x = 2 * random() - 1;
      const y = (alpha / (1 + alpha)) * (x - x2) + a * y1 - b * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      const t = i / n;
      const envelope = Math.min(t / attack, (1 - t) / (1 - attack));
      samples[start + i] += level * envelope * envelope * y;
    }
  }

  function grains(at, length, count, hz, volume, size) {
    for (let i = 0; i < count; i++) {
      const t = random();
      brush(
        at + t * length,
        size * (0.25 + random()),
        hz * (0.55 + random()),
        volume * Math.sin(Math.PI * t) * (0.2 + random()),
        0.09,
      );
    }
  }
  function click(at, hz, volume) {
    brush(at, 0.018, 2600, volume, 0.07);
    ring(at, hz, volume * 0.73, 0.012, 0.0006);
    ring(at, hz * 2.74, volume * 0.29, 0.019, 0.0007);
  }
  function bell(at, hz, level) {
    ring(at, hz, level, 0.29, 0.008);
    ring(at, hz * 2.006, level * 0.31, 0.18, 0.004);
    ring(at, hz * 4.19, level * 0.13, 0.065);
  }

  switch (cue) {
    case 'wake':
      bell(0, 440, 0.056);
      bell(0.145, 659.25, 0.033);
      ring(0.17, 880, 0.02, 0.28, 0.08);
      break;
    case 'compass':
      click(0, 490, 0.036);
      ring(0.01, 440, 0.038, 0.105, 0.006);
      ring(0.025, 1320, 0.009, 0.071);
      break;
    case 'glass':
      click(0, 585, 0.064);
      bell(0.018, 293.66, 0.067);
      ring(0.02, 878, 0.024, 0.24);
      brush(0.25, 0.94, 1600, 0.027, 0.55);
      grains(0.39, 0.93, 530, 4100, 0.024, 0.004);
      bell(0.79, 587.33, 0.033);
      click(1.33, 480, 0.035);
      break;
    case 'wind':
      // The two rollers accelerate, fold away, then return to their stops.
      brush(0, 0.82, 410, 0.078, 0.65);
      brush(0.43, 0.72, 930, 0.046);
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        click(
          0.04 + 1.07 * (t + (0.55 * Math.sin(tau * t)) / tau),
          510 + 230 * t,
          0.024 + 0.014 * Math.cos(tau * t),
        );
      }
      ring(0.47, 220, 0.031, 0.22, 0.18);
      click(1.12, 294, 0.058);
      break;
    case 'shutter':
      click(0, 715, 0.074);
      brush(0.012, 0.19, 1250, 0.056);
      click(0.112, 398, 0.076);
      ring(0.116, 196, 0.031, 0.04);
      break;
    case 'constellation':
      brush(0, 0.47, 1250, 0.026);
      bell(0.005, 587.33, 0.032);
      bell(0.09, 880, 0.021);
      bell(0.214, 1174.66, 0.011);
      break;
    case 'star':
      bell(0, 880, 0.025);
      ring(0.05, 1318.51, 0.012, 0.11, 0.02);
      break;
    case 'moon':
      // A plucked tine on the armillary dial, with a wooden attack.
      click(0, 390, 0.043);
      ring(0.005, 293.66, 0.061, 0.177);
      ring(0.005, 587.33, 0.022, 0.078);
      ring(0.005, 1540, 0.016, 0.048);
      ring(0.045, 440, 0.017, 0.16, 0.05);
      break;
    case 'city':
      click(0.005, 256, 0.067);
      ring(0.012, 146.83, 0.078, 0.253, 0.012);
      ring(0.012, 293.66, 0.031, 0.24);
      ring(0.012, 351, 0.018, 0.13);
      ring(0.02, 661, 0.015, 0.18);
      for (const t of [0.21, 0.36, 0.46, 0.53, 0.59, 0.66, 0.77, 0.94])
        click(t, 420 + random() * 55, 0.027);
      click(1.06, 257, 0.054);
      break;
    case 'tooth':
      click(0.001, 630, 0.031);
      click(0.018, 385, 0.017);
      break;
    case 'unfold':
      // Release the seal, flex the flap, then slide the note out as it rises.
      click(0.016, 480, 0.057);
      brush(0.04, 0.25, 1230, 0.037);
      grains(0.09, 0.31, 42, 2900, 0.053, 0.012);
      brush(0.24, 0.3, 480, 0.109, 0.58);
      brush(0.33, 0.23, 1080, 0.051, 0.22);
      grains(0.32, 0.17, 28, 1850, 0.06, 0.028);
      brush(0.51, 0.34, 2650, 0.043, 0.4);
      brush(0.54, 0.25, 840, 0.054);
      grains(0.53, 0.24, 56, 3950, 0.026, 0.014);
      break;
    case 'fold':
      brush(0, 0.28, 2100, 0.032);
      grains(0.05, 0.24, 33, 2410, 0.044, 0.018);
      brush(0.17, 0.19, 520, 0.088, 0.6);
      click(0.32, 380, 0.035);
      break;
    case 'seal':
      brush(0, 0.13, 720, 0.105, 0.13);
      grains(0, 0.1, 18, 1760, 0.071, 0.013);
      click(0.052, 335, 0.089);
      ring(0.054, 154, 0.095, 0.037);
      ring(0.056, 1174.66, 0.013, 0.07);
      break;
    case 'tap':
      click(0, 585, 0.048);
      ring(0.016, 880, 0.019, 0.024);
      break;
    default:
      throw Error('Unknown sound ' + cue);
  }

  // Two very quiet, irregular reflections put the objects in the same room.
  const trim = { unfold: 1.65, fold: 1.6, wind: 1.4, seal: 0.75 }[cue] ?? 1;
  for (let i = samples.length - 1; i >= 0; i--) {
    if (i >= 547) samples[i] += 0.11 * samples[i - 547];
    if (i >= 997) samples[i] += 0.056 * samples[i - 997];
    samples[i] *= trim * Math.min(1, (samples.length - 1 - i) / 480);
  }
  return samples;
}
