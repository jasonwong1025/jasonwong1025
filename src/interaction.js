import { gsap } from 'gsap';

// Manual input and the idle rotation share one angle, so grabbing or
// releasing the model never snaps it back to an earlier orientation.
export function cityRotation(state, render) {
  const radiansPerMs = (2 * Math.PI) / 90000;
  let idle = 0;
  return {
    manual() {
      idle = 0;
      render();
    },
    advance(elapsed, suspended) {
      if (suspended) {
        idle = 0;
        return;
      }
      const dt = Math.min(elapsed, 64);
      idle += dt;
      // Leave the chosen view still briefly, then ease up to cruising speed.
      if (idle <= 750) return;
      const t = Math.min(1, (idle - 750) / 1200);
      state.yaw += radiansPerMs * dt * t * t * (3 - 2 * t);
      render();
    },
  };
}

export function initPointer() {
  gsap
    .matchMedia()
    .add(
      '(pointer:fine) and (hover:hover) and (forced-colors:none) and (prefers-reduced-motion:no-preference)',
      () => {
        const abort = new AbortController();
        const options = { signal: abort.signal, passive: true };
        const aim = document.createElement('div');
        aim.className = 'compass';
        aim.setAttribute('aria-hidden', 'true');
        aim.innerHTML = '<span><b></b></span><svg><use href="#star"/></svg><i></i>';
        const orbit = aim.querySelector('span');
        const pulse = aim.querySelector('i');
        document.body.append(aim);
        const hide = () => document.body.classList.remove('aiming');
        let last,
          bearing = 0;
        function move(e) {
          if (
            document.documentElement.classList.contains('loading') ||
            e.pointerType !== 'mouse' ||
            document.querySelector('dialog[open]') ||
            e.target.closest('input,textarea,select,[contenteditable]')
          )
            return hide();
          const x = e.clientX,
            y = e.clientY;
          aim.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
          if (Math.hypot(e.movementX, e.movementY) > 2) {
            const direction = Math.atan2(e.movementY, e.movementX);
            bearing += Math.atan2(Math.sin(direction - bearing), Math.cos(direction - bearing));
            orbit.style.setProperty('--bearing', bearing + 'rad');
          }
          if (last !== e.target) {
            last = e.target;
            const control = last.closest('a,summary,button');
            aim.dataset.kind = !control
              ? 'rest'
              : control.matches('.turn,.spin,.orient')
                ? 'drag'
                : control.matches('.preview,.exhibit')
                  ? 'view'
                  : 'link';
          }
          document.body.classList.add('aiming');
        }
        window.addEventListener('pointermove', move, options);
        window.addEventListener(
          'pointerdown',
          (e) => {
            move(e);
            pulse.animate(
              [
                { transform: 'scale(.6)', opacity: 1 },
                { transform: 'scale(2.6)', opacity: 0 },
              ],
              { duration: 500, easing: 'ease-out' },
            );
            orbit.animate([{ rotate: '0deg' }, { rotate: '90deg' }], {
              duration: 400,
              easing: 'ease-out',
            });
          },
          options,
        );
        document.documentElement.addEventListener('pointerleave', hide, options);
        window.addEventListener('blur', hide, options);
        document.addEventListener('keydown', hide, options);
        return () => {
          hide();
          abort.abort();
          aim.remove();
        };
      },
    );
}

export function initViewer(motion, play = () => {}) {
  const box = document.getElementById('lightbox');
  const slide = box.querySelector('.slide');
  const caption = box.querySelector('.caption');
  const original = box.querySelector('.original');
  const sources = [...document.querySelectorAll('.preview, .exhibit')];
  const frames = sources.flatMap((source) =>
    Array.from(source.querySelectorAll('img'), (image) => ({ source, image })),
  );
  const lens = document.createElement('span');
  lens.className = 'loupe';
  lens.setAttribute('aria-hidden', 'true');
  const hideLens = () => lens.remove();
  slide.addEventListener('pointerleave', hideLens);
  box.addEventListener('close', () => {
    hideLens();
    play('tap');
  });
  slide.addEventListener('pointermove', (event) => {
    if (motion.reduced || event.pointerType !== 'mouse') return hideLens();
    const image = slide.querySelector('img');
    if (!image.naturalWidth) return;
    const rect = slide.getBoundingClientRect();
    const fit = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    const width = image.naturalWidth * fit,
      height = image.naturalHeight * fit;
    const x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    const left = (rect.width - width) / 2,
      top = (rect.height - height) / 2;
    if (x < left || y < top || x > left + width || y > top + height) return hideLens();
    if (!lens.isConnected) {
      lens.style.backgroundImage = 'url("' + image.src + '")';
      slide.append(lens);
    }
    const r = lens.offsetWidth / 2;
    const cx = Math.max(r, Math.min(rect.width - r, x)),
      cy = Math.max(r, Math.min(rect.height - r, y));
    const zoom = 2;
    lens.style.transform = 'translate3d(' + (cx - r) + 'px,' + (cy - r) + 'px,0)';
    lens.style.backgroundSize = width * zoom + 'px ' + height * zoom + 'px';
    lens.style.backgroundPosition =
      r + (x - cx) - (x - left) * zoom + 'px ' + (r + (y - cy) - (y - top) * zoom) + 'px';
  });
  let current = 0;
  function display(index, direction = 0) {
    current = (index + frames.length) % frames.length;
    const { source, image } = frames[current];
    const img = image.cloneNode();
    img.hidden = false;
    original.href = img.src;
    caption.textContent = source.dataset.caption || img.alt;
    box.querySelector('.folio').textContent =
      String(current + 1).padStart(2, '0') + ' / ' + String(frames.length).padStart(2, '0');
    slide.replaceChildren(img);
    play('shutter');
    if (!motion.reduced)
      gsap.from(img, {
        opacity: 0.1,
        xPercent: direction * 6,
        scale: 0.96,
        duration: 0.52,
        ease: 'power3.out',
      });
  }
  sources.forEach((source) => {
    const first = frames.findIndex((frame) => frame.source === source);
    const count = source.querySelectorAll('img').length;
    source.onclick = (event) => {
      if (event?.metaKey || event?.ctrlKey || event?.shiftKey) return;
      event?.preventDefault();
      // The model is a single button. Open the phone nearest a pointer tap.
      let offset = 0;
      if (count > 1 && event?.detail) {
        const bounds = source.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const margin = source.closest('.modelled') ? 0.14 : 0;
        offset = Math.min(count - 1, Math.max(0, Math.floor(((x - margin) * count) / (1 - 2 * margin))));
      }
      display(first + offset);
      box.showModal();
    };
  });
  const step = (direction) => display(current + direction, direction);
  box.querySelector('.next').onclick = () => step(1);
  box.querySelector('.prev').onclick = () => step(-1);
  box.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let start;
  slide.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  slide.addEventListener('touchend', (e) => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX,
      dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    start = null;
  });
}
