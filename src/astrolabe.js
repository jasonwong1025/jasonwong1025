import * as T from 'three';
import { add, bake, gold, group, lapis, mesh, pale, shadow, tau } from './clockwork.js';
import { engraving, shimmer } from './materials.js';

// The red channel masks gold leaf. Green records the bright facets of the compass
// roses. Both follow the sphere's UVs so the inlay moves with the blue enamel.
function inlay() {
  const plate = document.createElement('canvas');
  plate.width = 2048;
  plate.height = 1024;
  const c = plate.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, plate.width, plate.height);
  c.strokeStyle = '#ff0000';
  for (let j = 0; j < 48; ++j) {
    const u = (plate.width * j) / 48;
    c.lineWidth = j % 2 ? 0.62 : 1.95;
    c.setLineDash(j % 2 ? [3, 6] : []);
    c.beginPath();
    c.moveTo(u, 0);
    c.lineTo(u, plate.height);
    if (j < 24) {
      c.moveTo(0, u);
      c.lineTo(plate.width, u);
    }
    c.stroke();
  }

  c.setLineDash([]);
  function ring(r, width) {
    c.lineWidth = width;
    c.beginPath();
    c.arc(0, 0, r, 0, tau);
    c.stroke();
  }
  function rose(x, y, r) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.fillStyle = '#000';
    ring(0.64, 0.018);
    c.fill();
    ring(0.73, 0.012);
    for (let i = 0; i < 16; i++) {
      const height = i % 2 ? 0.48 : i % 4 ? 0.7 : 1;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(side * 0.074, 0.318);
        c.lineTo(0, height);
        c.fillStyle = side === 1 ? '#ffed00' : '#c00000';
        c.fill();
      }
      c.rotate(tau / 16);
    }
    ring(0.149, 0.035);
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    rose(256 + i * 512, 512, 114);
    for (const y of [340, 684]) rose(85 + i * 512, y, 37);
  }
  // Deterministic speckling on the lacquer.
  let seed = 1998;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 1; i < 920; i++) {
    const x = random() * plate.width;
    const y = 92 + random() * 840;
    c.fillStyle = i % 3 ? '#982000' : '#ffdb00';
    c.beginPath();
    c.arc(x, y, i % 13 ? 1.1 : 2.7, 0, tau);
    c.fill();
  }
  const texture = new T.CanvasTexture(plate);
  texture.wrapS = T.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function enamel(pattern, jewel = false) {
  return new T.ShaderMaterial({
    uniforms: { pattern: { value: pattern }, jewel: { value: jewel } },
    vertexShader: /* glsl */ `
      varying vec3 N, eye;
      varying vec2 st;
      void main() {
        vec4 p = modelViewMatrix * vec4(position,1.);
        eye = -p.xyz;
        N = normalMatrix * normal;
        st = uv;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 N, eye;
      varying vec2 st;
      uniform sampler2D pattern;
      uniform bool jewel;
      void main(){
        vec2 leaf = texture2D(pattern, st).rg;
        vec3 n = normalize(N), v = normalize(eye), r = reflect(-v,n);
        float rim = 1. - max(0., dot(n,v));
        float light = max(0.,dot(n,normalize(vec3(-1.,1.,.78))));
        float box = max(0.,dot(r,normalize(vec3(-.78,.57,.2))));
        float line = max(0.,dot(r,normalize(vec3(.64,.74,-.53))));
        vec3 color = mix(vec3(.018,.036,.096),vec3(.057,.244,.46),light*light);
        color += vec3(.38,.67,.86) * pow(rim,2.1);
        vec3 gold = vec3(.98,.66,.29)*(.72 + .4*light) + leaf.g*vec3(.45,.38,.34);
        color = mix(color,gold,min(leaf.r*1.24,1.));
        if (jewel) {
          color = mix(vec3(.009,.057,.124),vec3(.27,.94,1.),light*light);
          color += vec3(.34,.71,1.) * pow(rim,1.35);
        }
        color += vec3(.69,.88,1.)*(.35*pow(box,15.)+.88*pow(box,125.)+.63*pow(line,43.));
        gl_FragColor = vec4(color + vec3(.57,.48,.38)*pow(rim,6.),1.);
      }`,
  });
}

function turned(root, material, profile, segments = 32) {
  const path = profile.map(([r, y]) => new T.Vector2(r, y));
  mesh(root, new T.LatheGeometry(path, segments), material);
}

function wire(parent, radius, thickness, material, z = 0) {
  const geo = new T.TorusGeometry(radius, thickness, 6, radius > 1 ? 128 : 32);
  return mesh(parent, geo, material, 0, 0, z);
}

function stud(parent, radius, material, x, y, z) {
  return mesh(parent, new T.SphereGeometry(radius, 12, 8), material, x, y, z);
}

// The two vertical cages pivot independently on the same spindle.
function meridian(frame) {
  const outer = group(frame);
  const marks = engraving();
  for (const s of [-1, 1]) {
    const dial = new T.RingGeometry(1.701, 1.857, 192, 1, Math.PI / 2);
    const uv = dial.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - (i % 193) / 192, Math.floor(i / 193));
    mesh(outer, dial, marks, 0, 0, s * 0.047).rotation.y = s < 0 ? Math.PI : 0;
    wire(outer, 1.858, 0.018, pale, s * 0.051);
    wire(outer, 1.698, 0.021, gold, s * 0.047);
  }
  for (const r of [1.71, 1.85]) {
    mesh(outer, new T.CylinderGeometry(r, r, 0.1, 128, 1, true), gold).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 24; i++) {
    const hinge = group(outer);
    hinge.rotation.z = (tau * i) / 24;
    if (i % 6 === 0) {
      const mount = group(hinge, 0, 1.779);
      stud(mount, 0.15, gold, 0, 0, 0).scale.z = 0.78;
      for (const s of [-1, 1]) {
        wire(mount, 0.093, 0.015, pale, s * 0.096);
        stud(mount, 0.09, lapis, 0, 0, s * 0.091).scale.z = 0.72;
      }
    } else {
      stud(hinge, 0.029, pale, 0, 1.667, 0);
    }
  }
  return bake(outer);
}

