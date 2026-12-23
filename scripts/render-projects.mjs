import { mkdir, readFile, writeFile, readdir, unlink, access } from 'node:fs/promises';
import { projects, categories, selected } from '../content/projects.mjs';
import { plates } from '../src/constellations.js';

const origin = 'https://jasonwong.top';
const projectURL = (id) => origin + '/projects/' + id + '.html';
const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const number = (n) => String(n).padStart(2, '0');
const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const outside = 'target="_blank" rel="noopener"';
const arrow = icon('arrow');
const link = (url, label, style = 'out') =>
  `<a class="${style}" href="${escape(url)}" ${outside}>${escape(label)} ${arrow}</a>`;
const category = (p) => categories.find((c) => c.id === p.category);
const byID = (id) => projects.find((p) => p.id === id);
// Keep the original public fragments stable, including when the curation changes.
const featureID = (p) => (['gammashield', 'quora-chat'].includes(p.id) ? p.id : 'featured-' + p.id);
const entryID = (p) => (selected.includes(p.id) && featureID(p) === p.id ? 'archive-' + p.id : p.id);
const image = (shot, prefix = '', lazy = false) =>
  `<img src="${prefix}media/${shot.src}" width="${shot.width}" height="${shot.height}" alt="${escape(shot.alt)}"${lazy ? ' loading="lazy" decoding="async"' : ''}/>`;
function resources(p, includeDemo = true, detail = false) {
  return [
    p.youtube && (detail
      ? '<a class="out" href="#demo">Watch demo ↓</a>'
      : !p.demo && link('projects/' + p.id + '.html#demo', 'Watch demo')),
    includeDemo && p.demo && link(p.demo[1], p.demo[0]),
    p.stores?.android && link(p.stores.android, 'Google Play'),
    p.stores?.ios && link(p.stores.ios, 'App Store'),
    p.repo && link('https://github.com/jasonwong1025/' + p.repo, 'GitHub'),
  ]
    .filter(Boolean)
    .join('');
}
function feature(p) {
  const id = featureID(p);
  const frames =
    p.images[0].width < p.images[0].height
      ? p.images.filter((img) => img.width < img.height).slice(0, 3)
      : [p.images[0]];
  const award =
    p.id === 'gammashield'
      ? `<a class="record" href="#muba">
              ${image(p.images[1])}
              <span>Third place · AI × Options<small>Meet Team HTL</small></span>${icon('down')}
            </a>`
      : p.id === 'quora-chat'
        ? `<button class="record exhibit" type="button" aria-haspopup="dialog" data-caption="SDC Hackathon 2026 · Preliminary round">
              ${image(p.images[1])}
              <span>SDC · Preliminary round<small>View certificate</small></span>${arrow}
            </button>`
        : '';
  return `<article class="project" id="${id}" aria-labelledby="${id}-title">
          <div class="art">
            <button class="preview" type="button" data-image="${p.id}" aria-label="Enlarge ${escape(p.name)} screenshots" aria-haspopup="dialog">
              <span class="screens">${frames.map((img) => image(img)).join('')}</span>
            </button>
          </div>
          <div class="story">
            <p class="kicker">${icon('star')}${escape(p.label || category(p).name)}</p>
            <h3 id="${id}-title">${escape(p.name)}</h3>
            <p>${escape(p.summary)}</p>
            <p class="stack">${escape(p.tools)}</p>
            <div class="links">${link('projects/' + p.id + '.html', 'View project')}${resources(p)}</div>
            ${award}
          </div>
        </article>`;
}
function showcase() {
  const list = selected.map(byID);
  return `<div class="showcase" style="--feature-count:${list.length}">
        ${list.map(feature).join('\n        ')}
        <div class="gallery">
          <div class="display">
            <canvas aria-hidden="true" class="work-dial"></canvas>
            <canvas id="atlas" aria-hidden="true"></canvas>
            <div class="plates"></div>
          </div>
          <div class="picker" role="group" aria-label="Featured projects">
            ${list.map((p, i) => `<a href="#${featureID(p)}" aria-label="Show ${escape(p.name)}">${number(i + 1)} <b>${escape(p.name)}</b></a>`).join('\n            ')}
            <span aria-hidden="true"><i>${icon('star')}</i></span>
          </div>
        </div>
      </div>`;
}
function entry(p, i) {
  const shots = (p.images || []).slice(0, 3);
  const playable = p.category === 'minigames' && p.demo && shots.length > 0;
  const cover = playable
    ? `<a class="game-cover" href="${escape(p.demo[1])}" ${outside} aria-label="Play ${escape(p.name)} in a new tab">
                ${image(shots[0], '', true)}
                <span>${escape(p.demo[0])} ${arrow}</span>
              </a>`
    : '';
  const preview =
    shots.length && !playable
      ? `<span class="proof-strip" aria-hidden="true">${shots.map((shot) => image(shot, '', true)).join('')}</span>`
      : '';
  return `<details id="${entryID(p)}" name="${p.category}"${i === 0 ? ' open' : ''}>
          <summary><span>${escape(p.name)}</span><small>${escape(p.type)}</small></summary>
          <div class="detail">
            ${cover}
            <p>${escape(p.summary)}</p>
            <p class="tools">${escape(p.tools)}</p>
            ${p.role ? `<p class="credit">${escape(p.role)}</p>` : ''}
            <div class="links">
              <a class="out case-link" href="projects/${p.id}.html" ${outside}>${preview}View project ${arrow}</a>
              ${resources(p, !playable)}
            </div>
          </div>
        </details>`;
}
function archive(c) {
  const members = projects.filter((p) => p.category === c.id);
  if (!members.length) return '';
  return `<section class="archive-page" id="${c.id}">
        <h4>${escape(c.name)}</h4>
        <figure class="constellation" data-plate="${c.plate}" hidden>
          <div class="sky-map">
            <img hidden src="media/constellations/${c.plate}.webp" width="1280" height="920" alt=""/>
          </div>
          <figcaption><em>${escape(c.sign)}</em> Select a star</figcaption>
        </figure>
        <div class="entries">
          ${members.map(entry).join('\n          ')}
        </div>
      </section>`;
}

