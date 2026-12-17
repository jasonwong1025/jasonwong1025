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
    return node;
  });
  page.children.set('[data-image="gammashield"]', items[0]);
  page.children.set('[data-image="quora-chat"]', items[4]);
  page.children.set('.record.exhibit', items[5]);
  page.querySelectorAll = (selector) => {
    if (selector === '.archive .exhibit') return [items[6]];
    assert.equal(selector, '#muba .exhibit');
    return items.slice(1, 4);
  };
  globalThis.document = page;
  t.after(() => {
    delete globalThis.document;
  });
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
  box.fire('keydown', { key: 'ArrowRight' });
  check(0);
  box.fire('keydown', { key: 'ArrowLeft' });
  check(6);
  box.querySelector('.next').onclick();
  check(0);
  box.querySelector('.prev').onclick();
  check(6);
  slide.fire('touchstart', { touches: [{ clientX: 150, clientY: 10 }] });
  slide.fire('touchend', { changedTouches: [{ clientX: 50, clientY: 16 }], touches: [] });
  check(0);
});
