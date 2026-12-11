import { MOVE_DURATION } from './world.js';
import { BOARD, GOLD, TEAL, circle, diamond, glow, line } from './graphics.js';

export function cellAtPoint(x, y, size) {
  const column = Math.floor((x - BOARD.x) * size / BOARD.width);
  const row = Math.floor((y - BOARD.y) * size / BOARD.height);
  if (column < 0 || row < 0 || column >= size || row >= size) return -1;
  return row * size + column;
}

function drawStone(ctx, x, y, width, height, texture, visible, title) {
  const light = visible || title;
  ctx.fillStyle = light ? (texture % 3 ? '#22293a' : '#252d40') : '#161d2d';
  ctx.fillRect(x, y, width + .3, height + .3);
  if (width < 14) return;
  ctx.fillStyle = light ? '#171d2c' : '#121827';
  ctx.fillRect(x, y + height - 3, width, 3);
  line(ctx, x, y + .5, x + width, y + .5, light ? '#33394b' : '#1b2334');
  const seam = x + width * (texture % 2 ? .38 : .64);
  line(ctx, seam, y + 1, seam, y + height - 3, light ? '#1b2233' : '#141b29');
  if (light && texture % 4 === 0) {
    line(ctx, x + 4, y + height * .62, x + width * .27, y + height * .62, '#2d3547');
  }
}

function drawPassage(ctx, x, y, width, height, texture, distance, explored, title) {
  const brightness = 1 - Math.max(distance, 0) / 6;
  ctx.fillStyle = distance >= 0
    ? `rgb(${39 + 55 * brightness} ${35 + 36 * brightness} ${41 + 12 * brightness})`
    : explored ? '#2e2d39' : title ? '#111725' : '#0e1420';
  ctx.fillRect(x, y, width + .3, height + .3);
  if (width < 13 || (!explored && !title)) return;
  ctx.strokeStyle = distance >= 0 ? '#dfaa6b23' : explored ? '#9c805528' : '#667a9413';
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2);
  ctx.fillStyle = distance >= 0 ? '#ffc07833' : '#74829726';
  ctx.fillRect(x + width * (.20 + (texture % 5) / 10), y + height * .69, 2, 1);
}

function drawTiles(ctx, state, width, height, title) {
  const { maze, light, discovered } = state;
  const { size, passages } = maze;
  for (let cell = 0; cell < passages.length; cell += 1) {
    const column = cell % size;
    const row = Math.floor(cell / size);
    const x = BOARD.x + column * width;
    const y = BOARD.y + row * height;
    const texture = Math.imul(cell + 47, 0x85ebca6b) >>> 24;

    if (passages[cell]) {
      drawPassage(ctx, x, y, width, height, texture, light.distance[cell], discovered[cell], title);
    } else {
      const visible = discovered[cell - size] || discovered[cell + size]
        || (column > 0 && discovered[cell - 1]) || (column < size - 1 && discovered[cell + 1]);
      drawStone(ctx, x, y, width, height, texture, visible, title);
    }
  }
}

export function drawGate(ctx, x, y, unit, opened, phase = 0) {
  ctx.save();
  ctx.translate(x, y + 0.6);
  ctx.scale(unit, unit);
  ctx.lineWidth = 1.2;
  glow(ctx, 0, 0, 28 + Math.sin(phase) * 2, opened ? '#ffab456c' : '#ffab453e');
  ctx.beginPath();
  ctx.moveTo(-9, 9);
  ctx.lineTo(-9, -1);
  ctx.arc(0, -1, 9, Math.PI, 0);
  ctx.lineTo(9, 9);
  ctx.closePath();
  ctx.fillStyle = opened ? '#b26b32' : '#403024';
  ctx.fill();
  ctx.strokeStyle = '#ffd496';
  ctx.stroke();
  if (opened) {
    glow(ctx, 0, 0, 10, '#ffde9bde');
    diamond(ctx, 0, -1, 4, '#ffe3ac');
  } else {
    for (const bar of [-4, 0, 4]) line(ctx, bar, -6, bar, 8, '#ba874c');
    line(ctx, -8, 3, 8, 3, '#e0af68');
  }
  line(ctx, -11, 10, 11, 10, '#ecb769');
  diamond(ctx, 0, -12.5, 2.3, '#ffe0a5');
  ctx.restore();
}

