import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Vector3 } from 'three';
import { transform } from 'esbuild';

const read = (file) => readFileSync(file, 'utf8');
test('every local asset, page and fragment resolves in the published tree', async () => {
  const sheets = ['docs/css/portfolio.css'];
  const files = ['docs/index.html', 'docs/resume.html', 'docs/404.html'];
  for (const file of [...files, ...sheets]) {
    const text = read(file);
    const ids = [...text.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, 'unique IDs in ' + file);
    const links = text.matchAll(/(?:\b(?:src|href)="|url\(["']?)([^"')\s]+)/g);
    for (const [, url] of links) {
      if (/^(https?:|mailto:)/.test(url)) continue;
      if (url.startsWith('#')) {
        assert.ok(ids.includes(url.slice(1)), file + ' ' + url);
      } else {
        const path = url.split('#')[0];
        const target = path.startsWith('/') ? join('docs', path) : join(dirname(file), path);
        assert.ok(existsSync(target), target);
      }
    }
  }
  const css = await transform(read(sheets[0]), { loader: 'css', logLevel: 'silent' });
  assert.deepEqual(css.warnings, []);
  for (const name of ['carina', 'lights', 'mask', 'moon', 'hourglass', 'kuala-lumpur', 'astrolabe']) {
    assert.ok(existsSync('docs/media/sky/' + name + '.webp'));
  }
});
test('public pages keep private contact and client material out of the copy', () => {
  for (const file of ['docs/index.html', 'docs/resume.html']) {
    const html = read(file);
    assert.doesNotMatch(html, /\+60\d{8,}|\.pdf\b|pic_pixel|arcade_machine/);
    assert.match(html, /jiasen27826@gmail\.com/);
    assert.match(html, /jasonwong1025\/GammaShield/);
  }
});

// Only a drawing surface for dial textures is needed to exercise the actual
// Three.js scene graph. These tests never start a browser or a WebGL context.
const noop = () => {};
const context = {
  fillRect: noop,
  fillText: noop,
  save: noop,
  restore: noop,
  translate: noop,
  rotate: noop,
  beginPath: noop,
  moveTo: noop,
  lineTo: noop,
  arc: noop,
  stroke: noop,
  setLineDash: noop,
  scale: noop,
  quadraticCurveTo: noop,
  fill: noop,
  createRadialGradient: () => ({ addColorStop: noop }),
};
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { buildAstrolabe } = await import('../src/astrolabe.js');
const { buildModel, buildCity } = await import('../src/orrery.js');

test('turning the glass inverts the skyline and leaves the frame stationary', () => {
  const { scene, camera, pose } = buildModel([]);
  const city = scene.getObjectByName('Kuala Lumpur');
  assert.ok(city);
  const motion = { zoom: 0, turn: 0, yaw: 0, tilt: 0, entrance: 1, px: 0, py: 0 };
  function locate(turn) {
    pose({ ...motion, turn }, 0.2, 0);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    return city.getWorldPosition(new Vector3()).project(camera).y;
  }
  const initial = locate(0);
  assert.ok(initial < -0.35 && initial > -0.7);
  assert.ok(locate(Math.PI) > 0.35);
  assert.ok(Math.abs(initial - locate(2 * Math.PI)) < 0.0001);
  const far = camera.position.z;
  pose({ ...motion, zoom: 0.92 }, 3, 0);
  assert.ok(camera.position.z < far * 0.3);
  let meshes = 0;
  scene.traverse((o) => {
    if (o.isMesh || o.isPoints) {
      assert.ok(o.geometry.attributes.position.count > 0);
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
      meshes++;
    }
  });
  assert.ok(meshes < 85);
});
test('the second view rotates independently and returns to its starting pose', () => {
  const { scene, camera, pose } = buildCity();
  const city = scene.getObjectByName('Kuala Lumpur');
  function point(yaw) {
    pose({ yaw, tilt: 0, zoom: 0 });
    camera.updateMatrixWorld(true);
    scene.updateMatrixWorld(true);
    return city.localToWorld(new Vector3(0.16, 1.07, 0)).project(camera);
  }
  const start = point(0);
  assert.ok(start.y > 0 && start.y < 1);
  assert.ok(point(Math.PI).x < 0);
  assert.ok(point(2 * Math.PI).distanceTo(start) < 1e-6);
});
test('project navigation matches the screenshots and skills have real examples', () => {
  const html = read('docs/index.html');
  const projects = [...html.matchAll(/data-image="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(projects, ['gammashield', 'quora-chat']);
  const picker = html.split('class="picker"')[1].split('</div>')[0];
  assert.deepEqual(
    [...picker.matchAll(/<a\s+href="#([^"]+)"/g)].map(([, id]) => id),
    projects,
  );
  for (const id of projects) {
    assert.ok(html.includes('src="media/work/' + id + '.webp"'));
  }
  assert.match(html, /github\.com\/jasonwong1025\/quora-chat/);
  assert.match(html, /youtu\.be\/V8LL5Kc8StU/);
  assert.doesNotMatch(html, /screen[- ]?blur|beacon|quora-chat\.replit\.app/i);
  const skills = html.split('id="skills"')[1].split('</section>')[0];
  const examples = [...skills.matchAll(/data-example="([^"]+)"/g)].map(([, copy]) => copy);
  assert.equal(new Set(examples).size, 5);
  assert.equal((skills.match(/aria-pressed="true"/g) || []).length, 1);
  assert.ok(skills.includes('<span>' + examples[0] + '</span>'));
  assert.equal((skills.match(/<small>/g) || []).length, 5);
});

test('the five skills give the sphere distinct poses within its square canvas', () => {
  const { scene, camera, pose } = buildAstrolabe();
  const signatures = new Set();
  const point = new Vector3();
  for (let index = 0; index < 5; index++) {
    pose({ index, zoom: 0.5, yaw: 0, tilt: 0 });
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const transforms = [];
    scene.traverse((node) => {
      if (!node.isMesh) return;
      transforms.push(...node.matrixWorld.elements);
      const positions = node.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld).project(camera);
        assert.ok(
          Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) < 1,
          'geometry fits at index ' + index,
        );
      }
    });
    assert.ok(transforms.length > 0);
    signatures.add(transforms.join(','));
  }
  assert.equal(signatures.size, 5);
});

test('stardust glints independently and holds its brightness when time pauses', () => {
  const { scene, pose } = buildModel([]);
  const dust = scene.getObjectByName('Stardust');
  assert.ok(dust.material.vertexColors);
  function brightness(time) {
    pose({ zoom: 0, turn: 0, yaw: 0, tilt: 0, entrance: 1, px: 0, py: 0 }, time, 0);
    const colors = dust.geometry.getAttribute('color');
    return Array.from({ length: colors.count }, (_, i) => colors.getW(i));
  }
  const start = brightness(0);
  const later = brightness(1);
  assert.ok(later.every((alpha) => alpha > 0 && alpha <= 1));
  assert.ok(later.some((alpha, i) => alpha > start[i] + 0.5));
  assert.ok(later.some((alpha, i) => alpha < start[i] - 0.5));
  assert.deepEqual(brightness(1), later);
});
