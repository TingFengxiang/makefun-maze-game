import { MOVE_DURATION } from './world.js';
import { pathFromSearch, searchMaze } from './maze.js';

const PLAY_STEPS = 56;
const STEP_TIME = 750;

function planAutopilotRoute(state) {
  const search = searchMaze(state.maze, state.player);
  const destination = search.cells.find((cell) => state.gems.has(cell)) ?? state.maze.exit;
  return pathFromSearch(search, destination);
}

export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') return 'title';

  const { state } = world;
  // Four routes across a finite maze bound the outing through all three gems and the gate.
  const limit = name === 'play' ? PLAY_STEPS : state.maze.passages.length * (state.gems.size + 1);
  let route = [];
  for (let step = 0; step < limit && !state.complete; step += 1) {
    if (!route.length) route = planAutopilotRoute(state);
    if (name === 'play' && !state.gems.size && route[0] === state.maze.exit) break;
    world.advance(STEP_TIME);
    world.moveTo(route.shift());
  }
  // The captured lantern sits at the end of its last movement.
  state.motion = MOVE_DURATION;
  return state.complete ? 'complete' : 'play';
}