function drawGem(ctx, x, y, unit, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(unit, unit);
  if (lit) glow(ctx, 0, 0, 23, '#40e0d56b');
  diamond(ctx, 0, 0, 9, lit ? '#50dacb' : '#428e8d', '#a4fff1');
  line(ctx, 0, -7, 0, 7, '#c5fff0aa');
  line(ctx, -6, 0, 6, 0, '#317e81');
  ctx.restore();
}

function drawLanternBearer(ctx, x, y, unit, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(unit, unit);
  const flicker = Math.sin(phase * 1.7) * 2;
  glow(ctx, 0, 0, 59 + flicker, '#ffa74951');
  glow(ctx, 0, 0, 30 + flicker, '#ffb85392');
  circle(ctx, -3, 1, 7.2, '#221a25');
  circle(ctx, -3, -3.8, 4.4, '#f1ba74');
  circle(ctx, -3, -3.2, 3, '#7e4c32');
  circle(ctx, 3.9, 1.2, 5.6, '#fc8a32');
  circle(ctx, 3.9, 1.2, 3.7, '#fff3be');
  ctx.restore();
}

function drawHint(ctx, state, center, phase) {
  if (!state.hintTime) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.hintTime / 500) * (.67 + .28 * Math.sin(phase * 3));
  for (const cell of state.hint) {
    const [x, y] = center(cell);
    glow(ctx, x, y, 13, '#55ebd14e');
    circle(ctx, x, y, 2.5, TEAL);
  }
  ctx.restore();
}

export function drawMazeBoard(ctx, state, screen, phase) {
  const { size, exit } = state.maze;
  const width = BOARD.width / size;
  const height = BOARD.height / size;
  const unit = Math.min(1, height / 30);
  const center = (cell) => [
    BOARD.x + (cell % size + .5) * width,
    BOARD.y + (Math.floor(cell / size) + .5) * height,
  ];
  const title = screen === 'title';

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(BOARD.x, BOARD.y, BOARD.width, BOARD.height, 5);
  ctx.clip();
  drawTiles(ctx, state, width, height, title);
  drawHint(ctx, state, center, phase);

  for (const gem of state.gems) {
    const lit = state.light.distance[gem] >= 0;
    if (title || state.discovered[gem]) drawGem(ctx, ...center(gem), unit, lit);
  }
  drawGate(ctx, ...center(exit), unit, !state.gems.size, phase);

  const [fromX, fromY] = center(state.origin);
  const [toX, toY] = center(state.player);
  const progress = Math.min(1, state.motion / MOVE_DURATION);
  const ease = progress * progress * (3 - 2 * progress);
  drawLanternBearer(ctx, fromX + (toX - fromX) * ease, fromY + (toY - fromY) * ease, unit, phase);
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(BOARD.x, BOARD.y, BOARD.width, BOARD.height, 5);
  ctx.strokeStyle = '#3c3d49';
  ctx.stroke();
}

export function drawMinimap(ctx, state, x, y, size) {
  const tile = size / state.maze.size;
  ctx.fillStyle = '#090f1a';
  ctx.fillRect(x - 4, y - 4, size + 8, size + 8);
  ctx.strokeStyle = '#2c3648';
  ctx.strokeRect(x - 4, y - 4, size + 8, size + 8);
  const center = (cell) => [
    x + (cell % state.maze.size + .5) * tile,
    y + (Math.floor(cell / state.maze.size) + .5) * tile,
  ];

  for (let cell = 0; cell < state.discovered.length; cell += 1) {
    if (!state.discovered[cell]) continue;
    const [cx, cy] = center(cell);
    ctx.fillStyle = state.light.distance[cell] >= 0 ? '#b39269' : '#596779';
    ctx.fillRect(cx - tile / 2, cy - tile / 2, tile + .1, tile + .1);
  }
  for (const gem of state.gems) {
    if (state.discovered[gem]) diamond(ctx, ...center(gem), tile * .37, TEAL);
  }
  const [exitX, exitY] = center(state.maze.exit);
  diamond(ctx, exitX, exitY, 4.5, state.gems.size ? '#5c3d25' : GOLD, '#f0bb70');
  const [playerX, playerY] = center(state.player);
  glow(ctx, playerX, playerY, 10, '#ffc56f70');
  circle(ctx, playerX, playerY, 2.8, '#ffe2a3');
}
