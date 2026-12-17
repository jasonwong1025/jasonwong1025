import { initArchive } from './archive.js';
import { readyForEntry, reveal } from './entry.js';
import { cityRotation, initPointer, initViewer } from './interaction.js';
import { lightSky } from './starlight.js';
import { initChapters, animateChapters } from './chapters.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chart } from './chart.js';
import { initContactForm } from '../docs/js/components/contact-form.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const media = matchMedia('(prefers-reduced-motion: reduce)');
const motion = {
  zoom: 0,
  turn: 0,
  px: 0,
  py: 0,
  entrance: 1,
  yaw: 0,
  tilt: 0,
  reduced: media.matches,
  paused: false,
};
document.body.classList.add('enhanced');
const interactive = $('.turn');
const pause = $('.motion');
let draw = () => {};

function prepareModel() {
  const canvas = $('#instrument');
  const fail = () => {
    document.body.classList.remove('ready');
    document.body.classList.add('no-gl');
  };
  canvas.addEventListener('webglcontextlost', fail);
  return import('./orrery.js')
    .then(({ initHourglass }) => initHourglass(canvas, motion))
    .then((render) => {
      draw = render;
      document.body.classList.add('ready');
    })
    .catch((error) => {
      fail();
      console.warn('Displaying the still hourglass.', error);
    });
}
const heroReady = prepareModel();
chart($('#chart'));
lightSky($('.sky'));
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => chart($('#chart')), 240);
});
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kuala_Lumpur',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
function tick() {
  const time = localTime.format(new Date());
  $('#kl').textContent = $('#contact-time').textContent = time;
}
tick();
setInterval(tick, 1000);

// A quiet bell with inharmonic overtones. Audio starts only on explicit opt-in.
let audio;
const sound = $('.sound');
function chime(hz, length = 1.2, volume = 0.044) {
  if (!audio || sound.getAttribute('aria-pressed') === 'false') return;
  const now = audio.currentTime;
  for (const [partial, gain] of [
    [1, 1],
    [2.006, 0.34],
    [3.012, 0.12],
    [4.218, 0.046],
  ]) {
    const source = audio.createOscillator(),
      envelope = audio.createGain();
    source.frequency.value = partial * hz;
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(gain * volume, now + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.00001, now + length);
    source.connect(envelope);
    envelope.connect(audio.destination);
    source.start(now);
    source.stop(now + length + 0.01);
  }
}
sound.onclick = () => {
  const on = sound.getAttribute('aria-pressed') !== 'true';
  audio ??= new AudioContext();
  if (on) audio.resume();
  sound.setAttribute('aria-pressed', String(on));
  $('#sound-state').textContent = on ? 'on' : 'off';
  if (on) {
    chime(391.995, 2);
    setTimeout(() => chime(587.33, 1.7), 135);
  } else {
    audio.close();
    audio = undefined;
  }
};
document.addEventListener('click', (e) => {
  if (e.target.closest('a,summary,.copy,.preview,.write,.close,.exhibit,.next,.prev'))
    chime(659, 0.46, 0.024);
});

