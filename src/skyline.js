import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alloy } from './materials.js';

// Local coordinates keep the windows fixed to the buildings when the glass turns.
// Fade to the average light level as individual floors become sub-pixel.
function facade(steel = false) {
  return new T.ShaderMaterial({
    uniforms: { steel: { value: steel } },
    vertexShader: /* glsl */ `
      varying vec3 p, N;
      void main() {
        p = position;
        N = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 p, N;
      uniform bool steel;
      void main() {
        vec3 n = normalize(N);
        vec3 cells = p * (steel ? vec3(91.,105.,91.) : vec3(80.,70.,80.));
        float pixel = max(fwidth(cells.y), .001);
        float fade = smoothstep(.36, 1.4, pixel);
        float pane = abs(fract(cells.y) - .5);
        vec3 room = fract(floor(cells) * vec3(.1031,.103,.0973));
        room += dot(room,room.yzx+33.33);
        float seed = fract((room.x + room.y) * room.z);
        float lights = mix(smoothstep(.62,.71,seed),.33,fade);
        float glass = 1. - smoothstep(.18,.31,pane);
        float reflection = pow(clamp(.5-.45*n.x+.3*n.z,0.,1.),4.);
        vec3 blue = vec3(.041,.08,.144) + vec3(.12,.235,.31)*reflection;
        vec3 edge = vec3(.55,.355,.18) + vec3(.45,.42,.39)*reflection;
        vec3 windows = blue + lights * vec3(.92,.63,.255);
        vec3 c = mix(blue,windows,mix(glass,.55,fade));
        if (steel) {
          edge += vec3(.28,.34,.4);
          c = mix(edge, windows, mix(glass,.49,fade));
        } else {
          c += edge*.3*mix(smoothstep(.43,.495,pane),.085,fade);
        }
        gl_FragColor = vec4(c*(.65+.35*smoothstep(.09,.33,p.y)),1.);
      }`,
  });
}

