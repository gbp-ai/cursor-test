/**
 * Tracks keyboard state and exposes a normalized movement intent.
 * Keeps the rest of the game decoupled from raw DOM events.
 */
export class Input {
  constructor(target = window) {
    this.target = target;
    this.keys = new Set();
    this._onKeyDown = (e) => this._set(e, true);
    this._onKeyUp = (e) => this._set(e, false);
  }

  connect() {
    this.target.addEventListener('keydown', this._onKeyDown);
    this.target.addEventListener('keyup', this._onKeyUp);
  }

  dispose() {
    this.target.removeEventListener('keydown', this._onKeyDown);
    this.target.removeEventListener('keyup', this._onKeyUp);
  }

  _set(event, isDown) {
    const code = event.code;
    if (MOVEMENT_CODES.has(code)) {
      event.preventDefault();
    }
    if (isDown) {
      this.keys.add(code);
    } else {
      this.keys.delete(code);
    }
  }

  isDown(code) {
    return this.keys.has(code);
  }

  /** Returns a movement vector in the XZ plane, each axis in [-1, 1]. */
  getMoveAxis() {
    let x = 0;
    let z = 0;
    if (this.isDown('KeyW') || this.isDown('ArrowUp')) z -= 1;
    if (this.isDown('KeyS') || this.isDown('ArrowDown')) z += 1;
    if (this.isDown('KeyA') || this.isDown('ArrowLeft')) x -= 1;
    if (this.isDown('KeyD') || this.isDown('ArrowRight')) x += 1;
    return { x, z };
  }

  get jumpPressed() {
    return this.isDown('Space');
  }
}

const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);
