import { findPath, GEM_COUNT, generateMaze, neighborCell, searchMaze } from './maze.js';
import { levelSeed } from './random.js';

export const MOVE_DURATION = 110;
const LIGHT_RADIUS = 5;
const GEM_POINTS = 100;
const GATE_POINTS = 250;

export function createWorld(seed) {
  const bestTimes = new Map();
  let state;

  function loadLevel(level, score = 0) {
    const size = 15 + (level - 1) * 6;
    const maze = generateMaze(size, levelSeed(seed, level));
    state = {
      seed, maze, level, score, entryScore: score,
      player: maze.start, origin: maze.start, motion: MOVE_DURATION,
      gems: new Set(maze.gems), discovered: new Uint8Array(maze.passages.length),
      light: null, steps: 0, elapsed: 0, complete: false,
      best: bestTimes.get(level), newBest: false, hint: [], hintTime: 0,
    };
    revealPassages();
  }

  function revealPassages() {
    state.light = searchMaze(state.maze, state.player, LIGHT_RADIUS);
    for (const cell of state.light.cells) state.discovered[cell] = 1;
  }

  function advance(milliseconds) {
    if (!state.complete) state.elapsed += milliseconds;
    state.motion = Math.min(MOVE_DURATION, state.motion + milliseconds);
    state.hintTime = Math.max(0, state.hintTime - milliseconds);
  }

  function moveTo(cell) {
    if (state.complete || state.motion < MOVE_DURATION) return null;
    const dx = cell % state.maze.size - state.player % state.maze.size;
    const dy = Math.floor(cell / state.maze.size) - Math.floor(state.player / state.maze.size);
    if (Math.abs(dx) + Math.abs(dy) !== 1
      || neighborCell(state.maze, state.player, dx, dy) !== cell) return null;

    state.origin = state.player;
    state.player = cell;
    state.motion = 0;
    state.steps += 1;
    revealPassages();

    if (state.gems.delete(cell)) {
      state.score += GEM_POINTS;
      return state.gems.size ? 'gem' : 'unlock';
    }
    if (cell === state.maze.exit) {
      if (state.gems.size) return 'locked';
      state.complete = true;
      state.score += GATE_POINTS;
      if (state.best === undefined || state.elapsed < state.best) {
        state.newBest = true;
        state.best = state.elapsed;
        bestTimes.set(state.level, state.elapsed);
      }
      return 'win';
    }
    return 'move';
  }

  function showHint() {
    state.hint = findPath(state.maze, state.player, state.maze.exit);
    state.hintTime = 3600;
  }

  loadLevel(1);
  return {
    get state() { return state; },
    advance, moveTo, showHint,
    reset: () => loadLevel(1),
    retryLevel: () => loadLevel(state.level, state.entryScore),
    nextLevel: () => loadLevel(state.level + 1, state.score),
  };
}

export function gemsCollected(state) {
  return GEM_COUNT - state.gems.size;
}

export function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return [Math.floor(seconds / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0')).join(':');
}
