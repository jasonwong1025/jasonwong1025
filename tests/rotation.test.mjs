import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';

test('project slides rotate after 4.5 seconds and respect reading, visibility and motion preferences', () => {
  const node = (children = {}) => ({
    classList: { add() {}, toggle() {} },
    setAttribute() {},
    contains: () => false,
    querySelector: (key) => children[key],
    addEventListener(key, fn) { this[key] = fn; },
  });
  const frames = [0, 1, 2].map((i) => node({
    img: { complete: true, getAttribute: () => '100' },
    figcaption: { textContent: String(i) },
  }));
  const stage = node();
  stage.querySelectorAll = () => frames;
  const caption = {};
  const arrows = [{}, {}];
  const controls = node({ p: node(), '.ordinal': {}, '.frame-name': caption });
  controls.querySelectorAll = () => arrows;
  const gallery = node({ '.case-stage': stage, '.case-controls': controls });
  let toggle, observe, tick;
  gallery.append = (button) => { toggle = button; };
  const document = node({ '.case-gallery': gallery, '.case-layout': { append() {} } });
  document.createElement = () => ({ ...node(), getContext: () => null });
  const motion = node();
  motion.matches = false;
  const bundle = readFileSync('docs/bundle/project.js', 'utf8');
  runInNewContext(transformSync(bundle, { format: 'iife' }).code, {
    document, matchMedia: () => motion,
    IntersectionObserver: class {
      constructor(fn) { observe = fn; }
      observe() {}
    },
    setTimeout(fn, delay) {
      assert.equal(delay, 4500);
      tick = fn;
    },
    clearTimeout() { tick = null; },
  });
  observe([{ isIntersecting: true }]);
  for (const name of ['1', '2', '0']) {
    tick();
    assert.equal(caption.textContent, name);
  }
  stage.pointerenter({ pointerType: 'mouse' });
  assert.equal(tick, null);
  stage.pointerleave();
  arrows[1].onclick();
  tick();
  assert.equal(caption.textContent, '2');
  toggle.onclick();
  assert.equal(tick, null);
  toggle.onclick();
  tick();
  assert.equal(caption.textContent, '0');
  observe([{ isIntersecting: false }]);
  assert.equal(tick, null);
  observe([{ isIntersecting: true }]);
  motion.matches = true;
  motion.change();
  assert.equal(tick, null);
});
