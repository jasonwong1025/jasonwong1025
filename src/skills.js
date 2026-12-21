// The brass scale, the five lunar discs and the moving bezel share this curve.
// Its x coordinate is uniform so a fractional sphere pose drives the dial too.
function heightAt(x) {
  return 85 + 0.0005 * (x - 500) ** 2;
}

export function phasePoint(index) {
  const x = 100 + index * 200;
  return { x, y: heightAt(x) };
}

function position(element, index) {
  const { x, y } = phasePoint(index);
  element.style.left = x / 10 + '%';
  element.style.top = y / 2.6 + '%';
}

function scale() {
  const arc = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  arc.setAttribute('viewBox', '0 0 1000 260');
  arc.setAttribute('aria-hidden', 'true');
  const ticks = [];
  for (let x = 0; x <= 1000; x += 10) {
    const slope = (x - 500) / 1000;
    const length = (x % 50 ? 7 : 18) / Math.hypot(1, slope);
    ticks.push('M' + x + ' ' + heightAt(x) + 'l' + slope * length + ' ' + -length);
  }
  arc.innerHTML = `
    <path d="M0 210 Q500 -40 1000 210" />
    <path opacity=".44" d="M0 181 Q500 -69 1000 181 M0 218 Q500 -32 1000 218"/>
    <path opacity=".8" d="${ticks.join('')}"/>
  `;
  return arc;
}

export function initSkills(root, { turn, play, refresh, motion }) {
  const browser = root.querySelector('#skill-browser');
  const toggle = root.querySelector('.skill-switch');
  const pages = [...browser.querySelectorAll('.skill-page')];
  const readings = browser.querySelector('.skill-pages');
  const dial = document.createElement('div');
  dial.className = 'skill-dial';
  dial.setAttribute('role', 'group');
  dial.setAttribute('aria-label', 'Choose a technical skill');
  const bezel = document.createElement('i');
  bezel.className = 'phase-bezel';
  bezel.setAttribute('aria-hidden', 'true');
  dial.append(scale(), bezel);
  let active = 0;
  let overview = false;
  let preview;
  let flights = [];
  function showAll(value) {
    clearTimeout(preview);
    // The container changes shape, but each moon keeps its identity. Measure
    // before cancelling an in-flight change so a quick reversal stays smooth.
    const animate = !motion.reduced && !motion.paused && moons[0].animate;
    const bounds = () => moons.map((moon) => moon.getBoundingClientRect());
    const from = animate && bounds();
    flights.forEach((flight) => flight.cancel());
    flights = [];
    overview = value;
    tabs.forEach(paint);
    browser.classList.toggle('overview', value);
    readings.hidden = value;
    toggle.setAttribute('aria-expanded', String(value));
    toggle.querySelector('span').textContent = value ? 'Back to dial' : 'All skills';
    if (animate) {
      const to = bounds();
      flights = moons.map((moon, i) => {
        const x = from[i].left - to[i].left;
        const y = from[i].top - to[i].top;
        return moon.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], {
          duration: 530,
          easing: 'cubic-bezier(.22,.77,.24,1)',
          delay: Math.abs(active - i) * 32,
          fill: 'backwards',
        });
      });
    }
    refresh();
  }
  function paint(tab, index) {
    const current = index === active;
    // In the dial, Tab goes straight from the selection to its project link.
    tab.tabIndex = current || overview ? 0 : -1;
    tab.setAttribute('aria-pressed', String(current));
    pages[index].setAttribute('aria-hidden', String(!current));
    pages[index].inert = !current;
  }
  function select(index, sound = false) {
    clearTimeout(preview);
    const changed = index !== active;
    if (changed) {
      browser.classList.toggle('reverse', index < active);
      active = index;
      tabs.forEach(paint);
      turn(index);
    }
    if (changed || sound) play('moon', active);
  }
  const tabs = pages.map((page, i) => {
    const name = page.querySelector('h3').textContent;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'discipline';
    tab.setAttribute('aria-controls', page.id);
    tab.setAttribute('aria-label', name);
    paint(tab, i);
    position(tab, i);
    tab.innerHTML =
      '<span class="phase" aria-hidden="true"><img src="media/sky/phases.webp" alt="" width="800" height="160" /></span><span class="short-name"></span><span class="long-name"></span><small></small>';
    tab.querySelector('img').style.objectPosition = i * 25 + '% center';
    tab.querySelector('.short-name').textContent = page.dataset.label;
    tab.querySelector('.long-name').textContent = name;
    const tools = [...page.querySelectorAll('li')].map((item) =>
      item.textContent.trim().replace(/\s+/g, ' '),
    );
    if (page.dataset.extra) tools.push(page.dataset.extra);
    const summary = tab.querySelector('small');
    summary.id = page.id + '-tools';
    summary.textContent = tools.join(', ');
    tab.setAttribute('aria-describedby', summary.id);
    tab.addEventListener('pointerenter', (e) => {
      if (
        e.pointerType !== 'mouse' ||
        overview ||
        readings.contains(document.activeElement) ||
        flights.some((flight) => flight.playState === 'running')
      )
        return;
      clearTimeout(preview);
      preview = setTimeout(() => select(i), 110);
    });
    tab.addEventListener('pointerleave', () => clearTimeout(preview));
    tab.addEventListener('click', () => {
      const fromList = overview;
      if (fromList) showAll(false);
      select(i, true);
      if (fromList && browser.getBoundingClientRect().top < 90) {
        browser.scrollIntoView({ block: 'start', behavior: motion.reduced || motion.paused ? 'instant' : 'smooth' });
      }
    });
    tab.addEventListener('focus', () => {
      if (!overview && tab.matches(':focus-visible')) select(i);
    });
    tab.addEventListener('keydown', (e) => {
      const next = {
        ArrowRight: i + 1,
        ArrowDown: i + 1,
        ArrowLeft: i - 1,
        ArrowUp: i - 1,
        Home: 0,
        End: pages.length - 1,
      }[e.key];
      if (typeof next !== 'number') return;
      e.preventDefault();
      const index = (next + tabs.length) % tabs.length;
      tabs[index].focus();
      if (!overview) select(index);
    });
    dial.append(tab);
    return tab;
  });
  const moons = tabs.map((tab) => tab.querySelector('.phase'));
  toggle.addEventListener('click', () => {
    play('tooth');
    showAll(!overview);
  });
  toggle.hidden = false;
  position(bezel, 0);
  browser.prepend(dial);
  browser.classList.add('interactive');
  readings.setAttribute('aria-live', 'polite');

  // Let the visitor flick through examples without interfering with page scroll.
  let start;
  browser.addEventListener(
    'touchstart',
    (event) => {
      start = !overview && event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  browser.addEventListener(
    'touchend',
    (event) => {
      if (!start || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 46 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        select((active + (dx < 0 ? 1 : -1) + tabs.length) % tabs.length, true);
      }
    },
    { passive: true },
  );
  return {
    advance() {
      if (overview) showAll(false);
      select((active + 1) % tabs.length, true);
    },
    track(index) {
      position(bezel, index);
      bezel.style.setProperty('--bearing', index * 96 + 'deg');
    },
  };
}
