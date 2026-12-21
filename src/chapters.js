import { screens } from './screens.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chart } from './chart.js';
import { initSkills } from './skills.js';

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];

// Keep the original images and buttons as keyboard targets and as WebGL fallbacks.
function atlas() {
  const scene = $('.showcase');
  const canvas = $('#atlas');
  const pictures = all('.preview');
  const groups = pictures.map((button) => [...button.querySelectorAll('img')]);
  const state = { turn: 0, open: 1, px: 0, py: 0 };
  const copies = pictures.map((button) => {
    const copy = document.createElement('canvas');
    copy.setAttribute('aria-hidden', 'true');
    button.append(copy);
    return copy;
  });
  const poses = copies.map((_, turn) => ({ turn, open: 1 }));
  let draw;
  const paint = () => {
    if (draw && scene.classList.contains('tracking')) draw(state);
  };
  const paintArticle = (i) => {
    if (draw && !scene.classList.contains('tracking')) draw(poses[i], copies[i]);
  };
  function layout() {
    if (!draw) return;
    if (scene.classList.contains('tracking')) paint();
    else poses.forEach((_, i) => paintArticle(i));
  }
  canvas.addEventListener('webglcontextlost', () => {
    draw = null;
    scene.classList.remove('modelled');
  });
  const ready = Promise.all([
    import('./orrery.js'),
    ...groups.flat().map((image) => Promise.resolve().then(() => image.decode())),
  ])
    .then(async ([models]) => {
      draw = await models.initAtlas(canvas, groups.map(screens));
      scene.classList.add('modelled');
      layout();
      new ResizeObserver(layout).observe(scene);
    })
    .catch((error) => {
      scene.classList.remove('modelled');
      console.warn('Using the original project screenshots.', error);
    });
  return { ready, state, paint, layout, poses, paintArticle };
}

