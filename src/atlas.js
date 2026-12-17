import * as T from 'three';
import {
  add,
  bake,
  bead,
  disc,
  gold,
  group,
  hoop,
  lapis,
  lathe,
  mesh,
  pale,
  polarDial,
  rod,
  shadow,
  tau,
} from './clockwork.js';
import { engraving, lunar, porcelain, shimmer } from './materials.js';

const halfWidth = 1.92;
const halfHeight = 1.2;
const radius = 0.096;
const chartScale = 0.93;

// Both spindles use the same turned profile as the columns of the hourglass.
function spindle(parent) {
  const roller = group(parent);
  rod(roller, radius, 2.53, shadow);
  for (let j = 0; j < 14; j++) {
    const a = (j * tau) / 14;
    rod(roller, 0.014, 2.46, gold, 0.088 * Math.sin(a), 0, 0.088 * Math.cos(a));
  }
  for (const side of [-1, 1]) {
    const cap = group(roller, 0, side * 1.2);
    cap.rotation.z = side < 0 ? Math.PI : 0;
    lathe(
      cap,
      [
        [0.087, 0],
        [0.116, 0.014],
        [0.13, 0.038],
        [0.129, 0.058],
        [0.097, 0.076],
        [0.091, 0.127],
        [0.138, 0.14],
        [0.14, 0.16],
        [0.099, 0.178],
        [0.074, 0.195],
        [0.045, 0.235],
        [0.04, 0.29],
        [0.05, 0.316],
        [0.008, 0.411],
        [0, 0.42],
      ],
      gold,
    );
    rod(cap, 0.102, 0.064, lapis, 0, 0.105);
    for (const [y, r] of [
      [0.018, 0.121],
      [0.06, 0.129],
      [0.134, 0.111],
      [0.16, 0.133],
      [0.305, 0.048],
    ]) {
      hoop(cap, r, 0.009, pale, 0, y).rotation.x = Math.PI / 2;
    }
    bead(cap, 0.068, lapis, 0, 0.25).scale.y = 1.29;
    for (let j = 0; j < 10; ++j) {
      const a = (j * tau) / 10;
      bead(cap, 0.014, pale, 0.102 * Math.sin(a), 0.101, 0.102 * Math.cos(a));
    }
  }
  return bake(roller);
}

// The strip feeds onto the cylinders. Its UVs stay fixed to the original
// artwork, so winding the scroll crops it without squeezing any text.
function scroll(parent, textures) {
  const assembly = group(parent, 0, 0, 0.19);
  assembly.scale.setScalar(chartScale);
  const rollers = [spindle(assembly), spindle(assembly)];
  const borders = group(assembly);
  for (const s of [-1, 1]) {
    mesh(borders, new T.BoxGeometry(2, 0.061, 0.027), lapis, 0, s * 1.227, -0.015);
    for (const h of [1.204, 1.25]) rod(borders, 0.008, 2, pale, 0, s * h).rotation.z = Math.PI / 2;
    for (let i = -20; i <= 20; i++) {
      const tick = mesh(
        borders,
        new T.BoxGeometry(0.005, i % 5 ? 0.012 : 0.029, 0.006),
        gold,
        i / 21,
        s * 1.228,
      );
      if (i % 5 === 0) tick.rotation.z = Math.PI / 4;
    }
  }
  bake(borders);

  const geometry = new T.PlaneGeometry(halfWidth * 2, halfHeight * 2, 40, 1);
  const coordinates = geometry.attributes.uv.array.slice();
  const shade = [];
  for (let i = 0; i < coordinates.length; i += 2) {
    const edge = Math.abs(2 * coordinates[i] - 1);
    const light = 1 - 0.38 * Math.pow(edge, 22);
    shade.push(light, light, light);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(shade, 3));
  const image = mesh(
    assembly,
    geometry,
    new T.MeshBasicMaterial({ map: textures[0], vertexColors: true }),
  );
  image.name = 'Project chart';
  const rolls = [-1, 1].map((s) => {
    const curl = new T.CylinderGeometry(
      radius + 0.005,
      radius + 0.005,
      halfHeight * 2,
      24,
      1,
      true,
      s < 0 ? -Math.PI / 2 : 0,
      Math.PI / 2,
    );
    const edge = group(assembly);
    mesh(edge, curl, lapis);
    rod(edge, 0.007, halfHeight * 2, pale, 0, 0, radius + 0.005);
    rod(edge, 0.006, halfHeight * 2, gold, s * 0.065, 0, radius * 0.83);
    return bake(edge);
  });
  let lastWidth;
  return (unrolled, index) => {
    const span = 0.056 + (halfWidth - 0.056) * unrolled;
    if (span !== lastWidth) {
      const uv = geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setX(i, 0.5 + ((coordinates[i * 2] - 0.5) * span) / halfWidth);
      uv.needsUpdate = true;
      rolls.forEach((part, i) => {
        const side = 2 * i - 1;
        part.position.set(side * span, 0, -radius - 0.005);
        rollers[i].position.set(side * (span + radius * 2 + 0.007), 0, -radius - 0.005);
        rollers[i].rotation.y = (side * (halfWidth - span)) / radius;
      });
      borders.scale.x = span + radius * 1.67;
      image.scale.x = span / halfWidth;
      lastWidth = span;
    }
    image.material.map = textures[index];
    const source = textures[index].image;
    const ratio = (source.naturalWidth || source.width) / (source.naturalHeight || source.height);
    assembly.scale.y = chartScale * (1.6 / ratio);
  };
}