const stamp = '<!-- Generated from content/projects.mjs -->';
function projectPage(p) {
  const c = category(p);
  const list = projects.filter((item) => item.category === c.id);
  const next = list[(list.indexOf(p) + 1) % list.length];
  const title = escape(p.name);
  const actions = resources(p, true, true);
  const film = p.youtube
    ? `<section class="case-film" id="demo" aria-labelledby="film-title">
        <div class="film-heading">
          <h2 id="film-title">Project <em>demo</em></h2>
          <span class="kicker">${escape(p.type)}</span>
        </div>
        <div class="film-frame">
          <iframe title="${title} · ${escape(p.type)} video demonstration" loading="lazy"
            src="https://www.youtube-nocookie.com/embed/${p.youtube}?playsinline=1&amp;rel=0"
            referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
        </div>
      </section>`
    : '';
  const shots = p.images || [];
  const gallery = shots.length
    ? `<section class="case-gallery" aria-label="${title} images">
          <div class="case-stage">
          ${shots
            .map(
              (shot, i) => `<figure>
            <a href="../media/${shot.src}" ${outside} aria-label="Open full size · ${escape(shot.title)}">${image(shot, '../', i > 0)}</a>
            <figcaption>${escape(shot.title)}</figcaption>
          </figure>`,
            )
            .join('\n          ')}
          </div>
          <div class="case-controls" hidden>
            <button type="button" aria-label="Previous image">←</button>
            <p aria-live="polite" aria-atomic="true"><span class="ordinal"></span> <span class="frame-name"></span></p>
            <button type="button" aria-label="Next image">→</button>
          </div>
        </section>`
    : '';
  const notes = `<ol class="case-notes">
        ${p.notes.map(([heading, copy]) => `<li><h2>${escape(heading)}</h2><p>${escape(copy)}</p></li>`).join('\n        ')}
      </ol>`;
  return `<!doctype html>
${stamp}
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <meta name="theme-color" content="#070e1c"/>
  <title>${title} — Wong Jia Sen</title>
  <meta name="description" content="${escape(p.summary)}"/>
  <link rel="canonical" href="${projectURL(p.id)}"/>
  <meta property="og:url" content="${projectURL(p.id)}"/>
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="${title} — Wong Jia Sen"/>
  <meta property="og:description" content="${escape(p.summary)}"/>
  <meta property="og:image" content="${origin}/media/${escape(shots[0]?.src || 'social.jpg')}"/>
  <meta property="og:image:alt" content="${escape(shots[0]?.alt || 'A brass hourglass above the Kuala Lumpur skyline')}"/>
  <link rel="icon" type="image/png" sizes="192x192" href="../media/favicon.png"/>
  <link rel="stylesheet" href="../css/portfolio.css"/>
  <link rel="stylesheet" href="../css/project.css"/>
  <script type="module" src="../bundle/project.js"></script>
</head>
<body class="project-page">
  <svg class="symbols" aria-hidden="true"><symbol id="arrow" viewBox="0 0 24 24"><path d="M4 20L20 4M4 4h16v16" stroke="currentColor" stroke-width="1.6" fill="none"/></symbol></svg>
  <header>
    <a href="../#home" ${outside} aria-label="Wong Jia Sen, home"><img src="../media/seal.svg" width="64" height="43" alt=""/></a>
    ${link('../#' + entryID(p), c.name)}
  </header>
  <main>
    <div class="case-layout${shots.length ? '' : ' text-case'}">
      <div class="case-intro">
        <p class="kicker">${escape(p.label || p.type)}</p>
        <h1>${title}</h1>
        ${p.role ? `<p class="case-role">${escape(p.role)}</p>` : ''}
        <p class="case-summary">${escape(p.summary)}</p>
        <p class="case-tools">${escape(p.tools)}</p>
        ${actions ? `<div class="links">${actions}</div>` : ''}
      </div>
      ${gallery || notes}
    </div>
    ${film ? film + '\n    ' : ''}${gallery ? notes : ''}
  </main>
  <footer>
    ${link('../#more-projects', 'All projects')}
    ${next !== p ? link(next.id + '.html', 'Next · ' + next.name) : ''}
  </footer>
</body>
</html>`;
}