function gallery({ state, paint, layout }, { motion, play }) {
  const showcase = $('.showcase');
  const homes = all('.art');
  const pictures = all('.preview');
  const links = all('.picker a');
  const dial = $('.work-dial');
  const display = $('.display');
  showcase.classList.add('tracking');
  $('.plates').append(...pictures);
  chart(dial);
  const observer = new ResizeObserver(() => {
    chart(dial);
    layout();
  });
  observer.observe(display);
  // Pointer tilt and scroll can update together. Draw their combined pose once.
  let nextFrame;
  const queueFrame = () => {
    nextFrame ??= requestAnimationFrame(() => {
      nextFrame = null;
      paint();
    });
  };
  const leanX = gsap.quickTo(state, 'px', { duration: 0.6, ease: 'power2.out', onUpdate: queueFrame });
  const leanY = gsap.quickTo(state, 'py', { duration: 0.6, ease: 'power2.out', onUpdate: queueFrame });
  function orient(e) {
    if (e.pointerType !== 'mouse' || motion.paused) return;
    const rect = display.getBoundingClientRect();
    leanX((2 * (e.clientX - rect.left)) / rect.width - 1);
    leanY((2 * (e.clientY - rect.top)) / rect.height - 1);
  }
  function reset() {
    leanX(0);
    leanY(0);
  }
  display.addEventListener('pointermove', orient);
  display.addEventListener('pointerleave', reset);
  // Ease through two half-turns. The compass faces the visitor briefly at
  // the midpoint while the second chart winds onto the other side.
  const turnEase = (t) => t - (0.94 * Math.sin(4 * Math.PI * t)) / (4 * Math.PI);
  let visible = -1;
  function selectPicture(index) {
    if (visible === index) return;
    visible = index;
    pictures.forEach((picture, i) => {
      picture.inert = index !== i;
    });
  }
  const last = homes.length - 1;
  let active = -1;
  let centers;
  function show(self, immediate = false) {
    if (immediate || !centers) {
      centers = homes.map((home) => {
        const rect = home.closest('.project').getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
    }
    const y = centers[0] + self.progress * (centers[last] - centers[0]);
    let index = 0;
    while (index < last && y >= (centers[index] + centers[index + 1]) / 2) index++;
    if (index === active && !immediate) return;
    if (active >= 0 && !immediate && !motion.paused && showcase.classList.contains('modelled'))
      play('wind');
    active = index;
    links.forEach((link, i) => {
      if (index === i) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    gsap.killTweensOf(state, 'turn');
    if (immediate || !showcase.classList.contains('modelled')) {
      selectPicture(index);
      state.turn = index;
      queueFrame();
      return;
    }
    gsap.to(state, {
      turn: index,
      duration: 1.4,
      ease: turnEase,
      onUpdate() {
        selectPicture(Math.round(state.turn));
        queueFrame();
      },
    });
  }
  const sweep = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: homes[0].closest('.project'),
      start: 'center 53%',
      endTrigger: homes[last].closest('.project'),
      end: last ? 'center 53%' : 'bottom 53%',
      scrub: 0.25,
      onUpdate: (self) => show(self),
      onRefresh: (self) => show(self, true),
    },
  });
  sweep.to('.picker i', { left: '100%', rotation: 180 }, 0).to(dial, { rotation: 110 }, 0);
  show(sweep.scrollTrigger, true);
  gsap.fromTo(
    state,
    { open: 0.08 },
    {
      open: 1,
      ease: 'power2.out',
      onUpdate: queueFrame,
      scrollTrigger: { trigger: showcase, start: 'top 98%', end: 'top 31%', scrub: 0.45 },
    },
  );
  layout();
  return () => {
    gsap.killTweensOf(state, 'turn');
    cancelAnimationFrame(nextFrame);
    observer.disconnect();
    display.removeEventListener('pointermove', orient);
    display.removeEventListener('pointerleave', reset);
    homes.forEach((home, i) => {
      pictures[i].inert = false;
      home.append(pictures[i]);
      links[i].removeAttribute('aria-current');
    });
    showcase.classList.remove('tracking');
    layout();
  };
}
function inlinePlates({ poses, paintArticle, layout }) {
  for (const [i, art] of all('.art').entries()) {
    const range = { trigger: art, start: 'top bottom', end: 'center 62%', scrub: 0.24 };
    // Unroll each chart independently. The buttons share one renderer
    // and retain their last frames while the charts are fully open.
    gsap.fromTo(
      poses[i],
      { open: 0.3, turn: i ? i - 0.5 : 0.5 },
      {
        open: 1,
        turn: i,
        ease: 'power1.inOut',
        onUpdate: () => paintArticle(i),
        scrollTrigger: { ...range },
      },
    );
    gsap.fromTo(
      art.querySelector('.preview'),
      { scale: 0.93, y: 32 },
      { scale: 1, y: 0, ease: 'power2.out', scrollTrigger: range },
    );
  }
  return () => {
    poses.forEach((pose, turn) => Object.assign(pose, { open: 1, turn }));
    layout();
  };
}

function hoverEffects() {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  for (const row of all('summary')) {
    row.addEventListener(
      'pointermove',
      (e) => {
        row.style.setProperty('--glint', e.clientX - row.getBoundingClientRect().left + 'px');
      },
      options,
    );
  }
  return () => listeners.abort();
}

function skills({ rotatable, motion, play }) {
  const surface = $('.astrolabe');
  const canvas = $('#skill-model');
  const state = { yaw: 0, tilt: 0, index: 0, zoom: 0.5 };
  let draw = () => {};
  const dial = initSkills($('.skills'), {
    motion,
    play,
    refresh: () => ScrollTrigger.refresh(true),
    turn(index) {
      gsap.to(state, {
        index,
        duration: motion.reduced || motion.paused ? 0 : 0.88,
        ease: 'power3.inOut',
        overwrite: 'auto',
        onUpdate: () => {
          dial.track(state.index);
          draw();
        },
      });
    },
  });
  const ready = import('./orrery.js')
    .then(({ initAstrolabe }) => {
      draw = initAstrolabe(canvas, state);
      surface.classList.add('live');
      const orient = $('.orient');
      rotatable(orient, state, dial.advance, draw, 0.24);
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
  return ready;
}

// The poster is rendered from the closed model. Keep the button independent
// of WebGL so that losing a context never disables the contact form.
async function letter(motion) {
  const button = $('.write');
  const surface = $('.letter');
  const canvas = $('.envelope');
  const dial = $('.letter-dial');
  const state = { open: 0, px: 0, py: 0 };
  new ResizeObserver(() => chart(dial)).observe(dial);
  canvas.addEventListener('webglcontextlost', () => surface.classList.remove('live'));
  try {
    const [{ initLetter }] = await Promise.all([
      import('./orrery.js'),
      document.fonts.load('italic 400 94px Cormorant'),
    ]);
    const draw = initLetter(canvas, state);
    surface.classList.add('live');
    const media = gsap.matchMedia();
    media.add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
      const controller = new AbortController();
      const options = { signal: controller.signal };
      const lean = (key) =>
        gsap.quickTo(state, key, { duration: 0.52, ease: 'power2.out', onUpdate: draw });
      const x = lean('px');
      const y = lean('py');
      let over = false;
      function reveal() {
        const open = over || button.matches(':focus-visible');
        if (!over) {
          x(0);
          y(0);
        }
        gsap.to(state, {
          open: open ? 1 : 0,
          duration: motion.paused ? 0 : open ? 0.94 : 0.7,
          ease: 'power1.inOut',
          overwrite: 'auto',
          onUpdate: draw,
        });
      }
      button.addEventListener(
        'pointerenter',
        (event) => {
          if (event.pointerType !== 'mouse') return;
          over = true;
          reveal();
        },
        options,
      );
      button.addEventListener(
        'pointerleave',
        () => {
          over = false;
          reveal();
        },
        options,
      );
      button.addEventListener(
        'pointermove',
        (event) => {
          if (!over || motion.paused) return;
          const box = button.getBoundingClientRect();
          x(((event.clientX - box.left) * 2) / box.width - 1);
          y(((event.clientY - box.top) * 2) / box.height - 1);
        },
        options,
      );
      button.addEventListener('focus', reveal, options);
      button.addEventListener('blur', reveal, options);
      return () => {
        controller.abort();
        gsap.killTweensOf(state);
        Object.assign(state, { open: 0, px: 0, py: 0 });
        draw();
      };
    });
    media.add('(hover: none) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        state,
        { open: 0 },
        {
          open: 1,
          ease: 'none',
          onUpdate: draw,
          scrollTrigger: { trigger: surface, start: 'top 88%', end: 'clamp(center 60%)', scrub: 0.34 },
        },
      );
      return draw;
    });
  } catch (error) {
    console.warn('Displaying the sealed letter.', error);
  }
}

