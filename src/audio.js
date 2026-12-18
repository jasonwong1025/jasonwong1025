import { sampleRate, synthesize } from './sounds.js';

// D major pentatonic. The five phases and constellation controls share
// pitches but have different attacks and overtones.
const scale = [0, 2, 4, 7, 9];
const cooldown = { tooth: 0.085, wind: 0.52, moon: 0.15, star: 0.12, unfold: 0.24, fold: 0.18 };
const group = { unfold: 'paper', fold: 'paper', seal: 'paper' };

export function createPlayer(context) {
  const buffers = new Map();
  const last = new Map();
  const voices = new Map();
  function fade(key) {
    const voice = voices.get(key);
    if (!voice) return;
    voices.delete(key);
    voice.gain.gain.setTargetAtTime(0, context.currentTime, 0.006);
    voice.source.stop(context.currentTime + 0.035);
  }

  function play(cue, index = 0) {
    const now = context.currentTime;
    if (now - (last.get(cue) ?? -Infinity) < (cooldown[cue] ?? 0.08)) return;
    last.set(cue, now);
    const key = group[cue] ?? cue;
    fade(key);
    if (voices.size >= 4) fade(voices.keys().next().value);
    if (!buffers.has(cue)) {
      const samples = synthesize(cue);
      const buffer = context.createBuffer(1, samples.length, sampleRate);
      buffer.copyToChannel(samples, 0);
      buffers.set(cue, buffer);
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffers.get(cue);
    source.playbackRate.value = 2 ** (scale[index % scale.length] / 12);
    source.connect(gain);
    gain.connect(context.destination);
    voices.set(key, { source, gain });
    source.onended = () => {
      if (voices.get(key)?.source === source) voices.delete(key);
      source.disconnect();
      gain.disconnect();
    };
    source.start();
  }

  function silence() {
    for (const key of voices.keys()) fade(key);
    last.clear();
  }
  return { play, silence };
}

export function initSound(button) {
  const label = button.querySelector('#sound-state');
  let context, player;
  function disable() {
    button.setAttribute('aria-pressed', 'false');
    label.textContent = 'off';
    player?.silence();
    player = null;
    const previous = context;
    context = null;
    if (previous) setTimeout(() => previous.close().catch(() => {}), 45);
  }
  function play(cue, index) {
    if (!document.hidden && context?.state === 'running') player.play(cue, index);
  }
  button.onclick = async () => {
    if (context) return disable();
    let next;
    try {
      next = new AudioContext();
      context = next;
      player = createPlayer(next);
      button.setAttribute('aria-pressed', 'true');
      label.textContent = 'on';
      await next.resume();
      if (context === next) play('wake');
    } catch {
      if (!next || next === context) disable();
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) player?.silence();
  });
  return play;
}

// Follow intent rather than pointer movement within the button. This also
// works when the 3D model is replaced by its static fallback.
export function envelopeSounds(button, dialog, play) {
  let over = false,
    focused = false,
    opened = false;
  let composing = false;
  function update() {
    const open = over || focused;
    if (open === opened) return;
    opened = open;
    if (!composing && !dialog.open) play(open ? 'unfold' : 'fold');
  }
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || dialog.open) return;
    over = true;
    update();
  });
  button.addEventListener('pointerleave', () => {
    over = false;
    update();
  });
  button.addEventListener('focus', () => {
    focused = button.matches(':focus-visible');
    update();
  });
  button.addEventListener('blur', () => {
    focused = false;
    update();
  });
  button.addEventListener('click', () => {
    composing = true;
    play('seal');
  });
  dialog.addEventListener('close', () => {
    composing = false;
    play('fold');
  });
}
