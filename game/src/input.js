import { cellAtPoint } from './board.js';
import { HEIGHT, WIDTH } from './graphics.js';

const DIRECTION = { right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1] };
const MOVEMENT_KEYS = {
  arrowright: 'right', d: 'right', arrowdown: 'down', s: 'down',
  arrowleft: 'left', a: 'left', arrowup: 'up', w: 'up',
};

export function createInput(stage, canvas, actions) {
  const primary = stage.querySelector('#primary');
  const retry = stage.querySelector('#retry');
  const pause = stage.querySelector('#pause');
  const hint = stage.querySelector('#hint');
  const sound = stage.querySelector('#sound');
  const directionButtons = [...stage.querySelectorAll('[data-direction]')];

  function setScreen(screen) {
    stage.dataset.screen = screen;
    primary.hidden = screen === 'play';
    retry.hidden = screen !== 'complete' && screen !== 'paused';
    const caption = { title: 'Begin expedition', paused: 'Resume expedition', complete: 'Next level' }[screen];
    if (caption) primary.firstChild.textContent = `${caption} `;
    for (const button of [pause, hint, ...directionButtons]) button.disabled = screen !== 'play';
  }

  function syncSound(muted) {
    sound.setAttribute('aria-pressed', String(!muted));
    stage.querySelector('#sound-label').textContent = muted ? 'Sound off' : 'Sound on';
  }

  function bind() {
    primary.addEventListener('click', actions.confirm);
    retry.addEventListener('click', actions.retry);
    pause.addEventListener('click', actions.pause);
    hint.addEventListener('click', actions.hint);
    sound.addEventListener('click', () => syncSound(actions.sound()));
    for (const button of directionButtons) {
      button.addEventListener('click', () => actions.move(...DIRECTION[button.dataset.direction]));
    }

    canvas.addEventListener('click', (event) => {
      const bounds = canvas.getBoundingClientRect();
      const x = (event.clientX - bounds.left) * WIDTH / bounds.width;
      const y = (event.clientY - bounds.top) * HEIGHT / bounds.height;
      actions.travel(cellAtPoint(x, y, actions.mazeSize()));
      canvas.focus();
    });

    document.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toLowerCase();
      const direction = MOVEMENT_KEYS[key];
      if (direction || ['p', 'escape', 'h'].includes(key)) {
        event.preventDefault();
        if (event.repeat) return;
        if (direction) actions.move(...DIRECTION[direction]);
        else if (key === 'h') actions.hint();
        else actions.pause();
      } else if (key === 'enter' && !event.repeat && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        actions.confirm();
      }
    });
  }

  return { bind, setScreen, focusPrimary: () => primary.focus() };
}
