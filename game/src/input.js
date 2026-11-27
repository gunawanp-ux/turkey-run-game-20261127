// Keyboard and mouse, read as one set of actions each frame.
// Space / Up / W / click: jump (or confirm on a menu screen).
// Down / S: duck and slide. P / Escape: pause. R: restart. M: mute.

export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_RESTART = 16;
export const ACTION_MUTE = 32;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Space', 'Enter', 'ArrowUp', 'KeyW']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const RESTART_KEYS = new Set(['KeyR']);
const MUTE_KEYS = new Set(['KeyM']);

export function createInput(canvas) {
  const held = new Set();
  let pressed = 0;
  let mouseDown = false;

  function keyName(event) {
    return event.code;
  }

  function onKeyDown(event) {
    const code = keyName(event);
    if (JUMP_KEYS.has(code) || DUCK_KEYS.has(code) || CONFIRM_KEYS.has(code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(code);
    if (JUMP_KEYS.has(code)) pressed |= ACTION_JUMP;
    if (CONFIRM_KEYS.has(code)) pressed |= ACTION_CONFIRM;
    if (PAUSE_KEYS.has(code)) pressed |= ACTION_PAUSE;
    if (RESTART_KEYS.has(code)) pressed |= ACTION_RESTART;
    if (MUTE_KEYS.has(code)) pressed |= ACTION_MUTE;
  }

  function onKeyUp(event) {
    held.delete(keyName(event));
  }

  function onPointerDown(event) {
    event.preventDefault();
    mouseDown = true;
    pressed |= ACTION_JUMP | ACTION_CONFIRM;
  }

  function onPointerUp() {
    mouseDown = false;
  }

  function onBlur() {
    held.clear();
    mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    /** Whether a duck key is held right now (mouse is jump, never duck). */
    isDucking() {
      return [...DUCK_KEYS].some((code) => held.has(code));
    },
    /** One-shot actions pressed since the last read; reading clears them. */
    takeActions() {
      const actions = pressed;
      pressed = 0;
      return actions;
    },
  };
}
