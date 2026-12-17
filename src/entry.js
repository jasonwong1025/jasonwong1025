// Count completed resources, never elapsed time. WebGL initialisers resolve
// after their first frame, or after choosing an already-loaded still.
export async function settleAssets(jobs, progress) {
  let done = 0;
  const results = await Promise.allSettled(
    jobs.map(async (job) => {
      try {
        return await job;
      } finally {
        progress(Math.floor((++done * 100) / jobs.length));
      }
    }),
  );
  return results.filter((result) => result.status === 'rejected').map((result) => result.reason);
}

function backdrop(file) {
  const image = new Image();
  image.src = 'media/sky/' + file + '.webp';
  return image.decode();
}

export async function readyForEntry(models) {
  const meter = document.querySelector('.meter');
  const arc = meter.querySelector('.arc');
  const status = document.querySelector('.loader-status span');
  const jobs = [
    ...models,
    // Archive thumbnails are only needed after opening their entry.
    ...Array.from(document.images)
      .filter((img) => img.loading !== 'lazy')
      .map((img) => img.decode()),
    ...['carina', 'hourglass', 'astrolabe', 'kuala-lumpur'].map(backdrop),
    ...['400 1em Cormorant', 'italic 400 1em Cormorant', '500 1em Manrope'].map((font) =>
      document.fonts.load(font),
    ),
    document.fonts.ready,
  ];
  const failures = await settleAssets(jobs, (value) => {
    meter.setAttribute('aria-valuenow', value);
    status.textContent = value + '%';
    arc.style.strokeDashoffset = 100 - value;
  });
  if (failures.length) {
    console.warn('Unable to prepare every asset.', failures);
    document.querySelector('#recovery p').textContent =
      'Some assets couldn’t load. Retry or continue with the available artwork.';
    document.querySelector('#recovery').hidden = false;
    return false;
  }
  return document.documentElement.classList.contains('loading');
}

export function reveal(reduced) {
  const cover = document.getElementById('curtain');
  if (!reduced) cover.classList.add('leaving');
  document.documentElement.classList.remove('loading');
  if (reduced || !cover.animate) {
    cover.remove();
    return;
  }
  // Move the actual seal from the dial into the header. Measure after restoring
  // the scrollbar so that the destination matches the final page layout.
  const mark = document.querySelector('.wordmark img');
  const seal = cover.querySelector('.meter img');
  const a = seal.getBoundingClientRect();
  const b = mark.getBoundingClientRect();
  const dx = a.left - b.left + (a.width - b.width) / 2;
  const dy = a.top - b.top + (a.height - b.height) / 2;
  const flight = seal.cloneNode();
  Object.assign(flight.style, {
    position: 'fixed',
    left: b.left + 'px',
    top: b.top + 'px',
    width: b.width + 'px',
    height: b.height + 'px',
    zIndex: 1001,
    pointerEvents: 'none',
  });
  document.body.append(flight);
  mark.style.visibility = seal.style.visibility = 'hidden';
  const duration = 880;
  const travel = flight.animate(
    [
      { transform: `translate(${dx}px,${dy}px) scale(${a.width / b.width})` },
      { transform: `translate(${dx * 0.6}px,${dy * 0.21}px) scale(1.18) rotate(-17deg)`, offset: 0.53 },
      { transform: 'none' },
    ],
    { duration, easing: 'cubic-bezier(.64,0,.2,1)' },
  );
  travel.finished.finally(() => {
    flight.remove();
    mark.style.removeProperty('visibility');
  });
  const lift = cover.animate(
    [
      { opacity: 1, transform: 'scale(1)' },
      { opacity: 0, transform: 'scale(1.42)' },
    ],
    { duration: 720, easing: 'cubic-bezier(.64,0,.25,1)', fill: 'forwards' },
  );
  lift.onfinish = () => cover.remove();
}
