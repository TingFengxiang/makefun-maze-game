import { mulberry32, shuffle } from './random.js';

export const DIRECTIONS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const GEM_COUNT = 3;

export function generateMaze(size, seed) {
  const random = mulberry32(seed);
  const passages = new Uint8Array(size * size);
  const start = size + 1;
  const exit = (size - 2) * size + size - 2;
  const stack = [start];
  passages[start] = 1;

  // A stack gives the recursive backtracker the same visit order without a call stack limit.
  while (stack.length) {
    const current = stack.at(-1);
    const x = current % size;
    const y = Math.floor(current / size);
    const direction = shuffle([...DIRECTIONS], random).find(([dx, dy]) => {
      const nextX = x + dx * 2;
      const nextY = y + dy * 2;
      return nextX > 0 && nextY > 0 && nextX < size - 1 && nextY < size - 1
        && !passages[nextY * size + nextX];
    });
    if (!direction) {
      stack.pop();
      continue;
    }
    const [dx, dy] = direction;
    const wall = current + dy * size + dx;
    const next = wall + dy * size + dx;
    passages[wall] = passages[next] = 1;
    stack.push(next);
  }

  const maze = { size, start, exit, passages };
  return { ...maze, gems: placeGems(maze, random) };
}

export function neighborCell(maze, cell, dx, dy) {
  const x = cell % maze.size + dx;
  const y = Math.floor(cell / maze.size) + dy;
  if (x < 0 || y < 0 || x >= maze.size || y >= maze.size) return -1;
  const next = y * maze.size + x;
  return maze.passages[next] ? next : -1;
}

export function searchMaze(maze, start, radius = Infinity) {
  const distance = new Int32Array(maze.passages.length).fill(-1);
  const previous = new Int32Array(maze.passages.length).fill(-1);
  const cells = [start];
  distance[start] = 0;

  for (let index = 0; index < cells.length; index += 1) {
    const cell = cells[index];
    if (distance[cell] === radius) continue;
    for (const [dx, dy] of DIRECTIONS) {
      const next = neighborCell(maze, cell, dx, dy);
      if (next < 0 || distance[next] !== -1) continue;
      distance[next] = distance[cell] + 1;
      previous[next] = cell;
      cells.push(next);
    }
  }
  return { cells, distance, previous };
}

export function pathFromSearch(search, destination) {
  if (search.distance[destination] === undefined || search.distance[destination] < 0) return [];
  const path = [];
  for (let cell = destination; search.previous[cell] !== -1; cell = search.previous[cell]) {
    path.push(cell);
  }
  return path.reverse();
}

export function findPath(maze, start, destination) {
  return pathFromSearch(searchMaze(maze, start), destination);
}

function placeGems(maze, random) {
  const { cells, distance } = searchMaze(maze, maze.start);
  const farthest = distance[cells.at(-1)];
  const rooms = shuffle(cells.filter((cell) => {
    const x = cell % maze.size;
    const y = Math.floor(cell / maze.size);
    return x % 2 === 1 && y % 2 === 1 && cell !== maze.start && cell !== maze.exit;
  }), random);
  const gems = [];
  for (const band of [0.28, 0.58, 0.86]) {
    const target = Math.round(farthest * band);
    const closest = rooms.reduce((best, cell) =>
      Math.abs(distance[cell] - target) < Math.abs(distance[best] - target) ? cell : best
    );
    gems.push(closest);
    rooms.splice(rooms.indexOf(closest), 1);
  }
  return gems;
}
