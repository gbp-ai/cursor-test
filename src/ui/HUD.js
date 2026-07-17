/**
 * Thin wrapper around the DOM overlay. Shows the character's current position
 * so movement is easy to verify.
 */
export class HUD {
  constructor() {
    this.posEl = document.getElementById('pos-value');
    this._acc = 0;
  }

  update(position) {
    // Throttle DOM writes; per-frame text updates aren't needed.
    this._acc += 1;
    if (this._acc % 6 !== 0 || !this.posEl) return;
    this.posEl.textContent = `${position.x.toFixed(1)}, ${position.y.toFixed(1)}, ${position.z.toFixed(1)}`;
  }
}