export function makeSkyline() {
  const city = new T.Group();
  city.name = 'Kuala Lumpur';
  const gold = alloy([1.18, 1.2, 1.13]);
  const silver = alloy([1.17, 1.46, 1.92]);
  const dark = alloy([0.095, 0.19, 0.375]);
  const lit = new T.MeshBasicMaterial({ color: 0xffdf91 });
  const office = facade(),
    steel = facade(true);
  const batches = new Map();

  function add(material, geometry) {
    if (!batches.has(material)) batches.set(material, []);
    batches.get(material).push(geometry);
  }
  function box(material, x, y, z, w, h, d, angle = 0) {
    add(material, new T.BoxGeometry(w, h, d).rotateY(angle).translate(x, y, z));
  }
  function drum(material, x, z, bottom, top, r, rt = r, sides = 24) {
    const geo = new T.CylinderGeometry(rt, r, top - bottom, sides);
    add(material, geo.translate(x, (top + bottom) / 2, z));
  }
  function strut(material, a, b, r) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const geo = new T.CylinderGeometry(r, r, start.distanceTo(end), 6, 1, true);
    geo.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), end.sub(start).normalize()),
    );
    geo.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    add(material, geo);
  }
  function turned(material, x, z, profile, sides = 24) {
    const path = profile.map(([y, r]) => new T.Vector2(r, y));
    add(material, new T.LatheGeometry(path, sides).translate(x, 0, z));
  }

  // Machined plinth, with a stepped rim and a recessed row of lamps.
  drum(dark, 0, 0, 0, 0.078, 0.864, 0.883, 80);
  turned(
    gold,
    0,
    0,
    [
      [0, 0.865],
      [0.009, 0.898],
      [0.022, 0.905],
      [0.027, 0.872],
    ],
    80,
  );
  turned(
    gold,
    0,
    0,
    [
      [0.057, 0.88],
      [0.067, 0.916],
      [0.076, 0.91],
      [0.084, 0.868],
      [0.084, 0],
    ],
    80,
  );
  drum(dark, 0, 0, 0.083, 0.09, 0.842, 0.838, 80);
  for (let i = 0; i < 64; i++) {
    const a = (2 * Math.PI * i) / 64;
    box(
      i % 4 ? gold : lit,
      0.88 * Math.sin(a),
      0.043,
      0.88 * Math.cos(a),
      0.012,
      0.017,
      0.012,
      a + Math.PI / 4,
    );
  }

  // Two interlocking squares with a shallow rounded lobe between each point.
  // The scaled copies of that floor plate form the setbacks and sunshades.
  function star(material, x, low, high, radius) {
    const geo = new T.CylinderGeometry(radius, radius, high - low, 48);
    const points = geo.attributes.position;
    const pattern = [1, 0.86, 0.91, 0.93, 0.91, 0.86];
    for (let i = 0; i < points.count; i++) {
      const a = Math.atan2(points.getX(i), points.getZ(i));
      const k = pattern[(Math.round((a * 24) / Math.PI) + 48) % 6];
      points.setX(i, points.getX(i) * k);
      points.setZ(i, points.getZ(i) * k);
    }
    geo.computeVertexNormals();
    add(material, geo.translate(x, (high + low) / 2, 0));
  }
  const towers = [
    [0.09, 0.36, 0.095],
    [0.36, 0.521, 0.092],
    [0.521, 0.659, 0.083],
    [0.659, 0.755, 0.073],
    [0.755, 0.827, 0.062],
    [0.827, 0.879, 0.052],
    [0.879, 0.914, 0.042],
  ];
  for (const side of [-1, 1]) {
    const x = side * 0.158;
    for (const [bottom, top, r] of towers) {
      star(steel, x, bottom, top, r);
      star(silver, x, top - 0.009, top, r + 0.005);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        drum(silver, x + r * Math.sin(a), r * Math.cos(a), bottom, top, 0.003, 0.003, 6);
      }
    }
    // Cylindrical annexes on the outer shoulders.
    const shoulder = side * 0.241;
    drum(steel, shoulder, -0.026, 0.09, 0.56, 0.047);
    drum(silver, shoulder, -0.026, 0.55, 0.575, 0.052, 0.045);
    drum(steel, shoulder, -0.026, 0.575, 0.606, 0.033);
    drum(gold, shoulder, -0.026, 0.606, 0.614, 0.037, 0.026);
    turned(silver, x, 0, [
      [0.914, 0.034],
      [0.942, 0.034],
      [0.946, 0.039],
      [0.951, 0.039],
      [0.956, 0.027],
      [0.965, 0.023],
      [0.97, 0.03],
      [0.975, 0.03],
      [0.984, 0.016],
      [0.99, 0.02],
      [0.996, 0.02],
      [1.001, 0.009],
      [1.068, 0.003],
    ]);
    drum(lit, x, 0, 1.062, 1.075, 0.005, 0.001, 10);
    for (const z of [-0.013, 0.013])
      strut(silver, [side * 0.106, 0.327, z], [side * 0.016, 0.451, z], 0.005);
  }
  box(silver, 0, 0.45, 0, 0.19, 0.007, 0.047);
  box(office, 0, 0.46, 0, 0.19, 0.013, 0.042);
  box(lit, 0, 0.468, 0, 0.19, 0.004, 0.043);
  box(silver, 0, 0.472, 0, 0.19, 0.005, 0.049);

  // Menara Kuala Lumpur. The observation pod sits on a long tapered shaft.
  const kl = -0.475,
    kz = -0.09;
  turned(gold, kl, kz, [
    [0.085, 0.064],
    [0.22, 0.038],
    [0.508, 0.021],
    [0.518, 0.029],
    [0.53, 0.03],
    [0.561, 0.07],
    [0.567, 0.074],
    [0.574, 0.074],
    [0.577, 0.063],
  ]);
  drum(office, kl, kz, 0.574, 0.604, 0.065, 0.073);
  drum(lit, kl, kz, 0.585, 0.59, 0.07);
  turned(silver, kl, kz, [
    [0.604, 0.077],
    [0.61, 0.079],
    [0.617, 0.055],
    [0.623, 0.055],
    [0.633, 0.029],
    [0.653, 0.029],
    [0.661, 0.014],
    [0.72, 0.011],
    [0.728, 0.006],
    [0.797, 0.003],
  ]);
  drum(lit, kl, kz, 0.792, 0.804, 0.005, 0.001, 10);

  // Merdeka's folded glass planes meet at the off-centre spire.
  const mx = 0.44,
    mz = -0.19;
  const tip = [mx + 0.033, 0.699, mz - 0.026];
  const facets = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const corner = (angle, h, r) => [mx + Math.sin(angle) * r, h, mz + Math.cos(angle) * r];
    const base = corner(a, 0.09, 0.08);
    const nextBase = corner(a + Math.PI / 3, 0.09, 0.08);
    const top = corner(a, 0.492 + 0.095 * Math.sin(a), 0.071);
    const nextTop = corner(a + Math.PI / 3, 0.492 + 0.095 * Math.sin(a + Math.PI / 3), 0.071);
    facets.push(
      ...base,
      ...nextBase,
      ...top,
      ...nextBase,
      ...nextTop,
      ...top,
      ...top,
      ...nextTop,
      ...tip,
    );
    strut(gold, base, top, 0.003);
    strut(silver, top, tip, 0.003);
    strut(gold, top, nextTop, 0.002);
  }
  const crystal = new T.BufferGeometry();
  crystal.setAttribute('position', new T.Float32BufferAttribute(facets, 3));
  crystal.computeVertexNormals();
  add(office, crystal);
  drum(silver, tip[0], tip[2], 0.674, 0.874, 0.01, 0.002, 12);
  drum(lit, tip[0], tip[2], 0.869, 0.881, 0.005, 0.001, 10);

  // Staggered depth leaves the gap beneath the bridge visible from the front.
  function block(x, z, w, h, angle) {
    const d = w * 0.8;
    box(office, x, (h + 0.08) / 2, z, w, h - 0.08, d, angle);
    box(gold, x, h, z, w + 0.008, 0.009, d + 0.008, angle);
    box(dark, x, h + 0.014, z, w * 0.67, 0.018, d * 0.65, angle);
    box(gold, x, h + 0.025, z, w * 0.72, 0.004, d * 0.7, angle);
  }
  for (const side of [-1, 1]) {
    for (const [x, z, w, h] of [
      [0.104, -0.54, 0.136, 0.205],
      [0.29, -0.48, 0.14, 0.32],
      [0.349, -0.25, 0.094, 0.443],
      [0.571, -0.34, 0.108, 0.486],
      [0.664, -0.16, 0.148, 0.373],
      [0.766, 0.024, 0.091, 0.248],
      [0.632, 0.204, 0.137, 0.31],
      [0.55, 0.38, 0.106, 0.235],
      [0.4, 0.262, 0.105, 0.265],
      [0.327, 0.077, 0.084, 0.371],
      [0.253, 0.37, 0.124, 0.284],
      [0.102, 0.55, 0.087, 0.168],
      [0.308, 0.58, 0.098, 0.196],
      [0.416, 0.53, 0.107, 0.159],
      [0.548, 0.111, 0.07, 0.213],
    ]) {
      block(x * side, z, w, h + side * 0.026 * Math.sin(41 * x), side * (x + 0.04));
    }
  }
  // Merge by finish. Non-indexed custom facets carry no UVs, and none of these
  // finishes needs UVs, so keep only positions and normals in the final buffers.
  for (const [finish, parts] of batches) {
    for (const part of parts) {
      part.deleteAttribute('uv');
      if (!part.index) part.setIndex(Array.from({ length: part.attributes.position.count }, (_, i) => i));
    }
    city.add(new T.Mesh(mergeGeometries(parts), finish));
  }
  return city;
}
