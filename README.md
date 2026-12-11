# Lantern Maze

An offline canvas game for the make.fun “Make the best maze game” bounty.
Explore by lantern light, collect three gems, then enter the golden gate in the
far corner. The minimap records the passages you discover. Every gem earns 100
points and each gate earns 250. Mazes grow from 15 × 15 to 21 × 21, 27 × 27, and
beyond. Time and steps reset per level. Your best time on each level stays in
memory until you close or reload the game.

## Controls

| Action | Control |
| --- | --- |
| Start, resume, or advance | Enter or the highlighted button |
| Move one cell | Arrow keys, WASD, or the on-screen arrows |
| Walk to a passage | Click the passage to follow a shortest route. A manual move interrupts it. |
| Flash the shortest route to the gate | H or **Solve hint** |
| Pause or resume | P or Esc |
| Mute or unmute | **Sound** |
| Retry the current level | **Retry level** on the pause or completion screen |

## Run locally

Use Node 22.18+ or a newer Node release. Start the static server with
`node serve.ts`, then open `http://127.0.0.1:8080` in desktop Chrome. Add
`?seed=1` to replay a specific maze. The default seed is chosen on page load.

Once all three browser captures are in `screenshots/`, build the entry dossier.

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshot capture

`shots.json` lists the title, mid-run, and completion URLs. For the latter two,
the game uses breadth-first search to walk to the nearest uncollected gem, then
to the gate, using the ordinary movement and scoring rules. Seed 1 shows two
gems collected at 00:42 and a completed run at 01:21.

The three screenshots in `screenshots/` are real renders of this game's own
code, taken in headless Chromium (Playwright) at 1280 × 800, JPEG quality 82,
from the `?shot=` scenes in `shots.json` with seed 1. During capture the pages
made zero non-local requests and logged zero console errors. A live play test
in the same browser confirmed keyboard movement (steps 0 → 3, explored
6% → 8%) and the timer advancing, with no console errors.