function trellis(frame) {
  const inner = group(frame);
  wire(inner, 1.314, 0.016, pale);
  wire(inner, 1.457, 0.023, gold);
  for (let i = 0; i < 36; i++) {
    const g = group(inner);
    g.rotation.z = (tau * i) / 36;
    const facet = new T.OctahedronGeometry(0.077);
    facet.setIndex(Array.from({ length: facet.attributes.position.count }, (_, j) => j));
    mesh(g, facet, gold, 0, 1.383).scale.set(1.59, 1, 0.39);
  }
  return bake(inner);
}

function spindle(frame) {
  const axle = group(frame);
  for (const sign of [-1, 1]) {
    const tip = group(axle);
    tip.rotation.z = sign === 1 ? 0 : Math.PI;
    turned(tip, gold, [
      [0.235, 0.915],
      [0.212, 0.976],
      [0.155, 0.992],
      [0.145, 1.045],
      [0.056, 1.103],
      [0.056, 1.282],
      [0.095, 1.322],
      [0.095, 1.45],
      [0.044, 1.497],
      [0.044, 1.657],
      [0.097, 1.695],
      [0.097, 1.913],
      [0.048, 1.99],
      [0.123, 2.046],
      [0.123, 2.075],
      [0.065, 2.119],
      [0.039, 2.22],
      [0, 2.46],
    ]);
    for (const [y, radius] of [
      [0.967, 0.215],
      [1.036, 0.149],
      [1.131, 0.064],
      [1.319, 0.099],
      [1.455, 0.099],
      [1.618, 0.057],
      [1.929, 0.103],
      [2.135, 0.068],
    ]) {
      mesh(tip, new T.CylinderGeometry(radius, radius, 0.026, 24), pale, 0, y);
    }
  }
  return bake(axle);
}

function equator(frame) {
  const band = group(frame);
  const dial = engraving(true);
  for (const r of [1.928, 2.019]) {
    mesh(band, new T.CylinderGeometry(r, r, 0.245, 160, 1, true), dial);
  }
  for (const sign of [-1, 1]) {
    const edge = group(band);
    edge.rotation.z = sign === 1 ? 0 : Math.PI;
    turned(
      edge,
      gold,
      [
        [1.92, 0.103],
        [1.93, 0.13],
        [2, 0.13],
        [2.03, 0.103],
      ],
      128,
    );
    const rim = wire(edge, 2.019, 0.013, pale);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.115;
  }
  return bake(band);
}

// The satellite and the small counterweight share one ecliptic. All positions
// derive from the category selection, including when the user scrubs backwards.
function satellite(frame, pattern) {
  const plane = group(frame);
  const track = group(plane);
  wire(track, 2.265, 0.011, pale);
  wire(track, 2.32, 0.005, gold);
  bake(track);
  const travel = group(plane);
  const moon = group(travel, 2.265);
  mesh(moon, new T.SphereGeometry(0.18, 32, 20), enamel(pattern, true));
  wire(moon, 0.207, 0.013, pale).rotation.x = 0.8;
  wire(moon, 0.187, 0.01, gold).rotation.x = 0.8;
  stud(travel, 0.083, gold, -2.265, 0, 0);
  bake(travel);
  add(travel, shimmer(0.69, 0xffdf8a, 0.95, true), -2.265, 0, 0.068);
  add(travel, shimmer(0.3, 0x87dbff, 0.84, true), 2.191, 0.116, 0.16);
  plane.rotation.set(1, 0, -0.91, 'ZXY');
  return travel;
}

export function buildAstrolabe() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, 0.1, 40);
  const frame = group(scene);
  const pattern = inlay();
  const globe = mesh(frame, new T.SphereGeometry(0.974, 80, 48), enamel(pattern));
  const dial = equator(frame);
  const outer = meridian(frame);
  const inner = trellis(frame);
  const moon = satellite(frame, pattern);
  spindle(frame);
  add(scene, shimmer(6.1, 0x487dff, 0.47), 0, 0, -1.9);
  add(scene, shimmer(4.8, 0xffb848, 0.5), -0.78, -0.85, -1.55);
  function pose({ yaw = 0, tilt = 0, zoom = 0.5, index = 0 }) {
    const step = (index * tau) / 5;
    const arc = zoom - 0.5;
    camera.position.z = Math.max(1, 1 / camera.aspect) * (10.33 - 0.1 * arc);
    frame.rotation.set(0.19 + tilt, yaw + 0.31 * arc, 0.41 + 0.11 * arc, 'YXZ');
    outer.rotation.y = 0.37 + 0.24 * Math.sin(step) + arc * 0.32;
    inner.rotation.y = -0.8 + step * 0.67 + arc * 0.47;
    dial.rotation.y = -0.23 - (index * tau) / 12 + arc * 0.55;
    globe.rotation.y = (-index * Math.PI) / 2 - arc * 0.34;
    moon.rotation.z = 0.24 + step + arc * 0.55;
  }
  pose({});
  return { scene, camera, pose };
}
