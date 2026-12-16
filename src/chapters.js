import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chart } from './chart.js';

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];

function gallery() {
  const showcase = $('.showcase');
  const homes = all('.art');
  const pictures = all('.preview');
  const links = all('.picker a');
  const dial = $('.work-dial');
  showcase.classList.add('tracking');
  $('.plates').append(...pictures);
  chart(dial);
  const observer = new ResizeObserver(() => chart(dial));
  observer.observe($('.display'));

  // The star follows scroll exactly. The iris always finishes opening or closing,
  // even if the reader stops with the two articles equally visible.
  const iris = gsap
    .timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
    .fromTo(
      pictures[1],
      { clipPath: 'circle(0% at 78% 67%)' },
      { clipPath: 'circle(115% at 78% 67%)', duration: 0.85 },
      0,
    )
    // The demo is 16:9, the dashboard 16:10. Fit both without cropping the UI.
    .to('.mount', { height: '90%', top: '5%', duration: 0.85 }, 0)
    .to('.mount', { rotationY: -7, rotationX: 3, scale: 0.95, duration: 0.34, ease: 'power2.out' }, 0)
    .to('.mount', { rotationY: 0, rotationX: 0, scale: 1, duration: 0.58, ease: 'power3.out' }, 0.34);
  let active = -1;
  function show(self, immediate = false) {
    const index = self.progress >= 0.5 ? 1 : 0;
    if (index === active && !immediate) return;
    active = index;
    for (const [i, link] of links.entries()) {
      if (index === i) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
      pictures[i].inert = index !== i;
    }
    if (immediate) iris.progress(index).pause();
    else if (index) iris.play();
    else iris.reverse();
  }
  const sweep = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: homes[0].closest('.project'),
      start: 'center 53%',
      endTrigger: homes[1].closest('.project'),
      end: 'center 53%',
      scrub: 0.22,
      onUpdate: (self) => show(self),
      onRefresh: (self) => show(self, true),
    },
  });
  sweep.to('.picker i', { left: '100%', rotation: 180 }, 0).to(dial, { rotation: 102 }, 0);
  show(sweep.scrollTrigger, true);
  gsap.from('.display', {
    y: 54,
    rotationX: 9,
    rotationY: -12,
    scale: 0.88,
    transformPerspective: 1400,
    ease: 'power2.out',
    scrollTrigger: { trigger: showcase, start: 'top bottom', end: 'top 38%', scrub: 0.35 },
  });
  return () => {
    observer.disconnect();
    for (const [i, home] of homes.entries()) {
      pictures[i].inert = false;
      home.append(pictures[i]);
      links[i].removeAttribute('aria-current');
    }
    showcase.classList.remove('tracking');
  };
}

function inlinePlates() {
  for (const [i, art] of all('.art').entries()) {
    gsap.fromTo(
      art.querySelector('.preview'),
      {
        rotationY: i ? 12 : -12,
        rotationX: 8,
        scale: 0.87,
        y: 32,
        transformPerspective: 1100,
        clipPath: 'inset(8% 0% 8% 0%)',
      },
      {
        rotationY: 0,
        rotationX: 0,
        scale: 1,
        y: 0,
        clipPath: 'inset(-40% -30% -40% -30%)',
        ease: 'power2.out',
        scrollTrigger: { trigger: art, start: 'top bottom', end: 'center 62%', scrub: 0.24 },
      },
    );
  }
}

function hoverEffects() {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  for (const row of all('summary, .discipline')) {
    row.addEventListener(
      'pointermove',
      (e) => {
        row.style.setProperty('--glint', e.clientX - row.getBoundingClientRect().left + 'px');
      },
      options,
    );
  }
  const lenses = [];
  for (const button of all('.preview')) {
    const img = button.querySelector('img');
    const lens = document.createElement('span');
    lens.className = 'loupe';
    lens.setAttribute('aria-hidden', 'true');
    button.append(lens);
    lenses.push(lens);
    const hide = () => lens.classList.remove('visible');
    button.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || !img.naturalWidth || button.inert) return hide();
        const { width: w, height: h, left, top } = button.getBoundingClientRect();
        const x = e.clientX - left,
          y = e.clientY - top;
        // Account for letterboxing when the demo recording and frame differ in aspect.
        const fit = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const width = img.naturalWidth * fit,
          height = img.naturalHeight * fit;
        const u = x - (w - width) / 2,
          v = y - (h - height) / 2;
        if (u < 0 || u > width || v < 0 || v > height) return hide();
        const r = lens.offsetWidth / 2;
        const zoom = 2.12;
        const style = lens.style;
        style.backgroundImage = 'url("' + img.src + '")';
        style.backgroundSize = width * zoom + 'px ' + height * zoom + 'px';
        style.backgroundPosition = r - u * zoom + 'px ' + (r - v * zoom) + 'px';
        style.setProperty('--x', x - r + 'px');
        style.setProperty('--y', y - r + 'px');
        lens.classList.add('visible');
      },
      options,
    );
    for (const event of ['pointerleave', 'pointerdown', 'pointercancel'])
      button.addEventListener(event, hide, options);
    window.addEventListener('scroll', hide, { ...options, passive: true });
  }
  return () => {
    listeners.abort();
    lenses.forEach((lens) => lens.remove());
  };
}

