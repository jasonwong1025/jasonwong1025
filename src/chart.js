// A brass celestial dial in a second depth plane behind the hourglass.
export function chart(canvas) {
  const size = Math.min(2432, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.translate(size / 2, size / 2);
  ctx.scale(size / 1760, size / 1760);
  const turn = 2 * Math.PI;
  ctx.strokeStyle = ctx.fillStyle = '#f3c47e';
  const circle = (r, a, w = 1) => {
    ctx.lineWidth = w;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, turn);
    ctx.stroke();
  };
  for (const r of [327, 354, 383, 394, 399, 426, 482, 563, 569, 705])
    circle(r, r === 394 ? 0.55 : r === 426 ? 0.42 : 0.21, r === 394 ? 1.5 : 0.84);
  for (let i = 0; i < 360; i++) {
    ctx.rotate(turn / 360);
    ctx.globalAlpha = i % 5 ? 0.44 : 0.68;
    ctx.fillRect(-0.6, 400, i % 5 ? 1 : 1.6, i % 15 === 0 ? 24 : i % 5 === 0 ? 15 : 6);
    if (i % 5 === 0) {
      ctx.fillRect(-0.5, 564, 1, 6);
      if (i % 15 === 0) {
        ctx.globalAlpha = 0.2;
        ctx.fillRect(-0.45, 273, 0.9, 120);
        ctx.globalAlpha = 0.7;
        ctx.font = '13px Georgia';
        ctx.textAlign = 'center';
        ctx.fillText(String((i + 180) % 360), 0, -439);
      }
    }
  }
  for (let i = 0; i < 12; i++) {
    ctx.rotate(turn / 12);
    ctx.save();
    ctx.translate(0, 483);
    circle(7, 0.47);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.5, -2.5, 5, 5);
    ctx.restore();
  }
  for (const a of [-0.61, 0.92]) {
    ctx.save();
    ctx.rotate(a);
    ctx.scale(1, 0.48);
    circle(610, 0.29, 1.2);
    circle(628, 0.17, 1.1);
    ctx.restore();
  }
  let seed = 1025;
  const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1400; i++) {
    const x = (rng() - 0.5) * 1740,
      y = (rng() - 0.5) * 1740;
    const r = Math.hypot(x, y);
    ctx.globalAlpha = Math.max(0, Math.min((850 - r) / 180, 1)) * (rng() * 0.82 + 0.12);
    const w = 0.46 + rng() ** 9 * 2.3;
    ctx.fillRect(x, y, w, w);
  }
  for (const [x, y, r] of [
    [-413, -107, 24],
    [375, -278, 14],
    [-309, 273, 17],
    [423, 234, 28],
    [-220, -418, 11],
    [265, 330, 10],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.92;
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2);
    light.addColorStop(0, '#ffcd84b0');
    light.addColorStop(0.32, '#ffc06b33');
    light.addColorStop(1, '#ffc06b00');
    ctx.fillStyle = light;
    ctx.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
    ctx.fillStyle = '#ffedc6';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.17, 0);
      ctx.quadraticCurveTo(0, -2, 0, -r);
      ctx.quadraticCurveTo(0, -2, r * 0.17, 0);
      ctx.fill();
      ctx.rotate(Math.PI / 2);
    }
    ctx.restore();
  }
}
