import { buildLetter } from './letter.js';
import { mountAtlas } from './atlas.js';
import { buildAstrolabe } from './astrolabe.js';
import * as T from 'three';
import { shimmer, crystal, porcelain, lunar, engraving } from './materials.js';
import { group, mesh, add, hoop, gold, pale, bead, mechanism, tau, shadow, bake } from './clockwork.js';
import { makeSkyline } from './skyline.js';

function makeBulbs(root, sky, clock) {
  const profile = [
    [0.076, 0],
    [0.083, 0.09],
    [0.133, 0.17],
    [0.258, 0.272],
    [0.518, 0.44],
    [0.824, 0.634],
    [1.06, 0.824],
    [1.216, 1.01],
    [1.3, 1.21],
    [1.32, 1.43],
    [1.292, 1.627],
    [1.221, 1.797],
    [1.124, 1.906],
    [1.051, 1.965],
    [0.995, 2],
    [0.005, 2.012],
  ];
  const curve = new T.SplineCurve(profile.map((p) => new T.Vector2(...p)));
  const upper = curve.getPoints(76);
  const outline = [
    ...upper
      .slice(1)
      .reverse()
      .map(({ x, y }) => new T.Vector2(x, -y)),
    ...upper,
  ];
  const glass = new T.LatheGeometry(outline, 96);
  mesh(root, glass, crystal(true, sky, clock));
  const outer = mesh(root, glass, crystal(false, sky, clock));
  outer.renderOrder = 3;
  // The constellations and the city both stay fixed to their own half of the vessel.
  const skyline = add(root, makeSkyline(), 0, -1.79);
  skyline.rotation.y = 0.08;
  const glow = add(root, shimmer(3.6, 0xffb83b, 0.8), 0, -1.12, -0.72);
  glow.scale.y = 1.59;
  for (const s of [1, -1]) {
    const dish = mesh(
      root,
      new T.LatheGeometry(
        [
          new T.Vector2(0, 1.985),
          new T.Vector2(1.03, 1.91),
          new T.Vector2(1.158, 1.82),
          new T.Vector2(1.03, 1.753),
          new T.Vector2(0.91, 1.781),
          new T.Vector2(0, 1.8),
        ],
        80,
      ),
      gold,
    );
    dish.rotation.z = s === 1 ? 0 : Math.PI;
  }
}

function planet(root, night, mask, moon) {
  const solar = group(root, 0, 1.248);
  const globe = mesh(solar, new T.SphereGeometry(0.569, 80, 50), porcelain(night, mask));
  globe.rotation.order = 'ZXY';
  globe.rotation.z = -0.28;
  globe.rotation.x = 0.216;
  const orbit = group(solar);
  orbit.rotation.order = 'ZXY';
  orbit.rotation.z = 0.446;
  orbit.rotation.x = 1.34;
  hoop(orbit, 1.026, 0.013, pale);
  hoop(orbit, 0.979, 0.005, gold);
  const satellite = mesh(orbit, new T.SphereGeometry(0.144, 40, 24), lunar(moon));
  const halo = add(solar, shimmer(2.48, 0x619dff, 0.95), 0, 0, -0.57);
  halo.scale.y = 2.1;
  const sun = add(orbit, shimmer(0.75, 0xffb846, 1, true));
  const body = bead(orbit, 0.038, pale);
  return (time) => {
    globe.rotation.y = -Math.PI / 2 - 1.76 + time * 0.079;
    orbit.rotation.z = 0.29 + 0.063 * Math.cos(time * 0.37);
    const t = time * 0.23 - 0.3;
    satellite.position.set(Math.cos(t) * 1.026, Math.sin(t) * 1.026, 0);
    satellite.rotation.y = t;
    body.position.set(Math.cos(t + Math.PI) * 1.026, Math.sin(t + Math.PI) * 1.026, 0);
    sun.position.copy(body.position);
  };
}