export async function renderProjects() {
  const dir = 'docs/projects';
  if (!selected.length) throw Error('Choose a project to display on the scroll');
  if (
    new Set(projects.map((p) => p.id)).size !== projects.length ||
    new Set(selected).size !== selected.length
  )
    throw Error('Duplicate project ID');
  for (const id of selected)
    if (!byID(id)?.images?.length) throw Error('A selected project needs an image: ' + id);
  for (const p of projects) {
    if (!/^[a-z0-9-]+$/.test(p.id) || !plates[category(p)?.plate] || !p.notes.length)
      throw Error('Check project metadata: ' + p.id);
    for (const shot of p.images || []) {
      if (!shot.alt?.trim()) throw Error('Missing image description: ' + shot.src);
      await access('docs/media/' + shot.src);
    }
  }
  const path = 'docs/index.html';
  const source = await readFile(path, 'utf8');
  function replace(html, name, content) {
    const begin = '<!-- ' + name + ' -->',
      end = '<!-- /' + name + ' -->';
    const start = html.indexOf(begin),
      stop = html.indexOf(end);
    if (start < 0 || stop <= start) throw Error('Missing project boundary: ' + name);
    const indent = html.slice(html.lastIndexOf('\n', start) + 1, start);
    const markup = content
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => indent + line.replace(/^ {6}/, ''))
      .join('\n');
    return html.slice(0, start + begin.length) + '\n' + markup + '\n' + indent + html.slice(stop);
  }
  const updated = replace(
    replace(source, 'selected', showcase()),
    'catalog',
    categories.map(archive).join('\n'),
  );
  await mkdir(dir, { recursive: true });
  const files = new Map(
    projects.map((p) => [p.id + '.html', projectPage(p).replace(/^[ \t]*\n/gm, '') + '\n']),
  );
  for (const file of await readdir(dir)) {
    if (
      file.endsWith('.html') &&
      !files.has(file) &&
      (await readFile(dir + '/' + file, 'utf8')).startsWith('<!doctype html>\n' + stamp)
    )
      await unlink(dir + '/' + file);
  }
  for (const [file, content] of files) await writeFile(dir + '/' + file, content);
  const entries = [
    { url: origin + '/' },
    { url: origin + '/resume.html' },
    ...projects.map((p) => ({ url: projectURL(p.id), images: p.images })),
  ];
  const sitemap = entries.map(({ url, images = [] }) => {
    // Submit project screenshots only, leaving personal documents out of the image feed.
    const lines = ['  <url>', '    <loc>' + escape(url) + '</loc>'];
    for (const { src } of images) {
      if (!src.startsWith('work/')) continue;
      lines.push(`    <image:image><image:loc>${origin}/media/${escape(src)}</image:loc></image:image>`);
    }
    return [...lines, '  </url>'].join('\n');
  });
  await writeFile('docs/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemap.join('\n')}
</urlset>
`);
  if (source !== updated) await writeFile(path, updated);
}