export function initChapters(controls) {
  const instrument = atlas();
  const media = gsap.matchMedia();
  media.add(
    {
      motion: '(prefers-reduced-motion: no-preference)',
      wide: '(min-width: 900px) and (min-height: 610px)',
    },
    ({ conditions }) => {
      if (!conditions.motion) return;
      if (conditions.wide) return gallery(instrument, controls);
      return inlinePlates(instrument);
    },
  );
  media.add(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    hoverEffects,
  );
  return [instrument.ready, skills(controls), letter(controls.motion)];
}

export function animateChapters() {
  gsap.to('.reading-line', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: true },
  });
  for (const head of all('.section-head')) {
    gsap.fromTo(
      head,
      { '--sweep': '-1%' },
      {
        '--sweep': '124%',
        ease: 'none',
        scrollTrigger: { trigger: head, start: 'top 85%', end: 'top 10%', scrub: 0.35 },
      },
    );
    gsap.fromTo(
      [...head.children].filter((child) => !child.matches('.skill-switch')),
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
  for (const row of all('.archive-head, .period article, .intro > p')) {
    gsap.from(row, {
      opacity: 0.22,
      y: 30,
      ease: 'power1.out',
      scrollTrigger: { trigger: row, start: 'top 99%', end: 'top 77%', scrub: 0.23 },
    });
  }

  gsap.from('.archive-pages', {
    opacity: 0.1,
    y: 56,
    ease: 'power1.out',
    scrollTrigger: { trigger: '.archive', start: 'top 90%', end: 'top 42%', scrub: 0.38 },
  });
  const stage = $('.stage-photo');
  gsap.fromTo(
    '.portrait img',
    { scale: 1.13, yPercent: -3 },
    {
      scale: 1.02,
      yPercent: 0,
      ease: 'none',
      scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom 26%', scrub: 0.38 },
    },
  );
  gsap.fromTo(
    '.portrait',
    { clipPath: 'inset(8% 16% 8% 16%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      ease: 'power2.out',
      scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 25%', scrub: 0.4 },
    },
  );
  gsap.from('.result > *', {
    y: 35,
    opacity: 0,
    stagger: 0.15,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.result', start: 'top 96%', end: 'top 48%', scrub: 0.32 },
  });
  gsap.from('.astrolabe', {
    scale: 0.72,
    rotation: -22,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.skill-atlas', start: 'top bottom', end: 'top 29%', scrub: 0.42 },
  });
  // GSAP folds CSS translate into inline transforms. Animate the artwork only,
  // so the buttons can drop their dial offset when they become list rows.
  gsap.from('.phase img', {
    y: 9,
    opacity: 0.12,
    stagger: 0.12,
    scrollTrigger: { trigger: '#skill-browser', start: 'top 94%', end: 'top 66%', scrub: 0.28 },
  });
  gsap.fromTo(
    '.skill-dial > svg',
    { clipPath: 'inset(0 100% 0 0)' },
    {
      clipPath: 'inset(0 0% 0 0)',
      ease: 'power1.inOut',
      scrollTrigger: { trigger: '#skill-browser', start: 'top 94%', end: 'top 66%', scrub: 0.28 },
    },
  );
  for (const period of all('.period')) {
    const reveal = gsap.timeline({
      scrollTrigger: { trigger: period, start: 'top 96%', end: 'top 56%', scrub: 0.4 },
    });
    reveal
      .fromTo(period, { '--glint': '-35%' }, { '--glint': '135%', ease: 'none', duration: 1 })
      .from(
        period.querySelector('h3 svg'),
        { rotation: -80, scale: 0.45, transformOrigin: '50% 50%', duration: 0.7 },
        0,
      );
  }
  gsap.from('.letter-dial', {
    rotation: -52,
    ease: 'power1.out',
    scrollTrigger: { trigger: '.write', start: 'top bottom', end: 'clamp(center 48%)', scrub: 0.5 },
  });
  gsap.from('.write', {
    y: 86,
    scale: 0.82,
    rotation: -12,
    opacity: 0,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.write', start: 'top 96%', end: 'clamp(center 60%)', scrub: 0.35 },
  });
  gsap.from('.horizon', {
    y: 110,
    opacity: 0.1,
    ease: 'power1.out',
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 0.4 },
  });
  gsap.from('.contact-details > *', {
    y: 48,
    opacity: 0.1,
    stagger: 0.14,
    ease: 'power1.out',
    scrollTrigger: { trigger: '.contact-details', start: 'top 92%', end: 'clamp(top 30%)', scrub: 0.3 },
  });
}
