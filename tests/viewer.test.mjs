import assert from 'node:assert/strict';
import test from 'node:test';
import { initViewer } from '../src/interaction.js';

class Element extends EventTarget {
  children = new Map();
  querySelector(selector) {
    if (!this.children.has(selector)) this.children.set(selector, new Element());
    return this.children.get(selector);
  }
  replaceChildren(image) {
    this.children.set('img', image);
  }
  fire(type, properties) {
    this.dispatchEvent(Object.assign(new Event(type), properties));
  }
}

test('the project gallery keeps captions and full-size links in sync across mouse, keys and swipes', (t) => {
  const page = new Element();
  const box = new Element();
  page.createElement = () => ({ setAttribute() {}, remove() {} });
  page.getElementById = () => box;
  box.showModal = () => {
    box.open = true;
  };
  const items = Array.from({ length: 7 }, (_, i) => {
    const node = new Element();
    node.dataset = { caption: 'photo ' + i };
    node.querySelector('img').cloneNode = () => ({ src: 'source' + i, hidden: i === 6 });
    node.querySelectorAll = () => [node.querySelector('img')];
    return node;
  });
  page.querySelectorAll = () => items;
  globalThis.document = page;
  t.after(() => {
    delete globalThis.document;
  });
  // The last button contains two phone screens with distinct descriptions.
  items[6].dataset = {};
  items[6].querySelectorAll = () =>
    [6, 7].map((i) => ({ cloneNode: () => ({ src: 'source' + i, alt: 'photo ' + i }) }));
  initViewer({ reduced: true });
  const slide = box.querySelector('.slide');
  function check(i) {
    assert.ok(box.open);
    assert.equal(box.querySelector('.original').href, 'source' + i);
    assert.equal(box.querySelector('.caption').textContent, 'photo ' + i);
    assert.equal(slide.querySelector('img').hidden, false);
    assert.equal(slide.querySelector('img').src, 'source' + i);
  }
  items.forEach((entry, i) => {
    box.open = false;
    entry.onclick();
    check(i);
  });
  items[6].getBoundingClientRect = () => ({ left: 100, width: 600 });
  items[6].closest = () => true;
  items[6].onclick({ detail: 1, clientX: 580, preventDefault() {} });
  check(7);
  items[6].onclick({ detail: 0, preventDefault() {} });
  check(6);
  box.fire('keydown', { key: 'ArrowRight' });
  check(7);
  box.fire('keydown', { key: 'ArrowRight' });
  check(0);
  box.fire('keydown', { key: 'ArrowLeft' });
  check(7);
  box.querySelector('.next').onclick();
  check(0);
  box.querySelector('.prev').onclick();
  check(7);
  slide.fire('touchstart', { touches: [{ clientX: 150, clientY: 10 }] });
  slide.fire('touchend', { changedTouches: [{ clientX: 50, clientY: 16 }], touches: [] });
  check(0);
});