function renderIfStill() {
  if (motion.paused || motion.reduced) draw();
}
let nextAngle = 0;
function flip() {
  nextAngle += Math.PI;
  chime(261.63, 1.7);
  if (!motion.reduced) setTimeout(() => chime(523.25, 1.7), 540);
  gsap.to(motion, {
    turn: nextAngle,
    duration: motion.reduced ? 0 : 1.48,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onUpdate: renderIfStill,
  });
  if (!motion.reduced) {
    gsap.fromTo(
      '.flash',
      { opacity: 0 },
      {
        opacity: 0.54,
        duration: 0.48,
        repeat: 1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.225,
        overwrite: 'auto',
      },
    );
    gsap.to('#chart', { rotation: '+=30', duration: 1.8, ease: 'power3.inOut' });
  }
}
$('.flip').onclick = flip;
function rotatable(surface, target, activate, update, limit = 0.4) {
  let held = false,
    dragged = false,
    start = {};
  surface.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    held = true;
    dragged = false;
    start = { x: e.clientX, y: e.clientY, yaw: target.yaw, tilt: target.tilt };
    gsap.killTweensOf(target, 'yaw,tilt');
    surface.setPointerCapture(e.pointerId);
  });
  surface.addEventListener('pointermove', (e) => {
    if (!held || !e.isPrimary) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    dragged = true;
    target.yaw = start.yaw + dx * 0.009;
    target.tilt = gsap.utils.clamp(-limit, limit, start.tilt + dy * 0.004);
    update();
  });
  surface.onlostpointercapture = () => {
    held = false;
  };
  surface.onpointercancel = () => {
    held = false;
    dragged = true;
  };
  surface.onclick = (e) => {
    if (!dragged || e.detail === 0) activate();
    dragged = false;
  };
  surface.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
    e.preventDefault();
    const yaw = e.key === 'Home' ? 0 : target.yaw + (e.key === 'ArrowLeft' ? -0.36 : 0.36);
    gsap.to(target, {
      yaw,
      tilt: 0,
      duration: motion.reduced ? 0 : 0.4,
      overwrite: 'auto',
      onUpdate: update,
    });
  };
  return () => held;
}
rotatable(interactive, motion, flip, renderIfStill);
const cityState = { yaw: 0, tilt: 0, zoom: 0 };
let drawCity = () => {};
const canvas = $('#city-model');
canvas.addEventListener('webglcontextlost', () => $('.city').classList.remove('live'));
const cityReady = import('./orrery.js')
  .then(({ initCity }) => {
    drawCity = initCity(canvas, cityState);
    $('.city').classList.add('live');
    const rotation = cityRotation(cityState, drawCity);
    const isHeld = rotatable(
      $('.spin'),
      cityState,
      () => {
        chime(329.63);
        gsap.to(cityState, {
          yaw: cityState.yaw + Math.PI * 0.5,
          tilt: 0,
          duration: motion.reduced ? 0 : 1.15,
          ease: 'power3.inOut',
          overwrite: 'auto',
          onUpdate: rotation.manual,
        });
      },
      rotation.manual,
      0.12,
    );
    const spin = (_, elapsed) => {
      rotation.advance(elapsed, isHeld() || motion.paused || motion.reduced || document.hidden);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) gsap.ticker.add(spin);
      else gsap.ticker.remove(spin);
    });
    visibility.observe(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      visibility.disconnect();
      gsap.ticker.remove(spin);
    });
  })
  .catch(() => $('.city').classList.remove('live'));

window.addEventListener('pointermove', (e) => {
  if (
    interactive.matches(':active') ||
    motion.paused ||
    motion.reduced ||
    e.pointerType !== 'mouse' ||
    scrollY > innerHeight
  )
    return;
  const px = (e.clientX / innerWidth) * 2 - 1,
    py = (e.clientY / innerHeight) * 2 - 1;
  gsap.to(motion, { px, py, duration: 0.8, overwrite: 'auto' });
  gsap.to('#chart', { x: -12 * px, y: -10 * py, duration: 1, overwrite: 'auto' });
});
function pauseLabel() {
  const off = motion.paused || motion.reduced;
  pause.classList.toggle('paused', off);
  document.body.classList.toggle('motion-off', off);
  $('.sky').classList.toggle('still', off);
  pause.title = off ? 'Play motion' : 'Pause motion';
  pause.setAttribute('aria-label', pause.title);
}
pause.onclick = () => {
  if (motion.reduced) motion.reduced = false;
  else motion.paused = !motion.paused;
  pauseLabel();
};
pauseLabel();
media.addEventListener('change', (e) => {
  motion.reduced = e.matches;
  motion.paused = false;
  pauseLabel();
});