function particles(parent, count, size, color, opacity) {
  const coords = new Float32Array(count * 3);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(coords, 3));
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  add(parent, points);
  return { coords, points, attr: geo.attributes.position };
}
function grains(root) {
  const count = 2350;
  const { coords, attr, points } = particles(root, count, 0.034, 0xffc44c, 0.94);
  const seeds = Float32Array.from({ length: count * 3 }, () => Math.random());
  points.frustumCulled = false;
  const spark = add(root, shimmer(0.68, 0xffad39, 0.85, true), 0, 0, 0.185);
  spark.renderOrder = 5;
  const flare = add(root, shimmer(1.62, 0xff9023, 0.65), 0, 0, 0.155);
  flare.renderOrder = 4;
  const fog = particles(root, 630, 0.031, 0xffe2ae, 0.71);
  for (let i = 0; i < fog.coords.length; i += 3) {
    const angle = Math.random() * tau;
    const y = 0.42 + Math.random() * 1.39;
    const r = (0.48 + Math.random() * 0.51) * Math.min(1.24, y * 1.03);
    fog.coords.set([r * Math.sin(angle), y, r * Math.cos(angle)], i);
  }
  return (time, turn) => {
    const tumble = Math.abs(Math.sin(turn));
    const sign = Math.cos(turn) < 0 ? -1 : 1;
    const span = sign === 1 ? 0.55 : 0.58;
    const t = time * 0.65;
    for (let k = 0; k < count; k++) {
      const i = k * 3;
      const seed = seeds[i];
      let angle = seeds[i + 1] * tau + t;
      let y, r;
      if (k < 550) {
        const f = (seed + t * 1.52) % 1;
        y = 0.2 - f * f * (0.2 + span);
        r = (0.014 + Math.abs(y) * 0.12) * seeds[i + 2] + Math.pow(f, 8) * 0.21;
        angle += f * 9;
      } else if (k < 1470) {
        r = Math.sqrt(seed) * 0.65;
        y = 0.148 + r * 0.581 + seeds[i + 2] * 0.07;
      } else {
        r = Math.sqrt(seed) * 1.14;
        y = -1.819 + seeds[i + 2] * 0.089;
      }
      coords[i] = Math.cos(angle) * (r + tumble * seed * 0.045);
      coords[i + 1] = y * sign;
      coords[i + 2] = Math.sin(angle) * r;
    }
    attr.needsUpdate = true;
    points.material.opacity = 0.93 - 0.74 * tumble;
    spark.scale.setScalar(0.57 + 0.1 * Math.sin(time * 3) + 1.6 * tumble);
    flare.scale.setScalar(1.52 + tumble * 4.2);
    fog.points.rotation.y = time * 0.088;
  };
}

export function buildModel([night, mask, moon, sky]) {
  const camera = new T.PerspectiveCamera(27, 1, 0.1, 65);
  const scene = new T.Scene();
  const stage = group(scene);
  const bulbs = group(stage);
  const clock = { value: 0 };

  const gears = mechanism(stage, bulbs);
  makeBulbs(bulbs, sky, clock);
  const orbit = planet(bulbs, night, mask, moon);
  const fall = grains(bulbs);
  const dust = particles(scene, 1120, 0.047, 0xffd799, 0.94);
  // Per-particle alpha shares the model clock, so pausing freezes the glints too.
  const glow = new T.BufferAttribute(new Float32Array(dust.attr.count * 4).fill(1), 4);
  glow.setUsage(T.DynamicDrawUsage);
  dust.points.geometry.setAttribute('color', glow);
  dust.points.material.vertexColors = true;
  dust.points.name = 'Stardust';
  const home = [];
  for (let i = 0; i < dust.coords.length; i += 3) {
    const a = Math.random() * tau,
      r = 1.84 + Math.random() ** 1.45 * 3.9;
    home.push(r * Math.cos(a), r * Math.sin(a), Math.random() * 5.5 - 2);
  }
  const lights = [
    [-1.58, 1.81, 0.26],
    [1.34, -2.21, 0.34],
    [1.92, 0.48, 0.56],
    [-1.27, -0.28, 0.52],
  ].map((p) => add(stage, shimmer(0.49, 0xffdb9c, 0.7, true), ...p));
  function pose(motion, time, now) {
    clock.value = time;
    const { zoom, turn, yaw, tilt, entrance, px, py } = motion;
    gears(-time * 0.14 - turn * 1.85 - zoom * 2.7, now);
    bulbs.rotation.x = turn + zoom * 0.77;
    stage.rotation.set(
      0.055 + tilt + py * 0.06 + zoom * 0.26,
      yaw + 0.108 + px * 0.135 + Math.sin(time * 0.4) * 0.053 + zoom * 0.88 + (1 - entrance) * 0.94,
      -0.02 + zoom * 0.22,
      'YXZ',
    );
    stage.position.y = Math.sin(time * 1.21) * 0.037 - 0.043;
    stage.scale.setScalar(0.94 + 0.06 * entrance);
    orbit(time);
    fall(time, turn);
    lights.forEach(
      (light, i) =>
        (light.material.opacity = 0.16 + Math.pow(0.5 + 0.5 * Math.sin(time * 1.65 + i * 1.5), 4) * 0.9),
    );

    camera.position.z = Math.max(14.75, 11.65 / camera.aspect) * (1 - 0.883 * zoom);
    for (let i = 0; i < home.length; i += 3) {
      const n = i / 3;
      const wave = 0.5 + 0.5 * Math.sin(time * (1.04 + (n % 29) * 0.048) + n * 2.4);
      glow.setW(n, n % 5 === 0 ? 0.14 + 0.86 * wave ** 5 : 0.37 + 0.35 * wave);
      dust.coords[i] = home[i] + Math.cos(time * 0.19 + i) * 0.13;
      dust.coords[i + 1] = home[i + 1] + Math.sin(time * 0.33 + i) * 0.21;
      dust.coords[i + 2] = home[i + 2];
    }
    glow.needsUpdate = true;
    dust.attr.needsUpdate = true;
    dust.points.rotation.z = time * 0.014 + zoom * 0.19;
  }
  return { scene, camera, pose };
}

