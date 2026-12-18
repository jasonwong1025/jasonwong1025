import { plates, chartPoints, drawPlate } from './constellations.js';

function position(element, [x, y]) {
  element.style.left = x / 12 + '%';
  element.style.top = y / 10 + '%';
}

function mapProjects(page, play) {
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
  const rows = [...page.querySelectorAll('details')];
  const slots = plate.projects.slice(0, rows.length);
  points.forEach((point, i) => {
    if (slots.includes(i)) return;
    const light = document.createElement('i');
    light.className = 'guide-star';
    light.style.animationDelay = -i * 0.86 + 's';
    position(light, point);
    map.append(light);
  });

  const sight = document.createElement('i');
  sight.className = 'sight';
  map.append(sight);
  const limit = plate.projects.length;
  const entries = page.querySelector('.entries');
  const visible = () => rows.filter((row) => !row.hidden);
  const buttons = slots.map((star, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'map-star';
    button.innerHTML = '<svg aria-hidden="true"><use href="#star"/></svg><b></b>';
    position(button, points[star]);
    button.classList.toggle('west', points[star][0] < 600);
    map.append(button);
    button.addEventListener('click', () => {
      const row = current[i];
      if (!row.open) row.querySelector('summary').click();
      else play('star', i);
      if (window.matchMedia('(max-width: 840px)').matches) row.scrollIntoView({ block: 'center' });
    });
    return button;
  });
  let current = [];
  function highlight(row) {
    const index = current.indexOf(row);
    sight.hidden = index < 0;
    if (index >= 0) position(sight, points[slots[index]]);
    current.forEach((el, j) => {
      el.classList.toggle('lit', j === index);
      buttons[j].classList.toggle('lit', j === index);
    });
  }
  function sync() {
    current.forEach((row, i) => buttons[i].setAttribute('aria-expanded', String(row.open)));
    highlight(current.find((row) => row.open));
  }
  function bind(el, getRow) {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') highlight(getRow());
    });
    el.addEventListener('pointerleave', sync);
    el.addEventListener('focus', () => {
      if (el.matches(':focus-visible')) highlight(getRow());
    });
    el.addEventListener('blur', sync);
  }
  buttons.forEach((b, i) => bind(b, () => current[i]));
  rows.forEach((row, i) => {
    row.dataset.number = String(i + 1).padStart(2, '0');
    const summary = row.querySelector('summary');
    bind(summary, () => row);
    summary.addEventListener('click', () => play(row.open ? 'tap' : 'star', i));
    row.addEventListener('toggle', () => {
      if (row.open && !row.hidden) for (const other of current) if (other !== row) other.open = false;
      sync();
    });
  });
  const update = pager(entries, 'Projects in this constellation', (i) => {
    reveal(rows[i * limit]);
    entries.scrollIntoView({ block: 'nearest' });
    current[0].querySelector('summary').focus({ preventScroll: true });
  });
  function reveal(target) {
    const group = Math.floor(rows.indexOf(target) / limit);
    rows.forEach((row, i) => {
      row.hidden = Math.floor(i / limit) !== group;
      row.open = row === target;
    });
    current = visible();
    buttons.forEach((button, i) => {
      const row = current[i];
      button.hidden = !row;
      if (!row) return;
      button.setAttribute('aria-controls', row.id);
      button.setAttribute('aria-label', row.querySelector('summary span').textContent);
      button.querySelector('b').textContent = row.dataset.number;
    });
    entries.style.counterReset = 'project ' + group * limit;
    update(rows.length, limit, group);
    sync();
  }
  reveal(rows[0]);

  const image = map.querySelector('img');
  const ready = image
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
  return { ready, reveal };
}

