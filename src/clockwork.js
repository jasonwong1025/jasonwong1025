import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alloy, engraving, shimmer } from './materials.js';

export const gold = alloy(),
  shadow = alloy([0.56, 0.46, 0.38]),
  pale = alloy([1.18, 1.25, 1.33]),
  lapis = alloy([0.12, 0.24, 0.52]);
const marks = engraving(),
  numbers = engraving(true);
export const tau = Math.PI * 2;
export function add(group, object, x = 0, y = 0, z = 0) {
  group.add(object);
  object.position.set(x, y, z);
  return object;
}
export function mesh(group, geometry, material, ...position) {
  return add(group, new T.Mesh(geometry, material), ...position);
}
export const group = (parent, ...coords) => add(parent, new T.Group(), ...coords);
export function bead(root, r, m, ...p) {
  return mesh(root, new T.SphereGeometry(r, 20, 12), m, ...p);
}
export function hoop(root, r, d, m, ...p) {
  return mesh(root, new T.TorusGeometry(r, d, 8, r > 1 ? 160 : 64), m, ...p);
}
export function rod(root, r, h, m, ...p) {
  return mesh(root, new T.CylinderGeometry(r, r, h, r > 0.5 ? 128 : 24), m, ...p);
}
export function disc(root, r, h, m, ...p) {
  const part = rod(root, r, h, m, ...p);
  part.rotation.x = Math.PI / 2;
  return part;
}
function spline(root, pts, r, m) {
  const path = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  return mesh(root, new T.TubeGeometry(path, Math.max(18, pts.length * 2), r, 6, false), m);
}
export function lathe(root, profile, m, x = 0, y = 0, z = 0) {
  return mesh(
    root,
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      48,
    ),
    m,
    x,
    y,
    z,
  );
}

// Bake repeated parts of each rigid assembly into one draw per finish.
export function bake(root) {
  root.updateMatrixWorld();
  const inverse = root.matrixWorld.clone().invert();
  const sets = new Map();
  root.traverse((node) => {
    if (!node.isMesh) return;
    const g = node.geometry;
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, node.matrixWorld));
    if (!sets.has(node.material)) sets.set(node.material, []);
    sets.get(node.material).push(g);
  });
  root.clear();
  for (const [finish, geos] of sets) {
    mesh(root, mergeGeometries(geos), finish);
    geos.forEach((g) => g.dispose());
  }
  return root;
}

function pillar(root, x) {
  const base = group(root, x);
  rod(base, 0.104, 4.16, shadow);
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14;
    rod(base, 0.024, 3.64, gold, 0.107 * Math.sin(a), 0, 0.107 * Math.cos(a));
  }
  for (const sign of [-1, 1]) {
    const end = group(base, 0, sign * 1.49);
    end.rotation.z = sign < 0 ? Math.PI : 0;
    lathe(
      end,
      [
        [0.12, 0],
        [0.156, 0.04],
        [0.156, 0.07],
        [0.13, 0.08],
        [0.14, 0.14],
        [0.21, 0.24],
        [0.155, 0.27],
        [0.196, 0.3],
        [0.195, 0.38],
        [0.25, 0.42],
        [0.25, 0.47],
        [0.21, 0.49],
        [0.16, 0.58],
      ],
      gold,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      const leaf = bead(end, 0.042, pale, 0.153 * Math.cos(a), 0.18, 0.153 * Math.sin(a));
      leaf.scale.y = 2.4;
      leaf.rotation.z = -Math.cos(a) * 0.45;
      leaf.rotation.x = Math.sin(a) * 0.45;
    }
    for (const [y, r] of [
      [-0.025, 0.143],
      [0.065, 0.154],
      [0.295, 0.202],
      [0.4, 0.232],
      [0.51, 0.18],
    ])
      hoop(end, r, 0.015, pale, 0, y).rotation.x = Math.PI / 2;
  }
  for (const y of [-0.38, 0.38]) {
    rod(base, 0.169, 0.14, shadow, 0, y);
    for (const dy of [-0.07, 0.07]) hoop(base, 0.178, 0.022, gold, 0, y + dy).rotation.x = Math.PI / 2;
  }
}

function scrollwork(parent, x, y, r, angle, mirror = 1) {
  const g = group(parent, x, y, 0.07);
  g.rotation.z = angle;
  const p = [];
  for (let j = 0; j <= 34; j++) {
    const a = j * 0.249;
    const rad = r * (1 - j / 38);
    p.push([mirror * rad * Math.cos(a), rad * Math.sin(a), 0.03 * Math.sin(a)]);
  }
  spline(g, p, r * 0.109, gold);
  for (let i = 1; i <= 7; i++) {
    const a = i * 0.45;
    const rad = r * (1 - i * 0.045);
    const leaf = bead(
      g,
      r * 0.13,
      i % 2 ? pale : gold,
      mirror * rad * Math.cos(a),
      rad * Math.sin(a),
      0.038,
    );
    leaf.scale.set(1.92, 0.75, 0.59);
    leaf.rotation.z = mirror * (a + 0.93);
  }
  bead(g, r * 0.19, pale, 0, 0, 0.042);
}

