import { drawGate, drawMazeBoard, drawMinimap } from './board.js';
import { GEM_COUNT } from './maze.js';
import { formatTime, gemsCollected } from './world.js';
import {
  BOARD, GOLD, HEIGHT, INK, MONO, MUTED, SERIF, TEAL, WIDTH,
  circle, diamond, glow, label, lanternInsignia, line, roundedBox, text,
} from './graphics.js';

const PANEL = '#111927';
const BORDER = '#2b3445';
const HAIRLINE = '#293445';
const SIDE = 888;

function drawBackdrop(ctx) {
  ctx.fillStyle = '#0b101b';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  glow(ctx, 325, 105, 500, '#3a2d3a42');
  glow(ctx, 1110, 530, 440, '#16274173');

  ctx.save();
  ctx.strokeStyle = '#788bad13';
  ctx.lineWidth = 1;
  for (const x of [23.5, 1256.5]) {
    for (let y = 45; y < 770; y += 22) line(ctx, x - 2, y, x + 2, y, '#71809c29');
  }
  ctx.strokeRect(23.5, 24.5, 1233, 751);
  ctx.restore();
}

function drawHeader(ctx) {
  roundedBox(ctx, 48.5, 45.5, 47, 47, 12, '#221e25', '#6b4c34');
  lanternInsignia(ctx, 72, 69, 1.14);
  text(ctx, 'Lantern Maze', 112, 68, { font: `bold 34px ${SERIF}` });
  line(ctx, 48, 105.5, 1232, 105.5, HAIRLINE);
}

function drawRunStats(ctx, state) {
  const open = !state.gems.size;
  roundedBox(ctx, SIDE + .5, 124.5, 343, 205, 11, PANEL, BORDER);
  label(ctx, 'RUN STATS', 909, 148);
  roundedBox(ctx, 1124.5, 136.5, 86, 23, 11, '#2a2228', '#574135');
  label(ctx, `LEVEL ${String(state.level).padStart(2, '0')}`, 1168, 148, GOLD, 'center');

  const metrics = [
    ['TIME', formatTime(state.elapsed), 910, GOLD],
    ['STEPS', state.steps, 1021, INK],
    ['SCORE', state.score, 1117, INK],
  ];
  for (const [name, value, x, color] of metrics) {
    label(ctx, name, x, 184);
    text(ctx, value, x, 210, { font: `27px ${MONO}`, color });
  }
  line(ctx, 909, 235.5, 1211, 235.5, HAIRLINE);
  label(ctx, 'GEMS', 910, 259);
  for (let index = 0; index < GEM_COUNT; index += 1) {
    const x = 978 + 26 * index;
    const collected = index < gemsCollected(state);
    if (collected) glow(ctx, x, 259, 15, '#48c6b942');
    diamond(ctx, x, 259, 8.5, collected ? TEAL : '#19253a', collected ? '#b6fff1' : '#516478');
  }
  text(ctx, `${gemsCollected(state)} / ${GEM_COUNT}`, 1049, 259, { font: `12px ${MONO}`, color: open ? TEAL : MUTED });
  text(ctx, open ? 'Gate open' : 'Gate locked', 1210, 259, { color: open ? TEAL : GOLD, align: 'right' });

  line(ctx, 909, 281.5, 1211, 281.5, HAIRLINE);
  label(ctx, 'BEST TIME', 910, 304);
  text(ctx, state.best === undefined ? '—' : formatTime(state.best), 1210, 304, {
    font: `13px ${MONO}`, color: state.newBest ? GOLD : MUTED, align: 'right',
  });
}

function drawExplorationPanel(ctx, state) {
  roundedBox(ctx, SIDE + .5, 345.5, 343, 225, 11, PANEL, BORDER);
  label(ctx, 'MINIMAP', 909, 370);
  line(ctx, 909, 387.5, 1211, 387.5, HAIRLINE);
  drawMinimap(ctx, state, 915, 404, 145);

  let explored = 0;
  let walkable = 0;
  for (let cell = 0; cell < state.maze.passages.length; cell += 1) {
    explored += state.discovered[cell];
    walkable += state.maze.passages[cell];
  }
  text(ctx, `${Math.floor(explored * 100 / walkable)}%`, 1084, 431, { font: `25px ${MONO}` });
  label(ctx, 'EXPLORED', 1084, 456);
  circle(ctx, 1090, 490, 3.5, '#ffe2a3');
  text(ctx, 'You are here', 1103, 490, { color: MUTED });
  diamond(ctx, 1090, 515, 4.8, '#6e4727', GOLD);
  text(ctx, 'Golden gate', 1103, 515, { color: MUTED });
  ctx.fillStyle = '#8293a5';
  ctx.fillRect(1086, 537, 8, 5);
  text(ctx, 'Mapped path', 1103, 539, { color: MUTED });
}

function drawControlsPanel(ctx) {
  roundedBox(ctx, SIDE + .5, 585.5, 343, 122, 11, PANEL, BORDER);
  label(ctx, 'CONTROLS', 909, 611);
  text(ctx, 'Arrows / WASD or click a passage', 909, 684, { color: MUTED });
}

