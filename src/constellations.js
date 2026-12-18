// Coordinates in Bayer's original 1280 × 920 plates. The same projection
// positions the engraving, the tracing and the interactive project stars.
// Pin slots are reused on each page, independent of the project count.
export const plates = {
  pegasus: {
    centre: [615, 437],
    scale: 1.12,
    gain: 1.22,
    stars: [
      [303, 480],
      [380, 351],
      [352, 349],
      [409, 240],
      [441, 192],
      [601, 212],
      [694, 424],
      [685, 617],
      [712, 632],
      [793, 661],
      [736, 752],
      [449, 786],
      [996, 282],
      [979, 505],
      [592, 405],
      [562, 390],
    ],
    trace: [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      [6, 12],
      [6, 13],
      [6, 14, 15],
    ],
    projects: [6, 0, 9],
  },
  leo: {
    centre: [631, 393],
    scale: 1.13,
    gain: 1.18,
    stars: [
      [298, 203],
      [518, 148],
      [770, 264],
      [811, 197],
      [943, 189],
      [959, 246],
      [809, 353],
      [769, 451],
      [386, 325],
    ],
    trace: [
      [0, 1, 2, 3, 4, 5],
      [2, 6, 7, 8, 0],
    ],
    projects: [0, 7, 4],
  },
  cygnus: {
    centre: [593, 452],
    scale: 1.08,
    stars: [
      [503, 408],
      [593, 474],
      [714, 526],
      [861, 608],
      [667, 153],
      [667, 332],
      [549, 619],
      [460, 718],
    ],
    trace: [
      [0, 1, 2, 3],
      [4, 5, 1, 6, 7],
    ],
    projects: [0, 3, 4],
  },
  delphinus: {
    centre: [806, 466],
    scale: 1.48,
    gain: 1.6,
    stars: [
      [684, 342],
      [756, 332],
      [796, 380],
      [699, 378],
      [887, 504],
    ],
    trace: [
      [0, 1, 2, 3, 0],
      [2, 4],
    ],
    projects: [0, 4],
  },
  'ursa-major': {
    centre: [624, 435],
    scale: 1.08,
    gain: 1.28,
    stars: [
      [271, 169],
      [395, 126],
      [451, 167],
      [525, 216],
      [529, 300],
      [658, 334],
      [700, 249],
      [840, 529],
      [927, 625],
    ],
    trace: [
      [0, 1, 2, 3, 4, 5, 6, 3],
      [5, 7, 8],
    ],
    projects: [0, 6, 8],
  },
};

export function chartPoints({ centre, scale, stars }) {
  return stars.map(([x, y]) => [600 + (x - centre[0]) * scale, 500 + (y - centre[1]) * scale]);
}

// Render the ink as light on the same night sky as the mechanical scenes.
// Only the static plate is rasterised. Its interactive stars stay in the DOM.
export function drawPlate(canvas, image, plate) {
  const { centre, scale, gain = 1 } = plate;
  const w = (canvas.width = 1200);
  const h = (canvas.height = 1000);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(image, 600 - centre[0] * scale, 500 - centre[1] * scale, 1280 * scale, 920 * scale);
  const pixels = ctx.getImageData(0, 0, w, h);
  const rgba = pixels.data;
  // Preserve fine cross-hatching while suppressing the uneven paper tone.
  const ink = new Uint8ClampedArray(w * h);
  for (let i = 0; i < ink.length; i++) ink[i] = rgba[i * 4 + 1];
  for (let y = 0; y < h; y++) {
    const sy = centre[1] + (y - 500) / scale;
    const fade = y < 5 || y >= h - 5 ? 0 : Math.max(0, Math.min(1, (sy - 36) / 68, (878 - sy) / 68));
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const r = (x - 600) / 597,
        t = (y - 500) / 512;
      const vignette = Math.min(1, Math.max(0, (1 - r * r - t * t) * 3.2));
      if (!fade || !vignette || x < 5 || x >= w - 5) {
        rgba[4 * i + 3] = 0;
        continue;
      }
      const local = (ink[i - 5] + ink[i + 5] + ink[i - 5 * w] + ink[i + 5 * w]) / 4;
      const line = Math.max(0, (210 - ink[i]) * 1.33 + (local - ink[i]) * 2.05);
      rgba[4 * i] = 255;
      rgba[4 * i + 1] = 191 + line * 0.14;
      rgba[4 * i + 2] = 105 + line * 0.28;
      rgba[4 * i + 3] = Math.min(239, line * gain) * fade * vignette;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.translate(600, 500);
  const tau = 2 * Math.PI;
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#efcb894f';
  for (const r of [411, 430, 438]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.stroke();
  }
  for (let j = 0; j < 360; ++j) {
    ctx.rotate(tau / 360);
    ctx.fillStyle = j % 5 ? '#efcb894f' : '#ffe4aa99';
    ctx.fillRect(-0.8, 413, 1.6, j % 15 === 0 ? 16 : j % 5 === 0 ? 11 : 5);
    if (j % 45 === 0) {
      ctx.save();
      ctx.translate(0, 434);
      ctx.rotate(tau / 8);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  }
  ctx.save();
  ctx.rotate(-0.485);
  ctx.scale(1, 0.5);
  for (const r of [596, 613]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, tau);
    ctx.stroke();
  }
  ctx.restore();
  let seed = 1603;
  for (let i = 0; i < 720; i++) {
    seed = (seed * 16807) % 2147483647;
    const a = (tau * seed) / 2147483647;
    seed = (seed * 16807) % 2147483647;
    const r = Math.sqrt(seed / 2147483647);
    const x = 594 * r * Math.sin(a),
      y = 497 * r * Math.cos(a);
    const size = i % 19 ? 1.45 : 3;
    ctx.fillStyle = i % 3 ? '#b2daff9e' : '#ffda96ae';
    ctx.fillRect(x, y, size, size);
  }
}
