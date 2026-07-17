/**
 * Centralized input state: keyboard, mouse buttons, mouse drag deltas and the
 * scroll wheel. The controller polls this each frame and consumes the
 * accumulated pointer/wheel deltas.
 */
export class Input {
  constructor(target) {
    this.target = target ?? window;
    this.keys = new Set();

    this.leftDown = false;
    this.rightDown = false;

    // Accumulated since the last consume*() call.
    this._dx = 0;
    this._dy = 0;
    this._wheel = 0;

    this._onKeyDown = (e) => this._setKey(e, true);
    this._onKeyUp = (e) => this._setKey(e, false);
    this._onMouseDown = (e) => this._setButton(e, true);
    this._onMouseUp = (e) => this._setButton(e, false);
    this._onMouseMove = (e) => this._onMove(e);
    this._onWheel = (e) => this._onScroll(e);
    this._onContextMenu = (e) => e.preventDefault();
    this._onBlur = () => this._reset();
  }

  connect() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.target.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mouseup', this._onMouseUp);
    window.addEventListener('mousemove', this._onMouseMove);
    this.target.addEventListener('wheel', this._onWheel, { passive: false });
    this.target.addEventListener('contextmenu', this._onContextMenu);
    window.addEventListener('blur', this._onBlur);
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.target.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mouseup', this._onMouseUp);
    window.removeEventListener('mousemove', this._onMouseMove);
    this.target.removeEventListener('wheel', this._onWheel);
    this.target.removeEventListener('contextmenu', this._onContextMenu);
    window.removeEventListener('blur', this._onBlur);
  }

  _setKey(event, isDown) {
    if (MOVEMENT_CODES.has(event.code)) event.preventDefault();
    if (isDown) this.keys.add(event.code);
    else this.keys.delete(event.code);
  }

  _setButton(event, isDown) {
    if (event.button === 0) this.leftDown = isDown;
    if (event.button === 2) this.rightDown = isDown;
    // Prevent text selection / default drag while steering.
    if (isDown && (event.button === 0 || event.button === 2)) event.preventDefault();
  }

  _onMove(event) {
    if (this.leftDown || this.rightDown) {
      this._dx += event.movementX || 0;
      this._dy += event.movementY || 0;
    }
  }

  _onScroll(event) {
    event.preventDefault();
    this._wheel += event.deltaY;
  }

  _reset() {
    this.keys.clear();
    this.leftDown = false;
    this.rightDown = false;
    this._dx = this._dy = this._wheel = 0;
  }

  isDown(code) {
    return this.keys.has(code);
  }

  /** Both mouse buttons held is the WoW "auto-run forward" gesture. */
  get bothButtons() {
    return this.leftDown && this.rightDown;
  }

  /** Returns and clears accumulated pointer drag since the last call. */
  consumePointerDelta() {
    const d = { dx: this._dx, dy: this._dy };
    this._dx = 0;
    this._dy = 0;
    return d;
  }

  /** Returns and clears accumulated wheel delta since the last call. */
  consumeWheel() {
    const w = this._wheel;
    this._wheel = 0;
    return w;
  }
}

const MOVEMENT_CODES = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'KeyE',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);
