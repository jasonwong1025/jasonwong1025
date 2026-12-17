import { chart } from './chart.js';

export function setupGallery(gallery) {
  const stage = gallery.querySelector('.case-stage');
  const frames = [...stage.querySelectorAll('figure')];
  if (frames.length < 2) return;
  const controls = gallery.querySelector('.case-controls');
  const [previous, next] = controls.querySelectorAll('button');
  gallery.setAttribute('aria-roledescription', 'carousel');
  gallery.classList.add('ready');
  controls.hidden = false;
  let active = 0;
  const wrap = (i) => (i + frames.length) % frames.length;
  function choose(index) {
    active = wrap(index);
    const focused = stage.contains(document.activeElement);
    frames.forEach((frame, i) => {
      const current = i === active;
      const img = frame.querySelector('img');
      frame.inert = !current;
      frame.classList.toggle('current', current);
      frame.classList.toggle('before', i === wrap(active - 1));
      frame.classList.toggle('after', i === wrap(active + 1));
      if (current || i === wrap(active + 1) || i === wrap(active - 1)) img.loading = 'eager';
    });
    const frame = frames[active];
    const img = frame.querySelector('img');
    stage.classList.toggle(
      'portrait-shot',
      Number(img.getAttribute('width')) < Number(img.getAttribute('height')),
    );
    controls.querySelector('.ordinal').textContent =
      String(active + 1).padStart(2, '0') + ' / ' + String(frames.length).padStart(2, '0');
    controls.querySelector('.frame-name').textContent = frame.querySelector('figcaption').textContent;
    if (focused) frame.querySelector('a').focus({ preventScroll: true });
  }
  previous.onclick = () => choose(active - 1);
  next.onclick = () => choose(active + 1);
  gallery.addEventListener('keydown', (event) => {
    const target = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: frames.length - 1 }[
      event.key
    ];
    if (typeof target !== 'number') return;
    event.preventDefault();
    choose(target);
  });
  let start;
  stage.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) choose(active + (dx < 0 ? 1 : -1));
    },
    { passive: true },
  );
  choose(0);
}

const gallery = document.querySelector('.case-gallery');
if (gallery) setupGallery(gallery);
const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
canvas.className = 'case-dial';
document.querySelector('.case-layout').append(canvas);
if (canvas.getContext('2d')) new ResizeObserver(() => chart(canvas)).observe(canvas);
