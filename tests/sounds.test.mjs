import test from 'node:test';
import assert from 'node:assert/strict';
import { synthesize, sampleRate } from '../src/sounds.js';
import { createPlayer, initSound, envelopeSounds } from '../src/audio.js';

test('each timbre starts and ends at zero with headroom for four overlapping effects', () => {
  for (const cue of [
    'wake',
    'compass',
    'glass',
    'wind',
    'shutter',
    'constellation',
    'star',
    'moon',
    'city',
    'tooth',
    'unfold',
    'fold',
    'seal',
    'tap',
  ]) {
    const signal = synthesize(cue);
    assert.equal(Math.abs(signal[0]), 0);
    assert.equal(Math.abs(signal.at(-1)), 0);
    assert.ok(signal.length < sampleRate * 2);
    let peak = 0;
    for (const value of signal) peak = Math.max(peak, Math.abs(value));
    assert.ok(peak > 0.01 && peak < 0.2, cue);
  }
});

class Context {
  state = 'running';
  currentTime = 0;
  sources = [];
  async resume() {}
  async close() {
    this.state = 'closed';
  }
  createBuffer(channels, length, rate) {
    assert.equal(channels, 1);
    assert.equal(rate, sampleRate);
    return {
      copyToChannel(data) {
        assert.equal(data.length, length);
      },
    };
  }
  createBufferSource() {
    const source = {
      playbackRate: {},
      connect() {},
      disconnect() {},
      start: () => this.sources.push(source),
      stop() {
        this.stopped = true;
      },
    };
    return source;
  }
  createGain() {
    return { connect() {}, disconnect() {}, gain: { setTargetAtTime() {} } };
  }
}

test('fast gestures reuse the buffer, vary pitches and retire earlier sounds', () => {
  const ctx = new Context();
  const player = createPlayer(ctx);
  player.play('moon', 0);
  ctx.currentTime += 0.06;
  player.play('moon', 1);
  assert.equal(ctx.sources.length, 1);
  ctx.currentTime += 0.14;
  player.play('moon', 4);
  const [first, next] = ctx.sources;
  assert.equal(first.buffer, next.buffer);
  assert.ok(next.playbackRate.value > first.playbackRate.value);
  assert.ok(first.stopped);
  first.onended();
  player.play('unfold');
  player.play('seal');
  assert.ok(ctx.sources[2].stopped);
  for (const cue of ['glass', 'city', 'star']) player.play(cue);
  assert.equal(ctx.sources.filter((s) => !s.stopped).length, 4);
  player.silence();
  assert.ok(ctx.sources.every((s) => s.stopped));
});

test('audio is opt-in and goes quiet when hidden or toggled off', async (t) => {
  let context;
  globalThis.AudioContext = class extends Context {
    constructor() {
      super();
      context = this;
    }
  };
  globalThis.document = new EventTarget();
  t.after(() => {
    delete globalThis.document;
    delete globalThis.AudioContext;
  });
  const label = {};
  const button = { querySelector: () => label, setAttribute() {} };
  const play = initSound(button);
  play('glass');
  assert.equal(context, undefined);
  await button.onclick();
  assert.equal(label.textContent, 'on');
  play('glass');
  assert.equal(context.sources.length, 2);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(context.sources.every((s) => s.stopped));
  play('city');
  document.hidden = false;
  await button.onclick();
  assert.equal(label.textContent, 'off');
  play('seal');
  assert.equal(context.sources.length, 2);
});

test('the envelope follows hover and keyboard intent without replay on touch or focus restoration', () => {
  const button = new EventTarget(),
    dialog = new EventTarget(),
    heard = [];
  button.matches = () => true;
  envelopeSounds(button, dialog, (cue) => heard.push(cue));
  function fire(type, pointerType = 'mouse') {
    button.dispatchEvent(Object.assign(new Event(type), { pointerType }));
  }
  fire('pointerenter', 'touch');
  assert.deepEqual(heard, []);
  fire('pointerenter');
  fire('focus');
  fire('pointerleave');
  fire('blur');
  assert.deepEqual(heard, ['unfold', 'fold']);
  fire('focus');
  fire('click');
  fire('blur');
  fire('focus');
  dialog.dispatchEvent(new Event('close'));
  assert.deepEqual(heard, ['unfold', 'fold', 'unfold', 'seal', 'fold']);
});