function crown(parent, sign) {
  const g = group(parent, 0, sign * 2.04);
  g.rotation.z = sign === 1 ? 0 : Math.PI;
  const stretcher = rod(g, 0.105, 3.32, shadow, 0, 0.075);
  stretcher.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    bead(g, 0.213, gold, s * 1.64, 0.061).scale.y = 0.55;
    bead(g, 0.095, pale, s * 1.64, 0.213);
    lathe(
      g,
      [
        [0, 0],
        [0.112, 0.075],
        [0.064, 0.1],
        [0.029, 0.15],
        [0, 0.255],
      ],
      gold,
      s * 1.64,
      0.24,
    );
    spline(
      g,
      [
        [s * 1.7, 0.07, 0],
        [s * 1.26, 0.29, 0],
        [s * 0.81, 0.39, 0],
        [s * 0.32, 0.63, 0],
        [0, 0.6, 0],
      ],
      0.063,
      gold,
    );
    spline(
      g,
      [
        [s * 1.68, 0.18, 0],
        [s * 1.22, 0.39, 0],
        [s * 0.83, 0.46, 0],
        [s * 0.38, 0.75, 0],
        [0, 0.72, 0],
      ],
      0.018,
      pale,
    );
    scrollwork(g, s * 1.21, 0.28, 0.197, -0.67 * s, s);
    scrollwork(g, s * 0.756, 0.45, 0.274, -0.41 * s, s);
    scrollwork(g, s * 0.49, 0.76, 0.159, -1.87 * s, s);
    for (let i = 0; i < 11; i++) {
      bead(g, 0.038, pale, s * (0.61 + i * 0.08), 0.6 - 0.024 * i, 0.056);
    }
  }
  if (sign < 0) {
    disc(g, 0.322, 0.126, shadow, 0, 0.415);
    hoop(g, 0.293, 0.032, pale, 0, 0.415, 0.07);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      const petal = bead(g, 0.045, gold, 0.185 * Math.cos(a), 0.415 + 0.185 * Math.sin(a), 0.08);
      petal.scale.x = 2.06;
      petal.rotation.z = a;
    }
    bead(g, 0.125, lapis, 0, 0.415, 0.11);
    hoop(g, 0.11, 0.023, pale, 0, 0.415, 0.174);
    lathe(
      g,
      [
        [0.01, 0],
        [0.1, 0.06],
        [0.11, 0.12],
        [0.04, 0.22],
        [0, 0.34],
      ],
      gold,
      0,
      0.638,
    );
  }
}

export function polarDial(root, inner, outer, m, z) {
  const face = new T.RingGeometry(inner, outer, 192, 1, Math.PI * 0.5);
  const uv = face.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - (i % 193) / 192, Math.floor(i / 193));
  mesh(root, face, m, 0, 0, z);
}

function gear(parent, x, y, r, z, teeth, spokes = 8) {
  const g = group(parent, x, y, z);
  const face = group(g);
  hoop(face, r * 0.89, r * 0.084, shadow);
  hoop(face, r * 0.928, r * 0.034, pale, 0, 0, 0.034);
  hoop(face, r * 0.81, r * 0.032, gold, 0, 0, 0.026);
  hoop(face, r * 0.7, r * 0.018, gold);
  polarDial(face, r * 0.83, r * 0.91, marks, r * 0.082);
  for (let i = 0; i < teeth; i++) {
    const a = (tau * i) / teeth;
    const tooth = mesh(
      face,
      new T.BoxGeometry(r * 0.114, (r * 3.65) / teeth, r * 0.118),
      gold,
      r * 0.951 * Math.cos(a),
      r * 0.951 * Math.sin(a),
    );
    tooth.rotation.z = a;
  }
  for (let i = 0; i < spokes; i++) {
    const a = (i * tau) / spokes;
    const spoke = group(face);
    spoke.rotation.z = a;
    rod(spoke, r * 0.039, r * 0.75, gold, 0, r * 0.47);
    const petal = hoop(spoke, r * 0.135, r * 0.0235, pale, 0, r * 0.468, 0);
    petal.scale.y = 1.87;
    bead(spoke, r * 0.058, pale, 0, r * 0.72, 0.04);
  }
  disc(face, r * 0.257, 0.096, gold);
  hoop(face, r * 0.213, 0.024, pale, 0, 0, 0.05);
  bead(face, r * 0.155, lapis, 0, 0, 0.068);
  bake(face);
  return g;
}

