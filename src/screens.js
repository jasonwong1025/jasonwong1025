// Place phone captures side by side on the scroll. The viewer still opens
// each original image separately, at its full resolution.
export function screens(images) {
  const first = images[0];
  const ratio = first.naturalWidth / first.naturalHeight;
  if (images.length === 1 && ratio >= 1.6 && ratio < 2.1) return first;

  const sheet = document.createElement('canvas');
  sheet.width = 1600;
  sheet.height = 1000;
  const ctx = sheet.getContext('2d');
  const wash = ctx.createLinearGradient(0, 0, 0, sheet.height);
  wash.addColorStop(0, '#07101f');
  wash.addColorStop(0.5, '#24334b');
  wash.addColorStop(1, '#070e1c');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.strokeStyle = '#c29a5c';
  ctx.lineWidth = 2;
  const slot = (sheet.width - 40) / images.length;
  images.forEach((image, i) => {
    const scale = Math.min((slot - 30) / image.naturalWidth, 920 / image.naturalHeight);
    const w = Math.round(image.naturalWidth * scale);
    const h = Math.round(image.naturalHeight * scale);
    const x = Math.round(20 + (i + 0.5) * slot - w / 2);
    const y = (sheet.height - h) / 2;
    ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
    ctx.drawImage(image, x, y, w, h);
  });
  return sheet;
}
