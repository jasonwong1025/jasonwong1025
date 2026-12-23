import { projects as catalogue, selected } from '../content/projects.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Vector3 } from 'three';
import { transform } from 'esbuild';
import { phasePoint } from '../src/skills.js';
import { cityRotation } from '../src/interaction.js';

const read = (file) => readFileSync(file, 'utf8');
const pages = [
  'docs/index.html',
  'docs/resume.html',
  'docs/404.html',
  ...catalogue.map((p) => 'docs/projects/' + p.id + '.html'),
];

test('links to separate pages and full-size media preserve the current tab', () => {
  for (const page of pages) {
    for (const [tag] of read(page).matchAll(/<a\b[^>]*>/g)) {
      const href = tag.match(/\bhref="([^"]*)"/)?.[1];
      if (/^(#|mailto:|tel:)/i.test(href) || /\sdownload\b/.test(tag)) {
        assert.doesNotMatch(tag, /\btarget="_blank"/, page + ' ' + tag);
        continue;
      }
      // The gallery sets the full-size link's href only when an image is opened.
      assert.match(tag, /\btarget="_blank"/, page + ' ' + tag);
      assert.match(tag, /\brel="[^"]*\bnoopener\b[^"]*"/, page + ' ' + tag);
    }
  }
});

test('every local asset, page and fragment resolves in the published tree', async () => {
  const sheets = ['docs/css/portfolio.css', 'docs/css/resume.css', 'docs/css/project.css'];
  for (const file of [...pages, ...sheets]) {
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
        if (url.startsWith('../#'))
          assert.ok(read('docs/index.html').includes('id="' + url.split('#')[1] + '"'), url);
      }
    }
  }
  for (const sheet of sheets) {
    const css = await transform(read(sheet), { loader: 'css', logLevel: 'silent' });
    assert.deepEqual(css.warnings, []);
  }
  for (const name of [
    'carina',
    'lights',
    'mask',
    'moon',
    'hourglass',
    'kuala-lumpur',
    'astrolabe',
    'letter',
    'phases',
  ]) {
    assert.ok(existsSync('docs/media/sky/' + name + '.webp'));
  }
});
const cv = 'media/wong-jia-sen-cv.pdf';
test('public pages keep private contact and client material out of the copy', () => {
  for (const file of ['docs/index.html', 'docs/resume.html']) {
    const html = read(file);
    const copy = html.replaceAll(`href="${cv}"`, '').replaceAll('download="Wong Jia Sen CV.pdf"', '');
    assert.doesNotMatch(copy, /\+60\d{8,}|\.pdf\b|pic_pixel|arcade_machine/i);
    assert.match(html, /jiasen27826@gmail\.com/);
    assert.match(html, /jasonwong1025\/GammaShield/);
  }
});

test('the résumé and Get in touch use the original CV for printing and downloading', () => {
  const bytes = readFileSync(join('docs', cv));
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    'cd025f0fa4bdbacf0a69cbc221d783ca1e75f19fb05e5c1c7c25430b16d2d071',
  );
  const resume = read('docs/resume.html');
  const contact = read('docs/index.html').split('id="contact"')[1].split('</section>')[0];
  for (const html of [resume, contact]) {
    const links = html.match(/<a\b[^>]*>/g);
    assert.ok(
      links.some(
        (link) => link.includes(`href="${cv}"`) && link.includes('download="Wong Jia Sen CV.pdf"'),
      ),
    );
  }
  assert.match(contact, /href="resume\.html"/);
  assert.match(contact, /aria-controls="compose"/);
  assert.doesNotMatch(resume, /window\.print/);
  assert.ok(
    resume
      .match(/<a\b[^>]*>/g)
      .some(
        (link) =>
          link.includes(`href="${cv}"`) && link.includes('target="_blank"') && !link.includes('download'),
      ),
  );
});

test('the web résumé covers both pages of the CV in order', () => {
  const html = read('docs/resume.html');
  assert.deepEqual(
    [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]),
    ['Professional summary', 'Work experience', 'Education', 'Technical skills', 'Projects'],
  );
  assert.equal(html.match(/<article>/g).length, 7);
  assert.equal(html.match(/<dt>/g).length, 8);
  assert.equal(html.match(/<li>/g).length, 19);
  assert.match(html, /CodeSpace AI Technology Sdn Bhd/);
  assert.match(html, /3\.82[\s\S]*3\.63/);
  assert.match(
    html,
    /GammaShield[\s\S]*Signage Production Operations Management System[\s\S]*NextGen Fitness/,
  );
});