// A faceted compass rose is visible on the back of the dial during a turn.
function rose(parent) {
  for (let j = 0; j < 16; ++j) {
    const spoke = group(parent);
    spoke.rotation.z = (j * tau) / 16;
    const length = j % 2 ? 0.54 : j % 4 ? 0.9 : 1.28;
    const width = j % 2 ? 0.085 : 0.13;
    for (const side of [-1, 1]) {
      const fin = new T.BufferGeometry();
      fin.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0, 0, 0.12, side * width, 0.35, 0, 0, length, 0.005, 0, 0.35, 0.16],
          3,
        ),
      );
      fin.setIndex(side > 0 ? [0, 1, 3, 1, 2, 3] : [0, 3, 1, 1, 3, 2]);
      fin.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
      fin.computeVertexNormals();
      mesh(spoke, fin, side > 0 ? pale : gold);
    }
  }
  disc(parent, 0.226, 0.064, gold, 0, 0, 0.137);
  bead(parent, 0.184, lapis, 0, 0, 0.138).scale.z = 0.57;
  hoop(parent, 0.174, 0.022, pale, 0, 0, 0.187);
  bead(parent, 0.053, pale, 0, 0, 0.244);
}

function celestialDial(parent) {
  const dial = group(parent, 0, 0, -0.29);
  const enamel = new T.MeshBasicMaterial({ color: 0x091a30 });
  const numerals = engraving(true);
  const scale = engraving();
  disc(dial, 1.723, 0.106, shadow);
  for (const side of [-1, 1]) {
    const face = group(dial, 0, 0, side * 0.056);
    if (side < 0) face.rotation.y = Math.PI;
    disc(face, 1.43, 0.035, enamel);
    polarDial(face, 1.497, 1.716, numerals, 0.018);
    polarDial(face, 1.401, 1.473, scale, 0.02);
    for (const [r, d] of [
      [0.33, 0.015],
      [0.665, 0.008],
      [1.105, 0.016],
      [1.148, 0.007],
      [1.36, 0.013],
      [1.397, 0.012],
      [1.489, 0.024],
      [1.723, 0.026],
      [1.787, 0.008],
    ]) {
      hoop(face, r, d, d > 0.014 ? gold : pale, 0, 0, 0.027);
    }
    for (let j = 0; j < 32; j++) {
      const spoke = group(face);
      spoke.rotation.z = (tau * j) / 32;
      rod(spoke, 0.003, 0.94, gold, 0, 0.88, 0.025);
      const ornament = hoop(spoke, 0.202, 0.005, pale, 0, 0.71, 0.033);
      ornament.scale.set(0.62, 2.79, 1);
      if (j % 2) bead(spoke, 0.027, pale, 0, 1.256, 0.041);
      else hoop(spoke, 0.045, 0.008, gold, 0, 1.261, 0.04);
    }
    if (side < 0) rose(group(face, 0, 0, 0.061));
  }
  for (let j = 0; j < 120; j++) {
    const a = (tau * j) / 120;
    const tooth = mesh(
      dial,
      new T.BoxGeometry(0.048, 0.072, 0.084),
      j % 5 ? gold : pale,
      1.746 * Math.sin(a),
      1.746 * Math.cos(a),
    );
    tooth.rotation.z = -a;
  }
  bake(dial);
  const spark = add(dial, shimmer(1.54, 0xffc46b, 0.95, true), 0, 0, -0.39);
  spark.name = 'Pole star';
  return dial;
}