// Both the sky charts and the compact index bound the amount shown at once.
function pager(root, label, onChange) {
  const bar = document.createElement('div');
  bar.className = 'page-steps';
  bar.innerHTML =
    '<button type="button" aria-label="Previous page">←</button><select></select><button type="button" aria-label="Next page">→</button>';
  const [back, next] = bar.querySelectorAll('button');
  const field = bar.querySelector('select');
  field.setAttribute('aria-label', label);
  root.append(bar);
  back.onclick = () => onChange(field.selectedIndex - 1);
  next.onclick = () => onChange(field.selectedIndex + 1);
  field.onchange = () => onChange(field.selectedIndex);
  let previousTotal;
  return (total, size, index) => {
    const count = Math.ceil(total / size);
    bar.hidden = count <= 1;
    if (total !== previousTotal) {
      previousTotal = total;
      field.replaceChildren();
      for (let i = 0; i < count; i++) {
        field.add(
          new Option(`${1 + i * size}–${Math.min((i + 1) * size, total)} of ${total}`, String(i)),
        );
      }
    }
    field.selectedIndex = index;
    back.disabled = index <= 0;
    next.disabled = index >= count - 1;
  };
}

export function filterProjects(entries, category, text) {
  const terms = text
    .toLowerCase()
    .trim()
    .split(/[\s_-]+/);
  return entries.filter(
    (item) =>
      (!category || item.category === category) && terms.every((term) => item.search.includes(term)),
  );
}

function setupIndex(root, pages, bar) {
  const toggle = root.querySelector('.browse-index');
  const index = root.querySelector('#project-index');
  const charts = root.querySelector('.archive-pages');
  const field = index.querySelector('input');
  const chooser = index.querySelector('select');
  const results = index.querySelector('.matches');
  const status = index.querySelector('[role="status"]');
  const entries = pages.flatMap((page) => {
    const group = page.querySelector('h4').textContent;
    chooser.add(new Option(group, page.id));
    return [...page.querySelectorAll('details')].map((row) => ({
      name: row.querySelector('summary span').textContent,
      tools: row.querySelector('.tools').textContent,
      category: page.id,
      group,
      search: [
        group,
        row.id,
        ...Array.from(
          row.querySelectorAll('summary span, summary small, .detail p'),
          (node) => node.textContent,
        ),
      ]
        .join(' ')
        .toLowerCase(),
      href: row.querySelector('.case-link').getAttribute('href'),
    }));
  });
  const size = 10;
  let matches = entries;
  const update = pager(index, 'Search results', (i) => {
    display(i);
    root.scrollIntoView({ block: 'start' });
    results.querySelector('a')?.focus({ preventScroll: true });
  });
  function display(i = 0) {
    results.replaceChildren();
    for (const entry of matches.slice(i * size, (i + 1) * size)) {
      const link = document.createElement('a');
      link.href = entry.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.innerHTML =
        '<span></span><small></small><small></small><svg aria-hidden="true"><use href="#arrow"/></svg>';
      link.children[0].textContent = entry.name;
      link.children[1].textContent = entry.group;
      link.children[2].textContent = entry.tools;
      results.append(link);
    }
    status.textContent = matches.length
      ? `${matches.length} project${matches.length === 1 ? '' : 's'}`
      : 'No projects found. Try another technology or category.';
    update(matches.length, size, i);
  }
  function search() {
    matches = filterProjects(entries, chooser.value, field.value);
    display();
  }
  function setIndex(open) {
    index.hidden = !open;
    charts.hidden = bar.hidden = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('span').textContent = open ? 'Back to constellations' : 'Search all projects';
    if (open) {
      search();
      field.focus({ preventScroll: true });
    }
  }
  field.oninput = chooser.onchange = search;
  toggle.hidden = false;
  toggle.onclick = () => setIndex(index.hidden);
  index.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !field.value) {
      setIndex(false);
      toggle.focus();
    }
  });
  return () => setIndex(false);
}

export function initArchive(root, { play, refresh }) {
  const bar = root.querySelector('.archive-tabs');
  const pages = [...root.querySelectorAll('.archive-page')];
  const drawings = pages.map((page) => mapProjects(page, play));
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
    if (!initial) play('constellation', index);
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
  const closeIndex = setupIndex(root, pages, bar);

  // Activate a category before the browser scrolls to a linked project.
  function followLink() {
    const target = document.getElementById(location.hash.slice(1));
    const page = target?.closest('.archive-page');
    if (!page || !root.contains(page)) return;
    closeIndex();
    const index = pages.indexOf(page);
    select(index);
    if (target.matches('details')) drawings[index].reveal(target);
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
  return Promise.all(drawings.map((d) => d.ready));
}