function skills({ rotatable, motion, chime }) {
  const rows = all('.discipline');
  const caption = $('.skill-atlas figcaption span');
  const surface = $('.astrolabe');
  const canvas = $('#skill-model');
  const state = { yaw: 0, tilt: 0, index: 0, zoom: 0.5 };
  let active = 0;
  let draw = () => {};
  const narrow = matchMedia('(max-width: 740px)');
  function select(index) {
    if (index === active) return;
    active = index;
    rows.forEach((row, i) => row.setAttribute('aria-pressed', String(i === index)));
    caption.textContent = rows[index].dataset.example;
    gsap.to(state, {
      index,
      duration: motion.reduced ? 0 : 1.05,
      ease: 'power3.inOut',
      overwrite: 'auto',
      onUpdate: () => draw(),
    });
    if (!motion.reduced && !narrow.matches) {
      gsap.fromTo(
        caption.parentElement,
        { opacity: 0.5, y: 7 },
        { opacity: 1, y: 0, duration: 0.48, overwrite: 'auto' },
      );
    }
    if (narrow.matches) ScrollTrigger.refresh(true);
  }
  for (const [i, row] of rows.entries()) {
    row.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !narrow.matches) select(i);
    });
    row.addEventListener('focus', () => {
      if (row.matches(':focus-visible')) select(i);
    });
    row.addEventListener('click', () => {
      select(i);
      if (!motion.reduced) {
        gsap.fromTo(
          row.querySelector('svg'),
          { scale: 1.6, rotate: '-90deg' },
          {
            scale: 1,
            rotate: '0deg',
            duration: 0.68,
            overwrite: 'auto',
            ease: 'power3.out',
            clearProps: 'transform',
          },
        );
      }
      chime(329.63 * 2 ** (i / 5), 0.7, 0.028);
    });
    row.addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      rows[(i + rows.length + (e.key === 'ArrowUp' ? -1 : 1)) % rows.length].focus();
    });
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./orrery.js')
        .then(({ initAstrolabe }) => {
          draw = initAstrolabe(canvas, state);
          surface.classList.add('live');
          const orient = $('.orient');
          rotatable(
            orient,
            state,
            () => {
              select((active + 1) % rows.length);
              chime(329.63 * 2 ** (active / 5), 0.8, 0.028);
            },
            draw,
            0.24,
          );
          // Let the outer ring tip towards the visitor without affecting the drag angle.
          const tip = gsap.quickTo(state, 'tilt', { duration: 0.6, ease: 'power2.out', onUpdate: draw });
          orient.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse' || e.buttons || motion.reduced || motion.paused) return;
            const bounds = orient.getBoundingClientRect();
            tip(((e.clientY - bounds.top) / bounds.height - 0.5) * 0.25);
          });
          orient.addEventListener('pointerleave', (e) => {
            if (e.pointerType === 'mouse' && !e.buttons && !motion.reduced) tip(0);
          });
        })
        .catch(() => surface.classList.remove('live'));
    },
    { rootMargin: '450px' },
  );
  observer.observe(surface);
  canvas.addEventListener('webglcontextlost', () => surface.classList.remove('live'));
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      state,
      { zoom: 0 },
      {
        zoom: 1,
        onUpdate: () => draw(),
        ease: 'none',
        scrollTrigger: { trigger: '.skill-atlas', start: 'top bottom', end: 'bottom top', scrub: 0.32 },
      },
    );
  });
}

export function initChapters(controls) {
  const media = gsap.matchMedia();
  media.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      wide: '(min-width: 900px) and (min-height: 610px)',
    },
    ({ conditions }) => {
      if (!conditions.motion) return;
      if (conditions.wide) return gallery();
      inlinePlates();
    },
  );
  media.add(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    hoverEffects,
  );
  skills(controls);
}

export function animateChapters() {
  gsap.to('.reading-line', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: true },
  });
  for (const head of all('.section-head')) {
    gsap.fromTo(
      head.children,
      { opacity: 0, y: 42, clipPath: 'inset(0% -5% 85% -5%)' },
      {
        opacity: 1,
        y: 0,
        clipPath: 'inset(-15% -5% -20% -5%)',
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: head, start: 'top 96%', end: 'top 66%', scrub: 0.33 },
      },
    );
  }
  for (const story of all('.story')) {
    gsap.from(story.children, {
      opacity: 0.08,
      y: 38,
      stagger: 0.105,
      ease: 'power2.out',
      scrollTrigger: { trigger: story, start: 'top 98%', end: 'top 53%', scrub: 0.28 },
    });
  }
  for (const row of all('.index details, .discipline, .history > div, .intro > p')) {
    gsap.from(row, {
      opacity: 0.22,
      y: 30,
      ease: 'power1.out',
      scrollTrigger: { trigger: row, start: 'top 99%', end: 'top 77%', scrub: 0.23 },
    });
  }
  gsap.from('.history-thread i', {
    scaleY: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.history', start: 'top 68%', end: 'bottom 56%', scrub: 0.28 },
  });
  gsap.from('.contact-inner > :not(.contact-star)', {
    y: 48,
    opacity: 0.1,
    stagger: 0.14,
    ease: 'power1.out',
    scrollTrigger: { trigger: '.contact', start: 'top 90%', end: 'bottom bottom', scrub: 0.3 },
  });
}