// The same Earth and Moon that sit inside the hourglass ride the two ends of
// a tilted orbit. The chart passes in front of them at the project change.
function orbit(parent, [night, mask, moon]) {
  const path = group(parent, 0, 0, -0.71);
  const wire = group(path);
  const rx = 2.66;
  const ry = 1.55;
  for (const offset of [0, 0.075]) {
    const rim = hoop(wire, rx - offset, offset ? 0.006 : 0.013, offset ? pale : gold);
    rim.scale.y = (ry - offset) / (rx - offset);
  }
  for (let i = 0; i < 24; ++i) {
    const a = (tau * i) / 24;
    bead(wire, i % 3 ? 0.021 : 0.04, pale, rx * Math.cos(a), ry * Math.sin(a));
  }
  bake(wire);
  const earth = mesh(path, new T.SphereGeometry(0.279, 56, 32), porcelain(night, mask));
  earth.name = 'Orbiting Earth';
  const satellite = mesh(path, new T.SphereGeometry(0.192, 40, 24), lunar(moon));
  const aura = add(path, shimmer(1.56, 0x569eff, 0.88));
  const beacon = add(path, shimmer(0.59, 0xffca78, 0.92, true));
  return (turn, open, px, py) => {
    const recession = 1.69 * Math.abs(Math.sin(turn * Math.PI));
    path.position.z = -0.71 - recession;
    path.scale.setScalar(1 + recession / 10);
    path.rotation.z = 0.226 + px * 0.033;
    path.rotation.x = -0.06 + py * 0.09;
    const t = Math.PI * turn + 0.38 * (1 - open) + px * 0.032;
    const x = rx * Math.cos(t),
      y = ry * Math.sin(t);
    earth.position.set(x, y, 0);
    earth.rotation.set(0.1, -3.3 + tau * turn + 0.8 * px, -0.61);
    satellite.position.set(-x, -y, 0);
    satellite.rotation.y = -t;
    aura.position.set(x, y, -0.31);
    beacon.position.set(-x + 0.123 * Math.cos(t), -y + 0.134, 0.069);
  };
}

export function buildAtlas(textures, maps = []) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(24, 1.46, 0.1, 36);
  const frame = group(scene);
  const dial = celestialDial(frame);
  const unroll = scroll(frame, textures);
  const revolve = orbit(scene, maps);
  function pose({ open = 1, turn = 0, px = 0, py = 0 }) {
    const swivel = Math.abs(Math.sin(Math.PI * turn));
    const bias = (1 - Math.cos(Math.PI * turn)) / 2;
    const spread = open * (1 - T.MathUtils.smoothstep(swivel, 0, 0.98));
    const angle = turn * tau + (bias - 0.5) * 0.2;
    frame.position.x = -0.062 * (1 - bias);
    frame.rotation.set(
      -0.059 + 0.095 * py + 0.28 * (1 - open),
      angle + px * 0.145,
      -0.048 + 0.094 * bias + px * 0.023,
      'ZXY',
    );
    dial.rotation.z = tau * (0.25 * (1 - open) + 0.06 * Math.sin(turn * tau)) + px * 0.088;
    camera.position.z = 9.02 + 0.69 * swivel + 0.28 * Math.abs(py) + 0.25 * (1 - open);
    unroll(spread, Math.min(textures.length - 1, Math.round(turn)));
    revolve(turn, open, px, py);
  }
  pose({});
  return { scene, camera, pose };
}

// Reuse one WebGL context for the wide display and all inline article canvases.
export function mountAtlas(canvas, images, maps) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const textures = images.map((image) => {
    const texture = new T.Texture(image);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    gl.initTexture(texture);
    return texture;
  });
  const { camera, scene, pose } = buildAtlas(textures, maps);
  return (state, target = canvas) => {
    const w = Math.min(1800, Math.ceil(target.clientWidth * Math.min(2, devicePixelRatio)));
    if (!w) return;
    const h = Math.round(w / camera.aspect);
    if (canvas.width !== w || canvas.height !== h) gl.setSize(w, h, false);
    pose(state);
    gl.render(scene, camera);
    if (target !== canvas) {
      if (target.width !== w || target.height !== h) {
        target.width = w;
        target.height = h;
      }
      const context = target.getContext('2d');
      context.clearRect(0, 0, w, h);
      context.drawImage(canvas, 0, 0);
    }
  };
}
