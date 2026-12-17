import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chartPoints, plates } from '../src/constellations.js';

const html = readFileSync('docs/index.html', 'utf8');
const page = (id) => html.split('id="' + id + '"')[1].split('</section>')[0];

test('the archive keeps seven projects in their own categories and client details private', () => {
  const groups = {
    'side-projects': ['Beacon', 'ScreenBlur'],
    'client-work': ['Print &amp; signage', 'Document scanner'],
    'university-projects': ['NextGen Fitness', 'Grocerly', 'APU Auto Centre'],
  };
  for (const [id, names] of Object.entries(groups)) {
    const source = page(id);
    const titles = [...source.matchAll(/<summary>\s*<span>([^<]+)/g)];
    assert.deepEqual(
      titles.map((match) => match[1]),
      names,
    );
    assert.equal((source.match(/<details[^>]+\bopen\b/g) || []).length, 1);
  }
  assert.doesNotMatch(page('client-work'), /href=|github\.com/);
  for (const [id, repos] of [
    ['side-projects', ['beacon', 'screen-blur']],
    ['university-projects', ['capstone', 'mae_assignment', 'oodj-apuasc']],
  ]) {
    for (const repo of repos)
      assert.ok(page(id).includes('href="https://github.com/jasonwong1025/' + repo + '"'));
  }
  assert.ok(page('side-projects').includes('src="media/work/beacon.jpg"'));
});

test('each project has one distinct selectable star, including at a 320px viewport', () => {
  for (const [name, plate] of Object.entries(plates)) {
    const source = html.split('data-plate="' + name + '"')[1].split('</section>')[0];
    assert.equal(plate.projects.length, source.match(/<details /g).length);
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
