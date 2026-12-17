import { plates, chartPoints, drawPlate } from './constellations.js';

function position(element, [x, y]) {
  element.style.left = x / 12 + '%';
  element.style.top = y / 10 + '%';
}

function mapProjects(page) {
  const figure = page.querySelector('.constellation');
  const map = figure.querySelector('.sky-map');
  const plate = plates[figure.dataset.plate];
  const points = chartPoints(plate);
  const trace = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  trace.setAttribute('viewBox', '0 0 1200 1000');
  trace.setAttribute('aria-hidden', 'true');
  for (const route of plate.trace) {
    const line = document.createElementNS(trace.namespaceURI, 'polyline');
    line.setAttribute('points', route.map((i) => points[i].join(',')).join(' '));
    line.setAttribute('pathLength', '1');
    trace.append(line);
  }
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  map.append(canvas, trace);
  points.forEach((point, i) => {
    if (plate.projects.includes(i)) return;
    const light = document.createElement('i');
    light.className = 'guide-star';
    light.style.animationDelay = -i * 0.86 + 's';
    position(light, point);
    map.append(light);
  });

  const sight = document.createElement('i');
  sight.className = 'sight';
  map.append(sight);
  const rows = [...page.querySelectorAll('details')];
  const buttons = rows.map((row, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-star';
    button.setAttribute('aria-label', row.querySelector('summary span').textContent);
    button.setAttribute('aria-controls', row.id);
    const number = String(i + 1).padStart(2, '0');
    button.innerHTML = '<svg aria-hidden="true"><use href="#star"/></svg><b>' + number + '</b>';
    const point = points[plate.projects[i]];
    position(button, point);
    button.classList.toggle('west', point[0] < 600);
    map.append(button);
    return button;
  });

  function highlight(index) {
    sight.hidden = index === -1;
    if (index !== -1) position(sight, points[plate.projects[index]]);
    rows.forEach((row, i) => {
      row.classList.toggle('lit', i === index);
      buttons[i].classList.toggle('lit', i === index);
    });
  }
  function sync() {
    rows.forEach((row, i) => buttons[i].setAttribute('aria-expanded', String(row.open)));
    highlight(rows.findIndex((row) => row.open));
  }
  rows.forEach((row, i) => {
    const summary = row.querySelector('summary');
    buttons[i].addEventListener('click', () => {
      if (!row.open) summary.click();
      // On phones the description sits below the entire map.
      if (window.matchMedia('(max-width: 840px)').matches) {
        row.scrollIntoView({ block: 'center' });
      }
    });
    row.addEventListener('toggle', () => {
      if (row.open)
        rows.forEach((other) => {
          if (other !== row) other.open = false;
        });
      sync();
    });
    for (const el of [buttons[i], summary]) {
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') highlight(i);
      });
      el.addEventListener('pointerleave', sync);
      el.addEventListener('focus', () => {
        if (el.matches(':focus-visible')) highlight(i);
      });
      el.addEventListener('blur', sync);
    }
  });
  sync();
  const image = map.querySelector('img');
  return image
    .decode()
    .then(() => {
      drawPlate(canvas, image, plate);
      figure.hidden = false;
    })
    .catch((error) => {
      // The native project disclosures still work without a drawing surface.
      page.classList.add('text-only');
      console.warn('Unable to render a constellation.', error);
    });
}

export function initArchive(root, { chime, refresh }) {
  const bar = root.querySelector('.archive-tabs');
  const pages = [...root.querySelectorAll('.archive-page')];
  const drawings = pages.map(mapProjects);
  let active = -1;
  function select(index) {
    if (index === active) return;
    const initial = active === -1;
    root.classList.toggle('backwards', index < active);
    active = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      pages[i].hidden = i !== index;
    });
    if (!initial) chime(392 * 2 ** (index / 5), 0.84, 0.024);
  }
  const tabs = pages.map((page, index) => {
    const title = page.querySelector('h4');
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = page.id + '-tab';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', page.id);
    tab.textContent = title.textContent;
    const count = document.createElement('sup');
    count.textContent = String(page.querySelectorAll('details').length).padStart(2, '0');
    count.setAttribute('aria-hidden', 'true');
    tab.append(count);
    bar.append(tab);
    page.setAttribute('role', 'tabpanel');
    page.setAttribute('aria-labelledby', tab.id);
    title.hidden = true;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (e) => {
      const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: pages.length - 1 }[
        e.key
      ];
      if (typeof target !== 'number') return;
      e.preventDefault();
      select((target + pages.length) % pages.length);
      tabs[active].focus();
    });
    return tab;
  });
  bar.hidden = false;

  // Activate a category before the browser scrolls to a linked project.
  function followLink() {
    const target = document.getElementById(location.hash.slice(1));
    const page = target?.closest('.archive-page');
    if (!page || !root.contains(page)) return;
    select(pages.indexOf(page));
    if (target.matches('details')) {
      // A pending toggle from the default entry may still fire on first load.
      for (const row of page.querySelectorAll('details')) row.open = row === target;
    }
    if (document.readyState === 'complete') root.scrollIntoView({ block: 'start' });
  }
  followLink();
  if (active === -1) select(0);
  window.addEventListener('hashchange', followLink);
  let start;
  root.addEventListener(
    'touchstart',
    (e) => {
      start = e.target.closest('.sky-map') && e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  root.addEventListener(
    'touchend',
    (e) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX,
        dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        select((active + (dx < 0 ? 1 : -1) + pages.length) % pages.length);
      }
    },
    { passive: true },
  );

  // Wait until the expanding entry settles to remeasure later scroll scenes.
  let timer;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(refresh, 100);
  }).observe(root);
  new IntersectionObserver(([entry]) => {
    root.classList.toggle('in-sky', entry.isIntersecting);
  }).observe(root);
  return Promise.all(drawings);
}
