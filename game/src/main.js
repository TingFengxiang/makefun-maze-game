import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { findPath, neighborCell } from './maze.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, formatTime, gemsCollected, MOVE_DURATION } from './world.js';

const params = new URLSearchParams(location.search);
const seedText = params.get('seed');
const suppliedSeed = seedText === null || seedText.trim() === '' ? NaN : Number(seedText);
const seed = Number.isSafeInteger(suppliedSeed)
  ? suppliedSeed >>> 0
  : Math.floor(Math.random() * 4294967296);

const stage = document.querySelector('#stage');
const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let screen = 'title';
let lastFrame = performance.now();
let directions = [];
let route = [];
let notice = '';
let noticeUntil = 0;

const input = createInput(stage, canvas, {
  confirm, retry, pause, hint, move, travel,
  mazeSize: () => world.state.maze.size,
  sound: audio.toggle,
});

function startPlaying(message) {
  directions = [];
  route = [];
  notice = '';
  lastFrame = performance.now();
  screen = 'play';
  input.setScreen(screen);
  canvas.focus();
  status.textContent = message;
}

function confirm() {
  if (screen === 'play') return;
  audio.activate();
  if (screen === 'complete') world.nextLevel();
  const message = screen === 'paused' ? 'Expedition resumed.' : `Level ${world.state.level}. Find three gems.`;
  startPlaying(message);
}

function retry() {
  if (screen !== 'paused' && screen !== 'complete') return;
  audio.activate();
  world.retryLevel();
  startPlaying(`Level ${world.state.level} restarted. Find three gems.`);
}

function pause() {
  if (screen === 'paused') {
    confirm();
  } else if (screen === 'play') {
    world.advance(Math.max(0, performance.now() - lastFrame));
    screen = 'paused';
    input.setScreen(screen);
    input.focusPrimary();
    status.textContent = 'Expedition paused.';
  }
}

function showNotice(message) {
  notice = message;
  noticeUntil = world.state.elapsed + 2800;
  status.textContent = message;
}

function hint() {
  if (screen !== 'play') return;
  world.showHint();
  showNotice(world.state.gems.size ? 'Route to gate · Collect all three gems first' : 'Route to the golden gate');
}

function move(dx, dy) {
  if (screen !== 'play') return;
  audio.activate();
  route = [];
  directions.push([dx, dy]);
}

function travel(cell) {
  if (screen !== 'play' || cell < 0 || !world.state.maze.passages[cell]) return;
  audio.activate();
  directions = [];
  route = findPath(world.state.maze, world.state.player, cell);
}

function followInput() {
  const { state } = world;
  if (state.motion < MOVE_DURATION) return;

  const direction = directions.shift();
  const destination = direction ? neighborCell(state.maze, state.player, ...direction) : route.shift();
  if (destination === undefined || destination < 0) return;

  const event = world.moveTo(destination);
  audio.play(event);
  if (event === 'gem') showNotice(`Gem recovered · ${gemsCollected(state)} of 3`);
  if (event === 'unlock') showNotice('All gems recovered · The gate is open');
  if (event === 'locked') showNotice('Gate locked · Find the remaining gems');
  if (event === 'win') {
    directions = [];
    route = [];
    notice = '';
    screen = 'complete';
    input.setScreen(screen);
    input.focusPrimary();
    status.textContent = `Level ${state.level} complete in ${formatTime(state.elapsed)} and ${state.steps} steps. Score ${state.score}.`;
  }
}

function paint(visionTime = 0) {
  const { state } = world;
  renderer.draw(state, screen, reducedMotion.matches ? 0 : visionTime, state.elapsed < noticeUntil ? notice : '');
  canvas.dataset.player = state.player;
  canvas.dataset.steps = state.steps;
  canvas.dataset.elapsed = Math.floor(state.elapsed);
  canvas.dataset.level = state.level;
}

function animate(now) {
  const delta = Math.max(0, now - lastFrame);
  lastFrame = now;
  if (screen === 'play' || screen === 'complete') world.advance(delta);
  if (screen === 'play') followInput();
  paint(screen === 'play' ? world.state.elapsed : 0);
  requestAnimationFrame(animate);
}

if (params.has('shot')) {
  screen = stageShot(params.get('shot'), world);
  input.setScreen(screen);
  requestAnimationFrame(() => {
    paint();
    window.__shotReady = true;
  });
  window.addEventListener('resize', () => paint());
} else {
  input.bind();
  input.setScreen(screen);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') pause();
  });
  requestAnimationFrame(animate);
}