function drawLabyrinthPanel(ctx, state, screen, phase, notice) {
  roundedBox(ctx, 48.5, 124.5, 831, 583, 11, '#111824', BORDER);
  label(ctx, 'THE LABYRINTH', 68, 150);
  if (notice) text(ctx, notice, 462, 150, { color: GOLD, align: 'center' });
  label(ctx, `${state.maze.size} × ${state.maze.size}`, 861, 150, MUTED, 'right');
  drawMazeBoard(ctx, state, screen, phase);
}

function drawFooter(ctx, seed) {
  line(ctx, 48, 729.5, 1232, 729.5, HAIRLINE);
  glow(ctx, 58, 752, 12, '#ffae6c61');
  circle(ctx, 58, 752, 3.5, '#ffe0a5');
  text(ctx, 'Lantern', 72, 752, { color: MUTED });
  diamond(ctx, 153, 752, 6, TEAL);
  text(ctx, 'Gem', 165, 752, { color: MUTED });
  diamond(ctx, 224, 752, 5.8, '#403024', GOLD);
  text(ctx, 'Exit gate', 237, 752, { color: MUTED });
  label(ctx, `SEED / ${String(seed).padStart(4, '0')}`, 1232, 752, MUTED, 'right');
}

function drawOverlayFrame(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(BOARD.x, BOARD.y, BOARD.width, BOARD.height, 5);
  ctx.clip();
  ctx.fillStyle = '#070a1452';
  ctx.fillRect(BOARD.x, BOARD.y, BOARD.width, BOARD.height);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = '#030409bb';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 9;
  roundedBox(ctx, 232, 241, 465, 382, 15, '#151926');
  ctx.restore();

  const surface = ctx.createLinearGradient(232, 241, 697, 623);
  surface.addColorStop(0, '#26202b');
  surface.addColorStop(.48, '#161b2a');
  surface.addColorStop(1, '#141a27');
  roundedBox(ctx, 232.5, 241.5, 464, 381, 15, surface, '#a27349');
  roundedBox(ctx, 242.5, 251.5, 444, 361, 10, '#00000000', '#694f3b87');
  for (const x of [244, 685]) {
    for (const y of [254, 610]) diamond(ctx, x, y, 4.8, '#dab17a');
  }
  line(ctx, 371, 388.5, 557, 388.5, '#896447');
  diamond(ctx, 464, 389, 5, '#e4ad68');
}

function drawTitle(ctx) {
  glow(ctx, 464, 304, 58, '#a7683e63');
  ctx.beginPath();
  ctx.arc(464, 304, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#8f6349';
  ctx.stroke();
  lanternInsignia(ctx, 464, 304, 1.48);
  text(ctx, 'Lantern Maze', 464, 356, { font: `62px ${SERIF}`, align: 'center' });
  text(ctx, 'Find three gems and reach the golden gate.', 464, 426, { font: '16px system-ui', color: '#ded4c8', align: 'center' });
  text(ctx, 'Your lantern maps the passages as you go.', 464, 450, { font: '14px system-ui', color: MUTED, align: 'center' });
  label(ctx, 'PRESS ENTER TO BEGIN', 464, 567, MUTED, 'center');
}

function drawPaused(ctx) {
  lanternInsignia(ctx, 464, 304, 1.48);
  text(ctx, 'Expedition paused', 464, 356, { font: `48px ${SERIF}`, align: 'center' });
  text(ctx, 'Press P or Esc to resume.', 464, 435, { color: MUTED, align: 'center' });
}

function drawCompletion(ctx, state, phase) {
  drawGate(ctx, 464, 300, 2.05, true, phase);
  text(ctx, `Level ${state.level} complete`, 464, 356, { font: `53px ${SERIF}`, align: 'center' });

  const results = [
    [formatTime(state.elapsed), state.newBest ? 'NEW BEST' : 'TIME', 333, GOLD],
    [state.steps, 'STEPS', 464, INK],
    ['+250', 'GATE BONUS', 595, TEAL],
  ];
  for (const [value, name, x, color] of results) {
    text(ctx, value, x, 438, { font: `25px ${MONO}`, color, align: 'center' });
    label(ctx, name, x, 465, MUTED, 'center');
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });

  function draw(state, screen, visionTime = 0, notice = '') {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
    const phase = visionTime / 560;

    drawBackdrop(ctx);
    drawHeader(ctx);
    drawLabyrinthPanel(ctx, state, screen, phase, notice);
    drawRunStats(ctx, state);
    drawExplorationPanel(ctx, state);
    drawControlsPanel(ctx);
    drawFooter(ctx, state.seed);
    if (screen === 'play') return;
    drawOverlayFrame(ctx);
    if (screen === 'title') drawTitle(ctx);
    if (screen === 'paused') drawPaused(ctx);
    if (screen === 'complete') drawCompletion(ctx, state, phase);
  }
  return { draw };
}