function timepiece(parent) {
  const g = group(parent, 0, 2.59, 0.21);
  const casework = group(g);
  disc(casework, 0.458, 0.167, shadow);
  disc(casework, 0.405, 0.189, new T.MeshBasicMaterial({ color: 0xecd5a3 }));
  hoop(casework, 0.437, 0.043, gold, 0, 0, 0.086);
  hoop(casework, 0.39, 0.017, pale, 0, 0, 0.102);
  polarDial(casework, 0.26, 0.38, numbers, 0.108);
  hoop(casework, 0.257, 0.01, shadow, 0, 0, 0.107);
  for (let i = 0; i < 44; i++) {
    const a = (i * tau) / 44;
    bead(casework, 0.021, pale, Math.cos(a) * 0.466, Math.sin(a) * 0.466, 0.09);
  }
  bead(casework, 0.04, gold, 0, 0, 0.155);
  bake(casework);
  const hands = [0.18, 0.247, 0.32].map((length, i) => {
    const hand = group(g, 0, 0, 0.12 + i * 0.009);
    const width = [0.021, 0.013, 0.006][i];
    mesh(
      hand,
      new T.CylinderGeometry(0.002, width, length * 1.26, 6),
      i === 2 ? shadow : lapis,
      0,
      length * 0.37,
    );
    return hand;
  });
  return (t) => {
    const s = t / 1000 + 8 * 3600;
    hands[0].rotation.z = (-tau * s) / 43200;
    hands[1].rotation.z = (-tau * s) / 3600;
    hands[2].rotation.z = (-tau * s) / 60;
  };
}

export function mechanism(parent, bulbs) {
  const frame = group(parent);
  const lids = group(bulbs);
  for (const s of [-1, 1]) {
    pillar(frame, s * 1.64);
    crown(frame, s);
    const end = group(lids, 0, s * 1.968);
    end.rotation.z = s === 1 ? 0 : Math.PI;
    lathe(
      end,
      [
        [0, 0.19],
        [1.05, 0.18],
        [1.18, 0.108],
        [1.176, 0.045],
        [1.08, 0.02],
        [1.07, 0],
      ],
      shadow,
    );
    mesh(end, new T.CylinderGeometry(1.182, 1.182, 0.115, 144, 1, true), marks, 0, 0.086);
    for (const [y, r, d] of [
      [-0.015, 1.09, 0.025],
      [0.018, 1.178, 0.028],
      [0.143, 1.186, 0.022],
      [0.179, 1.122, 0.018],
    ])
      hoop(end, r, d, gold, 0, y).rotation.x = Math.PI / 2;
    const shaft = group(frame);
    shaft.rotation.z = (-s * Math.PI) / 2;
    rod(shaft, 0.035, 1.54, gold, 0, 0.866);
    for (let j = 0; j < 6; j++) rod(shaft, 0.073 - j * 0.005, 0.048, pale, 0, 0.17 + j * 0.064);
    bead(shaft, 0.099, gold, 0, 1.067);
    rod(shaft, 0.072, 0.144, shadow, 0, 1.218);
    for (const j of [1.146, 1.29]) rod(shaft, 0.087, 0.032, gold, 0, j);
  }
  rod(lids, 0.114, 0.142, gold);
  for (const y of [-0.086, 0.086]) hoop(lids, 0.113, 0.018, pale, 0, y).rotation.x = Math.PI / 2;
  bake(frame);
  bake(lids);
  const wheels = [
    gear(parent, 1.72, 0.06, 0.604, 0.34, 48),
    gear(parent, 1.32, 0.747, 0.224, 0.33, 18, 6),
    gear(parent, -1.64, 0, 0.423, 0.33, 36),
    gear(parent, -1.998, 0.532, 0.24, 0.24, 21, 6),
  ];
  const ruby = bead(wheels[3], 0.131, alloy([1.03, 0.032, 0.047]), 0, 0, 0.081);
  hoop(wheels[3], 0.134, 0.021, pale, 0, 0, 0.106);
  add(ruby, shimmer(0.39, 0xff4319, 0.4), 0, 0, 0.138);
  const hands = timepiece(parent);
  return (angle, now) => {
    wheels[0].rotation.z = angle;
    wheels[1].rotation.z = (-angle * 48) / 18;
    wheels[2].rotation.z = -angle * 1.36;
    wheels[3].rotation.z = (angle * 1.36 * 36) / 21;
    hands(now);
  };
}
