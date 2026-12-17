import * as T from 'three';
import { bake, bead, disc, gold, group, hoop, lapis, mesh, pale, shadow, tau } from './clockwork.js';
import { stationery } from './materials.js';

function edge(parent, points, thickness, finish) {
  const line = new T.CurvePath();
  for (let i = 1; i < points.length; i++) {
    line.add(new T.LineCurve3(new T.Vector3(...points[i - 1]), new T.Vector3(...points[i])));
  }
  mesh(parent, new T.TubeGeometry(line, 2 * (points.length - 1), thickness, 6), finish);
}

function seal(parent) {
  const stamp = group(parent, 0, -0.105, 0.165);
  const bezel = group(stamp);
  disc(bezel, 0.448, 0.072, shadow);
  disc(bezel, 0.407, 0.071, gold, 0, 0, 0.029);
  disc(bezel, 0.353, 0.06, lapis, 0, 0, 0.043);
  for (const [r, t, z] of [
    [0.438, 0.013, 0.035],
    [0.373, 0.022, 0.064],
    [0.335, 0.006, 0.073],
    [0.302, 0.004, 0.075],
  ]) {
    hoop(bezel, r, t, pale, 0, 0, z);
  }
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72;
    bead(bezel, 0.014, gold, 0.409 * Math.cos(a), 0.409 * Math.sin(a), 0.058);
    const notch = mesh(
      bezel,
      new T.BoxGeometry(i % 6 ? 0.006 : 0.011, i % 6 ? 0.014 : 0.026, 0.009),
      pale,
      -0.319 * Math.sin(a),
      0.319 * Math.cos(a),
      0.075,
    );
    notch.rotation.z = a;
  }
  const ring = hoop(bezel, 0.277, 0.006, pale, 0, 0, 0.104);
  ring.scale.y = 0.2;
  ring.rotation.z = 0.33;
  bake(bezel);

  // The outlines of the W and its star follow the portfolio's own seal.svg.
  const mark = group(stamp, -0.245, 0.169, 0.075);
  mark.scale.set(0.0061, -0.0061, 0.0061);
  const w = new T.Shape();
  w.moveTo(1, 10);
  for (const point of [
    [21, 10],
    [21, 11.3],
    [16, 12.5],
    [29, 43],
    [37, 24],
    [32, 12.5],
    [27.3, 11.3],
    [27.3, 10],
    [47.8, 10],
    [47.8, 11.3],
    [40.9, 12.5],
    [54, 43.4],
    [65, 15.5],
    [65, 12.5],
    [58.8, 11.3],
    [58.8, 10],
    [74.8, 10],
    [74.8, 11.3],
    [68.5, 13.3],
    [52.6, 52],
    [51.2, 52],
    [38, 26.6],
    [27, 52],
    [25.6, 52],
    [8, 12.6],
    [1, 11.3],
  ])
    w.lineTo(...point);
  w.closePath();
  const star = new T.Shape();
  star.moveTo(53, 0);
  star.quadraticCurveTo(53, 8, 60, 8);
  star.quadraticCurveTo(53, 8, 53, 16);
  star.quadraticCurveTo(53, 8, 46, 8);
  star.quadraticCurveTo(53, 8, 53, 0);
  mesh(
    mark,
    new T.ExtrudeGeometry([w, star], {
      depth: 3.5,
      bevelSize: 0.55,
      bevelThickness: 0.7,
      bevelSegments: 2,
    }),
    pale,
  );
  return stamp;
}

function card() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d');
  const wash = ctx.createLinearGradient(0, 0, 0, 576);
  wash.addColorStop(0, '#fff7e7');
  wash.addColorStop(0.45, '#efd6a9');
  wash.addColorStop(1, '#8c6538');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1024, 576);
  ctx.strokeStyle = '#a47b42';
  ctx.lineWidth = 2;
  ctx.strokeRect(21, 21, 982, 534);
  ctx.strokeRect(29, 29, 966, 518);
  ctx.fillStyle = '#1b2e4a';
  ctx.font = 'italic 94px Cormorant, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Dear Jia Sen,', 512, 207);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map });
}

