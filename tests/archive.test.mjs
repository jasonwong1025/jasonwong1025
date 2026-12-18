import { projects, categories } from '../content/projects.mjs';
import { filterProjects } from '../src/archive.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chartPoints, plates } from '../src/constellations.js';

const html = readFileSync('docs/index.html', 'utf8');
const page = (id) => html.split('id="' + id + '"')[1].split('</section>')[0];

test('every category links to its project pages and keeps private client material out', () => {
  for (const category of categories) {
    const members = projects.filter((p) => p.category === category.id);
    if (!members.length) continue;
    const source = page(category.id);
    assert.equal((source.match(/<details[^>]+\bopen\b/g) || []).length, 1);
    assert.equal(source.match(/<summary>/g).length, members.length);
    for (const p of members) {
      const href = 'projects/' + p.id + '.html';
      assert.ok(source.includes('href="' + href + '"'));
      if (p.repo) assert.ok(source.includes('href="https://github.com/jasonwong1025/' + p.repo + '"'));
      const project = readFileSync('docs/' + href, 'utf8');
      for (const image of p.images || []) assert.ok(project.includes('src="../media/' + image.src + '"'));
      assert.equal((project.match(/<figure>/g) || []).length, p.images?.length || 0);
      assert.equal((project.match(/<li>/g) || []).length, p.notes.length);
      assert.doesNotMatch(project, /\+60\d{8,}|pic_pixel|arcade_machine/i);
      if (['print-signage', 'document-scanner'].includes(p.id)) assert.doesNotMatch(project, /https?:\/\/github.com/);
    }
  }
  assert.doesNotMatch(page('print-signage').split('</details>')[0], /href="https?:|github\.com/);
  for (const name of ['GammaShield', 'Quora Chat']) assert.ok(page('hackathons').includes(name));
  assert.ok(page('university-projects').includes('Grocerly'));
  assert.ok(page('side-projects').includes('src="media/work/beacon.jpg"'));
});

test('In Production links to both scanner listings from the archive and project page', () => {
  const archive = page('client-work');
  assert.ok(archive.includes('<h4>In Production</h4>'));
  for (const source of [archive, readFileSync('docs/projects/document-scanner.html', 'utf8')]) {
    assert.ok(source.includes('https://play.google.com/store/apps/details?id=com.codespace.ai.ocrmobileapp&amp;hl=en'));
    assert.ok(source.includes('https://apps.apple.com/us/app/codespace-ai-ocr-scanner/id6760249536'));
  }
});

test('Minigames comes last and LUMO links to the game and its gallery', () => {
  const ids = [...html.matchAll(/<section class="archive-page" id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(ids, [
    'client-work',
    'hackathons',
    'university-projects',
    'side-projects',
    'minigames',
  ]);
  const games = page('minigames');
  assert.match(games, /data-plate="pegasus"/);
  assert.match(games, /class="game-cover" href="https:\/\/lumo\.jasonwong\.top\/"/);
  assert.match(games, /href="projects\/lumo.html"/);
  const gallery = readFileSync('docs/projects/lumo.html', 'utf8');
  assert.match(gallery, /href="https:\/\/lumo\.jasonwong\.top\/"/);
  assert.equal(
    new Set([...gallery.matchAll(/<img src="..\/media\/work\/lumo\/([^"]+)"/g)].map((match) => match[1]))
      .size,
    5,
  );
});

test('the index combines words, technology and category across a large collection', () => {
  const rows = Array.from({ length: 250 }, (_, i) => ({
    category: categories[i % categories.length].id,
    search: 'project ' + i + ' flutter',
  }));
  assert.equal(filterProjects(rows, '', '').length, 250);
  assert.deepEqual(filterProjects(rows, 'minigames', '  FLUTTER  249  '), [rows[249]]);
  assert.deepEqual(filterProjects(rows, 'client-work', '249'), []);
  assert.deepEqual(filterProjects(rows, '', 'unknown'), []);
});

test('each chart has distinct selectable stars, including at a 320px viewport', () => {
  for (const plate of Object.values(plates)) {
    assert.ok(plate.projects.length > 0);
    const points = chartPoints(plate);
    const linked = new Set(plate.trace.flat());
    const scale = (320 * 0.86) / 1200;
    for (const [i, star] of plate.projects.entries()) {
      assert.ok(linked.has(star));
      const [x, y] = points[star];
      assert.ok(Math.min(x, 1200 - x, y, 1000 - y) * scale >= 23);
      for (const other of plate.projects.slice(0, i)) {
        const [u, v] = points[other];
        assert.ok(Math.hypot(u - x, v - y) * scale >= 46);
      }
    }
  }
});

test('the 3D scroll fits three portrait screens in order and preserves a wide cover', async (t) => {
  const { screens } = await import('../src/screens.js');
  const wide = { naturalWidth: 1728, naturalHeight: 972 };
  assert.equal(screens([wide]), wide);
  const phones = Array.from({ length: 3 }, () => ({ naturalWidth: 576, naturalHeight: 1080 }));
  const draws = [];
  const context = {
    createLinearGradient() {
      return { addColorStop() {} };
    },
    fillRect() {},
    strokeRect() {},
    drawImage(...args) {
      draws.push(args);
    },
  };
  const sheet = { getContext: () => context };
  globalThis.document = { createElement: () => sheet };
  t.after(() => delete globalThis.document);
  assert.equal(screens(phones), sheet);
  assert.equal(draws.length, 3);
  let edge = 0;
  for (const [i, [image, x, y, w, h]] of draws.entries()) {
    assert.equal(image, phones[i]);
    assert.ok(x > edge && x + w < sheet.width && y > 0 && y + h < sheet.height);
    assert.ok(Math.abs(w / h - image.naturalWidth / image.naturalHeight) < 0.001);
    edge = x + w;
  }
});

test('production and app previews use the gallery assets in the archive', () => {
  assert.doesNotMatch(page('print-signage').split('</details>')[0], /<img/);
  for (const id of ['document-scanner', 'apu-asc', 'nextgen-fitness', 'screenblur']) {
    const entry = page(id).split('</details>')[0];
    const shots = projects.find((project) => project.id === id).images.slice(0, 3);
    assert.equal(shots.length, 3);
    assert.match(entry, /class="out case-link"[^>]*><span class="proof-strip"/);
    for (const shot of shots) assert.ok(entry.includes('src="media/' + shot.src + '"'), shot.src);
  }
});

test('both hackathon demos play inline on their project pages', () => {
  for (const id of ['gammashield', 'quora-chat']) {
    const project = readFileSync('docs/projects/' + id + '.html', 'utf8');
    const video = projects.find((p) => p.id === id).youtube;
    assert.match(video, /^[\w-]{11}$/);
    assert.ok(project.includes('href="#demo"'));
    assert.ok(project.includes('src="https://www.youtube-nocookie.com/embed/' + video + '?playsinline=1'));
    assert.match(project, /<iframe title="[^"]+"[^>]+allowfullscreen>/);
  }
});