// Only a drawing surface for textures is needed to exercise the actual
// Three.js scene graph. These tests never start a browser or a WebGL context.
const noop = () => {};
const context = {
  fillRect: noop,
  strokeRect: noop,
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
  createLinearGradient: () => ({ addColorStop: noop }),
};
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { buildAstrolabe } = await import('../src/astrolabe.js');
const { buildModel, buildCity } = await import('../src/orrery.js');

test('the seal unlocks before the letter rises and the flap stays in frame', async () => {
  const { buildLetter } = await import('../src/letter.js');
  const { scene, camera, pose } = buildLetter();
  const seal = scene.getObjectByName('Seal');
  const lid = scene.getObjectByName('Flap');
  const paper = scene.getObjectByName('Letter');
  const closedY = seal.position.y;
  pose({ open: 0.2 });
  assert.ok(seal.position.y < closedY && !lid.rotation.x);
  pose({ open: 0.6 });
  assert.ok(lid.rotation.x < -Math.PI / 2 && paper.position.y === 0);
  pose({ open: 1 });
  assert.ok(paper.position.y > 0.9);
  const point = new Vector3();
  for (const open of [0, 0.24, 0.5, 0.62, 0.64, 0.75, 1]) {
    for (const px of [-1, 1])
      for (const py of [-1, 1]) {
        pose({ open, px, py });
        camera.updateMatrixWorld();
        scene.updateMatrixWorld(true);
        scene.traverse((node) => {
          if (!node.isMesh) return;
          const positions = node.geometry.attributes.position;
          for (let i = 0; i < positions.count; i++) {
            point.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld).project(camera);
            assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) < 1);
          }
        });
      }
  }
});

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
test('the skyline holds a dragged angle and eases back into a 90-second turn', () => {
  const state = { yaw: 0, tilt: 0.1, zoom: 0.25 };
  let renders = 0;
  const rotation = cityRotation(state, () => renders++);
  const run = (frames, dt, suspended = false) => {
    for (let i = 0; i < frames; i++) rotation.advance(dt, suspended);
  };
  run(200, 10);
  assert.ok(state.yaw > 0);
  const start = state.yaw;
  run(4500, 20);
  assert.ok(Math.abs(state.yaw - start - 2 * Math.PI) < 1e-9);

  state.yaw = -0.75;
  rotation.manual();
  const before = renders;
  run(250, 20, true);
  run(75, 10);
  assert.equal(renders, before);
  assert.deepEqual(state, { yaw: -0.75, tilt: 0.1, zoom: 0.25 });
  run(60, 10);
  const halfway = state.yaw;
  run(60, 10);
  assert.ok(halfway > -0.75 && halfway + 0.75 < state.yaw - halfway);
  const released = state.yaw;
  rotation.manual();
  run(75, 10);
  assert.equal(state.yaw, released);
});
test('project navigation matches the screenshots', () => {
  const html = read('docs/index.html');
  const projects = [...html.matchAll(/data-image="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(projects, selected);
  const picker = html.split('class="picker"')[1].split('</div>')[0];
  assert.deepEqual(
    [...picker.matchAll(/<a\s+href="#([^"]+)"/g)].map(([, id]) => id),
    [...html.matchAll(/<article class="project" id="([^"]+)"/g)].map(([, id]) => id),
  );
  for (const id of projects) {
    const project = catalogue.find((p) => p.id === id);
    const button = html.split('data-image="' + id + '"')[1].split('</button>')[0];
    assert.ok(button.includes('src="media/' + project.images[0].src + '"'));
  }
  assert.match(html, /github\.com\/jasonwong1025\/quora-chat/);
  assert.ok(html.includes('href="projects/quora-chat.html#demo"'));
  assert.ok(read('docs/projects/quora-chat.html').includes('/embed/V8LL5Kc8StU'));
  assert.doesNotMatch(html.split('id="more-projects"')[0], /screen[- ]?blur|beacon/i);
  assert.doesNotMatch(html, /quora-chat\.replit\.app/i);
});

test('each phase has a named skill group, locally available marks and a project link', () => {
  const skills = read('docs/index.html').split('id="skills"')[1].split('</section>')[0];
  const sprite = read('docs/media/skills.svg');
  const pages = skills.split(/<article\s+class="skill-page"/).slice(1);
  const targets = [
    '#gammashield',
    '#print-signage',
    '#document-scanner',
    '#quora-chat',
    'https://github.com/jasonwong1025/jasonwong1025/actions',
  ];
  assert.equal(pages.length, targets.length);
  const names = new Set();
  pages.forEach((page, i) => {
    const label = page.match(/data-label="([^"]+)"/)[1];
    names.add(label);
    assert.ok(page.includes(`href="${targets[i]}"`));
    const marks = [...page.matchAll(/href="media\/skills\.svg#([^"]+)"/g)];
    assert.ok(marks.length >= 4);
    assert.equal(marks.length, page.match(/<li>/g).length);
    for (const [, id] of marks) assert.ok(sprite.includes(`<symbol id="${id}"`), id);
  });
  assert.equal(names.size, 5);
});

test('the moving bezel stays on the engraved arc between each of the five moons', () => {
  for (let i = 0; i <= 4; i += 0.125) {
    const { x, y } = phasePoint(i);
    const t = x / 1000;
    assert.ok(t >= 0.1 && t <= 0.9);
    // Quadratic Bézier through the scale endpoints, with its control point at (500, -40).
    assert.ok(Math.abs(y - (210 * (1 - t) ** 2 - 80 * t * (1 - t) + 210 * t * t)) < 1e-8);
  }
  assert.deepEqual(phasePoint(2), { x: 500, y: 85 });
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

test('the celestial scroll winds without stretching images or clipping the mechanism', async () => {
  const { buildAtlas } = await import('../src/atlas.js');
  const { Texture } = await import('three');
  const screens = [10, 9, 10].map((height) => new Texture({ width: 16, height }));
  const { scene, camera, pose } = buildAtlas(screens);
  const screen = scene.getObjectByName('Project chart');
  const p = new Vector3();
  for (const [turn, open, px, py] of [
    [0, 0.08, 0, 0],
    [0, 1, -1, 1],
    [0.2, 1, 1, 1],
    [0.5, 1, 0, 0],
    [0.8, 1, -1, 1],
    [1, 1, 1, 1],
    [1.2, 1, 1, -1],
    [1.5, 1, 0, 0],
    [1.8, 1, -1, 1],
    [2, 1, 1, -1],
  ]) {
    pose({ turn, open, px, py });
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    assert.equal(screen.material.map, screens[Math.round(turn)]);
    const { width, height } = screen.geometry.parameters;
    const scaled = screen.getWorldScale(new Vector3());
    const uv = screen.geometry.getAttribute('uv');
    const shown = 1 - 2 * uv.getX(0);
    const ratio = (width * scaled.x) / (height * scaled.y * shown);
    assert.ok(Math.abs(ratio - 16 / screens[Math.round(turn)].image.height) < 0.00001);
    if (open === 1 && Number.isInteger(turn)) assert.equal(shown, 1);
    if (turn % 1 === 0.5) assert.ok(shown < 0.04);
    scene.traverse((node) => {
      if (!node.isMesh) return;
      const positions = node.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        p.fromBufferAttribute(positions, i).applyMatrix4(node.matrixWorld).project(camera);
        assert.ok(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) < 1);
      }
    });
  }
});

test('the compass turns forward as the projects change and the Earth crosses to the other side', async () => {
  const { buildAtlas } = await import('../src/atlas.js');
  const { scene, pose } = buildAtlas([10, 9, 10].map((height) => ({ image: { width: 16, height } })));
  const star = scene.getObjectByName('Pole star');
  const earth = scene.getObjectByName('Orbiting Earth');
  const p = new Vector3();
  for (const turn of [0, 0.5, 1, 1.5, 2, 1.5, 1, 0.5, 0]) {
    pose({ turn });
    scene.updateMatrixWorld(true);
    assert.equal(star.getWorldPosition(p).z > 0, turn % 1 === 0.5);
    if (Number.isInteger(turn)) assert.equal(earth.getWorldPosition(p).x > 0, turn % 2 === 0);
  }
});

test('entry waits for the last resource and reports a failed decode for recovery', async () => {
  const { settleAssets } = await import('../src/entry.js');
  let finish;
  const render = new Promise((resolve) => {
    finish = resolve;
  });
  const progress = [];
  const pending = settleAssets([render, Promise.resolve(), Promise.resolve()], (value) =>
    progress.push(value),
  );
  await Promise.resolve();
  assert.deepEqual(progress, [33, 66]);
  finish();
  assert.deepEqual(await pending, []);
  assert.equal(progress.at(-1), 100);
  const failed = new Error('Image could not decode');
  assert.deepEqual(await settleAssets([Promise.reject(failed), Promise.resolve()], noop), [failed]);
});

test('both events have the right local material and the gallery keeps full resolution images', () => {
  const html = read('docs/index.html');
  const sdc = html.split('id="quora-chat"')[1].split('</article>')[0];
  assert.match(sdc, /events\/sdc\.webp/);
  assert.match(sdc, /Preliminary round/);
  const muba = html.split('id="muba"')[1].split('</section>')[0];
  for (const path of ['team-htl', 'muba-result', 'muba']) {
    assert.ok(muba.includes('media/events/' + path + '.webp'));
  }
  assert.equal((muba.match(/class="[^"]*exhibit"/g) || []).length, 3);
  assert.doesNotMatch(html, /\/Users\//);
  assert.doesNotMatch(html.split('<!-- catalog -->')[0], /loading="lazy"/);
  for (const [tag] of html.matchAll(/<img[^>]*loading="lazy"[^>]*>/g)) assert.match(tag, /alt="[^"]+"/);
  assert.ok(html.includes('class="original"'));
});

test('About pairs the current job and degree before the earlier internship and diploma', () => {
  const about = read('docs/index.html').split('id="about"')[1].split('</section>')[0];
  const periods = about.split('<div class="period">').slice(1);
  assert.equal(periods.length, 2);
  const [now, earlier] = periods;
  for (const period of periods) {
    assert.deepEqual([...period.matchAll(/<span>(Work|Education)<\/span>/g)].map((m) => m[1]), [
      'Work',
      'Education',
    ]);
  }
  assert.match(now, /Now<\/h3>[\s\S]*2025-10[\s\S]*CodeSpace AI Technology[\s\S]*2026-02[\s\S]*BSc/);
  assert.match(earlier, /Earlier<\/h3>[\s\S]*CodeSpace Solutions[\s\S]*2023-08[\s\S]*2025-08[\s\S]*Diploma/);
});

test('diploma preview, full-size link and résumé use the reviewed redacted scan', () => {
  const src = 'media/education/apu-diploma.webp';
  const about = read('docs/index.html').split('id="about"')[1].split('</section>')[0];
  const certificate = about.split('class="diploma exhibit"')[1].split('</a>')[0];
  assert.ok(certificate.includes('src="' + src + '"'));
  assert.ok(certificate.includes('href="' + src + '"'));
  assert.ok(read('docs/resume.html').includes('href="' + src + '"'));
  assert.equal(
    createHash('sha256').update(readFileSync(join('docs', src))).digest('hex'),
    'b06f40d35455823a9a763676cad69eb3eba8881a5d7fdc36dca3134d96f3b605',
  );
});

test('skill list rows drop dial positioning without scroll transforms on the buttons', () => {
  const css = read('docs/css/portfolio.css');
  const list = css.split('.overview .discipline {')[1].split('}')[0];
  assert.match(list, /position: static/);
  assert.match(list, /translate: none/);
  assert.match(list, /transform: none/);
  assert.doesNotMatch(read('src/chapters.js'), /\.discipline\b/);
});

test('sitemap and canonical URLs agree across all public HTML pages', () => {
  const origin = 'https://' + read('docs/CNAME').trim();
  const urls = pages.filter((file) => file !== 'docs/404.html').map((file) => {
    const url = origin + '/' + (file === 'docs/index.html' ? '' : file.slice(5));
    const html = read(file);
    assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map((m) => m[1]), [url]);
    assert.doesNotMatch(html, /noindex/i);
    assert.match(html, /rel="icon"[^>]+favicon\.png/);
    return url;
  });
  assert.deepEqual([...read('docs/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]), urls);
  assert.ok(read('docs/robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'));
});

test('homepage structured data identifies the owner and visible professional profiles', () => {
  const html = read('docs/index.html');
  const data = JSON.parse(html.split('type="application/ld+json">')[1].split('</script>')[0]);
  const person = data['@graph'].find((node) => node['@type'] === 'ProfilePage').mainEntity;
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Wong Jia Sen');
  assert.equal(new Set(person.sameAs).size, 3);
  for (const url of person.sameAs) assert.ok(html.includes('href="' + url + '"'));
});

test('project screenshots carry descriptions and appear in the image sitemap', () => {
  const sitemap = read('docs/sitemap.xml');
  for (const project of catalogue) {
    const page = read('docs/projects/' + project.id + '.html');
    assert.match(page, /property="og:image:alt" content="[^"]+"/);
    for (const [img] of page.matchAll(/<img src="\.\.\/media\/(?:events|work)\/[^>]+>/g)) {
      assert.match(img, /alt="[^"]+"/);
    }
    for (const { src } of project.images || []) {
      if (src.startsWith('work/')) assert.ok(sitemap.includes('/media/' + src + '</image:loc>'));
    }
  }
  assert.doesNotMatch(sitemap, /media\/(education|events)\//);
});