export function buildLetter() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(25, 1.25, 0.1, 24);
  const envelope = group(scene);
  const lid = group(envelope, 0, 1.1, 0.096);
  const flap = group(lid, 0, -1.1);
  const panels = [0, 1, 2].map(stationery);
  function fold(parent, points, index, z) {
    const outline = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    mesh(parent, new T.ShapeGeometry(outline), panels[index], 0, 0, z);
  }
  mesh(envelope, new T.BoxGeometry(3.72, 2.2, 0.06), panels[0], 0, 0, -0.06);
  const paper = mesh(envelope, new T.PlaneGeometry(3.5, 2.1), card());
  const base = group(envelope);
  const trim = group(flap);
  for (const s of [-1, 1]) {
    const x = 1.86 * s;
    fold(
      envelope,
      [
        [x, -1.1],
        [x, 1.1],
        [0, -0.24],
        [0, -1.1],
      ],
      1,
      0.034,
    );
    edge(
      base,
      [
        [x, 1.1, 0.038],
        [x, -1.1, 0.038],
      ],
      0.012,
      gold,
    );
    edge(
      base,
      [
        [x, -1.1, 0.067],
        [0, 0.05, 0.067],
      ],
      0.009,
      pale,
    );
    edge(
      base,
      [
        [1.79 * s, -1.1, 0.067],
        [0, 0.003, 0.067],
      ],
      0.004,
      gold,
    );
    edge(
      trim,
      [
        [x, 1.1, 0.008],
        [0, -0.24, 0.008],
      ],
      0.012,
      gold,
    );
    edge(
      trim,
      [
        [1.78 * s, 1.1, 0.008],
        [0, -0.182, 0.008],
      ],
      0.005,
      pale,
    );
    for (const y of [1.03, -1.03]) {
      const corner = group(y > 0 ? trim : base, s * 1.79, y, y > 0 ? 0.014 : 0.074);
      const sign = Math.sign(y);
      edge(
        corner,
        [
          [0, -sign * 0.1, 0],
          [0, 0, 0],
          [-s * 0.23, 0, 0],
        ],
        0.011,
        pale,
      );
      bead(corner, 0.028, pale);
    }
  }
  fold(
    envelope,
    [
      [-1.86, -1.1],
      [0, 0.05],
      [1.86, -1.1],
    ],
    0,
    0.062,
  );
  fold(
    flap,
    [
      [-1.86, 1.1],
      [1.86, 1.1],
      [0, -0.24],
    ],
    2,
    0,
  );
  edge(
    base,
    [
      [-1.86, -1.1, 0.06],
      [1.86, -1.1, 0.06],
    ],
    0.014,
    gold,
  );
  edge(
    trim,
    [
      [-1.86, 1.1, 0],
      [1.86, 1.1, 0],
    ],
    0.014,
    pale,
  );
  bake(trim);
  bake(base);
  paper.name = 'Letter';
  lid.name = 'Flap';
  const stamp = seal(envelope);
  stamp.name = 'Seal';
  function pose({ open = 0, px = 0, py = 0 }) {
    // Keep the paper tucked behind the fold until the hinge clears its path.
    const lift = T.MathUtils.smoothstep(open, 0.68, 1);
    const release = T.MathUtils.smoothstep(open, 0, 0.24);
    camera.position.z = 9.15 + open * 0.55;
    // Lower the hinge as the flap swings over the top of the envelope.
    envelope.position.y = -0.55 * T.MathUtils.smoothstep(open, 0.17, 0.64) + 0.12 * lift;
    envelope.rotation.set(-0.13 + 0.14 * py, -0.16 - 0.25 * px, 0.127 * (1 - open) + 0.04 * px, 'ZXY');
    const hinge = T.MathUtils.smoothstep(open, 0.24, 0.85);
    lid.rotation.x = -4.01 * hinge;
    lid.position.z = 0.096 - 0.132 * hinge;
    paper.position.y = lift;
    stamp.rotation.z = -(release - lift) * 1.1;
    stamp.position.y = -0.105 - 0.61 * release + 0.51 * lift;
    for (const panel of panels) panel.uniforms.sealY.value = stamp.position.y;
  }
  pose({});
  return { scene, camera, pose };
}
