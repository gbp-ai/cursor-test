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

    this._anchorX = 0;
    this._anchorY = 0;
    this._anchorCursor = null;

    this._onKeyDown = (e) => this._setKey(e, true);
    this._onKeyUp = (e) => this._setKey(e, false);
    this._onMouseDown = (e) => this._setButton(e, true);
    this._onMouseUp = (e) => this._setButton(e, false);
    this._onMouseMove = (e) => this._onMove(e);
    this._onWheel = (e) => this._onScroll(e);
    this._onContextMenu = (e) => e.preventDefault();
    this._onBlur = () => this._reset();
    this._onPointerLockChange = () => this._syncPointerLock();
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
    document.addEventListener('pointerlockchange', this._onPointerLockChange);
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
    document.removeEventListener('pointerlockchange', this._onPointerLockChange);
    this._exitBothButtonsMode();
    this._anchorCursor?.remove();
    this._anchorCursor = null;
  }

  _setKey(event, isDown) {
    if (MOVEMENT_CODES.has(event.code)) event.preventDefault();
    if (isDown) this.keys.add(event.code);
    else this.keys.delete(event.code);
  }

  _setButton(event, isDown) {
    const wasBoth = this.bothButtons;

    if (event.button === 0) this.leftDown = isDown;
    if (event.button === 2) this.rightDown = isDown;
    // Prevent text selection / default drag while steering.
    if (isDown && (event.button === 0 || event.button === 2)) event.preventDefault();

    if (!wasBoth && this.bothButtons) {
      this._enterBothButtonsMode(event.clientX, event.clientY);
    } else if (wasBoth && !this.bothButtons) {
      this._exitBothButtonsMode();
    }
  }

  _onMove(event) {
    if (this.leftDown || this.rightDown) {
      this._dx += event.movementX || 0;
      this._dy += event.movementY || 0;
    }

    // Pointer lock can drop (e.g. Escape) while both buttons stay held.
    if (this.bothButtons && document.pointerLockElement !== this.target) {
      this._requestPointerLock();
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
    this._exitBothButtonsMode();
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

  _enterBothButtonsMode(clientX, clientY) {
    this._anchorX = clientX;
    this._anchorY = clientY;
    this._showAnchorCursor();
    this._requestPointerLock();
  }

  _exitBothButtonsMode() {
    this._hideAnchorCursor();
    if (document.pointerLockElement === this.target) {
      document.exitPointerLock();
    }
  }

  _requestPointerLock() {
    if (document.pointerLockElement === this.target) return;
    const request = this.target.requestPointerLock?.({ unadjustedMovement: true });
    request?.catch?.(() => {});
  }

  _syncPointerLock() {
    if (!this.bothButtons) {
      this._hideAnchorCursor();
      return;
    }

    if (document.pointerLockElement === this.target) {
      this._showAnchorCursor();
      return;
    }

    this._requestPointerLock();
  }

  _showAnchorCursor() {
    if (!this._anchorCursor) {
      const el = document.createElement('div');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">' +
        '<path d="M2 1v15l4.5-4 3 6.5 1.8-.9-2.8-5.8h5.2z" fill="#fff" stroke="#111" stroke-width="1"/>' +
        '</svg>';
      Object.assign(el.style, {
        position: 'fixed',
        width: '20px',
        height: '20px',
        pointerEvents: 'none',
        zIndex: '10000',
      });
      document.body.appendChild(el);
      this._anchorCursor = el;
    }

    this._anchorCursor.style.left = `${this._anchorX}px`;
    this._anchorCursor.style.top = `${this._anchorY}px`;
    this._anchorCursor.hidden = false;
    this.target.style.cursor = 'none';
    document.body.style.cursor = 'none';
  }

  _hideAnchorCursor() {
    if (this._anchorCursor) this._anchorCursor.hidden = true;
    this.target.style.cursor = '';
    document.body.style.cursor = '';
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