const archiveReady = initArchive($('.archive'), { chime, refresh: () => ScrollTrigger.refresh(true) });
const chapterModels = initChapters({ rotatable, motion, chime });
initPointer();
const header = $('.header');
const navItems = all('nav a');
let previous;
function highlight() {
  header.classList.toggle('scrolled', scrollY > 64);
  let active = null;
  for (const nav of navItems) {
    if ($(nav.hash).getBoundingClientRect().top < innerHeight * 0.47) active = nav;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 5) active = $('nav a:last-child');
  if (previous !== active) {
    previous?.removeAttribute('aria-current');
    active?.setAttribute('aria-current', 'location');
    previous = active;
  }
}
highlight();
window.addEventListener('scroll', highlight, { passive: true });
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // A single reversible camera move with the chart and nebula travelling at different speeds.
  const travel = gsap.timeline({
    scrollTrigger: {
      trigger: '.journey',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.38,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        $('.scene').inert = self.progress > 0.48;
      },
    },
  });
  travel
    .to('.identity', { autoAlpha: 0, '--lift': '-60px', duration: 0.31, ease: 'power1.in' }, 0)
    .to('.deck', { autoAlpha: 0, duration: 0.17 }, 0)
    .to('.scene', { '--approach': 1, duration: 0.57, ease: 'power2.inOut' }, 0)
    // Cover the viewport before the sides of the model reach the canvas edge.
    .to(
      '.apparatus',
      {
        '--dolly': () => (Math.max(innerWidth, innerHeight) * 1.08) / $('.apparatus').offsetWidth,
        duration: 0.62,
        ease: 'power1.inOut',
      },
      0,
    )
    .to(
      '.firmament',
      { '--spin': '42deg', '--dolly': 2.1, opacity: 0, duration: 0.9, ease: 'power2.in' },
      0,
    )
    .to(motion, { zoom: 1, duration: 1, ease: 'power1.in', onUpdate: renderIfStill }, 0)
    .to('.sky', { scale: 1.6, duration: 1 }, 0)
    .to('.warp:not(.flash)', { opacity: 0.76, duration: 0.12 }, 0.57)
    .to('.scene', { opacity: 0, duration: 0.25, ease: 'power1.inOut' }, 0.665);
  animateChapters();
  gsap.fromTo(
    cityState,
    { zoom: -0.86 },
    {
      zoom: 0.3,
      onUpdate: () => drawCity(),
      ease: 'none',
      scrollTrigger: { trigger: '.city', start: 'top bottom', end: 'bottom top', scrub: 0.35 },
    },
  );
  gsap.to('.contact-star', {
    rotate: 160,
    scale: 1.45,
    scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true },
  });
  return () => {
    motion.zoom = 0;
    $('.scene').inert = false;
    draw();
  };
});
document.fonts.ready.then(() => ScrollTrigger.refresh());

const copy = $('.copy');
let copyReset;
copy.onclick = async () => {
  const email = $('.email a');
  try {
    await navigator.clipboard.writeText(email.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = new Range();
    range.selectNodeContents(email);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Selected';
  }
  clearTimeout(copyReset);
  copyReset = setTimeout(() => (copy.textContent = 'Copy'), 2000);
};
initViewer(motion);
for (const modal of all('dialog')) {
  modal.querySelector('.close').onclick = () => modal.close();
  modal.addEventListener('click', (event) => {
    const box = modal.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      modal.close();
  });
}
let started = false;
const write = $('.write');
write.disabled = false;
write.onclick = () => {
  $('#compose').showModal();
  if (started) return;
  started = true;
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  document.head.append(script);
  initContactForm();
};

readyForEntry([heroReady, cityReady, archiveReady, ...chapterModels]).then((ready) => {
  if (!ready) return;
  ScrollTrigger.refresh();
  highlight();
  if (!motion.reduced && scrollY < 10 && !location.hash.replace('#home', '')) {
    gsap.from(['.identity .kicker', 'h1 span', 'h1 em', '.location', '.explore'], {
      opacity: 0,
      y: 30,
      stagger: 0.085,
      duration: 1.08,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
    });
    gsap.from('.deck > *', { opacity: 0, duration: 1.35, delay: 0.48, clearProps: 'opacity' });
    gsap.from(motion, { entrance: 0, duration: 1.78, ease: 'power3.out' });
    gsap.from('#chart', { rotation: -29, opacity: 0, duration: 2.3, ease: 'power3.out' });
  }

  requestAnimationFrame(() => reveal(motion.reduced));
});