// Both instruments use the same NASA imagery. One load supplies both scenes.
let planetaryMaps;
function loadPlanets() {
  const loader = new T.TextureLoader();
  planetaryMaps ??= Promise.all(
    ['lights', 'mask', 'moon'].map((file) => loader.loadAsync('media/sky/' + file + '.webp')),
  );
  return planetaryMaps;
}

export async function initAtlas(canvas, images) {
  return mountAtlas(canvas, images, await loadPlanets());
}

export async function initHourglass(canvas, motion) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const [maps, sky] = await Promise.all([
    loadPlanets(),
    new T.TextureLoader().loadAsync('media/sky/carina.webp'),
  ]);
  const { scene, camera, pose } = buildModel([...maps, sky]);
  let time = 0;
  let then = performance.now(),
    frame = 0,
    active = false;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(2300000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }
  function render() {
    pose(motion, time, Date.now());
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (!active) return;
    if (!motion.paused && !motion.reduced && !document.hidden && motion.zoom < 0.99) {
      time += Math.min(0.06, (now - then) / 1000);
      render();
    }
    then = now;
    frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (active) {
      render();
      then = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }).observe(canvas);
  resize();
  return render;
}

// The miniature can also be inspected outside the glass.
export function buildCity() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(28, 1, 0.1, 30);
  const cradle = group(scene);
  const city = add(cradle, makeSkyline(), 0, -0.4);
  const base = group(city);
  for (const [radius, y, width] of [
    [0.926, 0.036, 0.012],
    [0.915, -0.059, 0.014],
    [0.85, -0.092, 0.017],
    [0.776, -0.135, 0.009],
    [0.97, -0.015, 0.002],
    [1.05, -0.06, 0.002],
  ]) {
    hoop(base, radius, width, gold, 0, y).rotation.x = Math.PI / 2;
  }
  mesh(base, new T.CylinderGeometry(0.926, 0.91, 0.088, 144, 1, true), engraving(true), 0, -0.011);
  mesh(base, new T.CylinderGeometry(0.91, 0.77, 0.088, 96), shadow, 0, -0.084);
  for (let k = 0; k < 36; k++) {
    const a = (tau * k) / 36;
    bead(base, 0.011, pale, 0.868 * Math.cos(a), -0.079, 0.868 * Math.sin(a));
  }
  bake(base);
  const back = add(scene, shimmer(3.8, 0x5386dd, 0.55), 0, -0.2, -1);
  back.scale.y = 2.22;
  const sunrise = add(scene, shimmer(2.65, 0xffae47, 0.74), -0.35, -0.25, -1.05);
  sunrise.scale.y = 1.75;
  const orbit = group(scene, 0, 0.02, -0.92);
  hoop(orbit, 0.84, 0.0025, gold);
  hoop(orbit, 0.89, 0.0013, pale);
  for (const a of [1.03, 2.3, 0.22, 2.77]) {
    const x = Math.cos(a) * 0.84,
      y = Math.sin(a) * 0.84;
    bead(orbit, 0.012, gold, x, y);
    add(orbit, shimmer(0.24, 0xffce73, 0.93, true), x, y, 0.023);
  }
  function pose({ yaw, tilt, zoom }) {
    camera.position.z = Math.max(5.52 / camera.aspect, 3.96);
    cradle.rotation.x = tilt + 0.187;
    city.rotation.y = yaw - 0.16 + zoom * 0.965;
    orbit.rotation.z = yaw * 0.11 + zoom * 0.4;
  }
  return { scene, camera, pose };
}

function initMiniature(canvas, state, buildScene) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const { camera, scene, pose } = buildScene();
  function render() {
    pose(state);
    renderer.render(scene, camera);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio, 1440 / w));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  return render;
}

export function initCity(canvas, state) {
  return initMiniature(canvas, state, buildCity);
}
export function initAstrolabe(canvas, state) {
  return initMiniature(canvas, state, buildAstrolabe);
}
export function initLetter(canvas, state) {
  return initMiniature(canvas, state, buildLetter);
}
