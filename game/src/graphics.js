export const WIDTH = 1280;
export const HEIGHT = 800;
export const BOARD = { x: 67, y: 175, width: 795, height: 515 };
export const INK = '#f4e7c9';
export const MUTED = '#a0abbc';
export const GOLD = '#edba70';
export const TEAL = '#6de4d6';
export const MONO = '"DejaVu Sans Mono", monospace';
export const SERIF = 'Georgia, "Liberation Serif", serif';
export const SANS = 'system-ui, sans-serif';

export function roundedBox(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.stroke();
}

export function text(ctx, value, x, y, { font = `14px ${SANS}`, color = INK, align = 'left', tracking = 0 } = {}) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = `${tracking}px`;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
  ctx.letterSpacing = '0px';
}

export function label(ctx, value, x, y, color = MUTED, align = 'left') {
  text(ctx, value, x, y, { font: `600 11px ${MONO}`, color, align, tracking: 1.5 });
}

export function diamond(ctx, x, y, radius, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius * 0.73, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius * 0.73, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function circle(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function lanternInsignia(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#f2c27e';
  ctx.beginPath();
  ctx.arc(0, -9, 3.3, Math.PI, 2 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-3.8, -8);
  ctx.lineTo(3.8, -8);
  ctx.lineTo(7.4, -3);
  ctx.lineTo(5, 8.4);
  ctx.lineTo(-5, 8.4);
  ctx.lineTo(-7.4, -3);
  ctx.closePath();
  ctx.fillStyle = '#442d20';
  ctx.fill();
  ctx.stroke();
  glow(ctx, 0, 1, 16, 'rgba(255,164,65,.5)');
  diamond(ctx, 0, 0.7, 4.3, '#ffdb91');
  line(ctx, -6, 10.7, 6, 10.7, '#e9ab60');
  ctx.restore();
}
