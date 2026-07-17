/**
 * Thin wrapper around the DOM overlay so game logic never touches the DOM
 * directly beyond this module.
 */
export class HUD {
  constructor() {
    this.scoreEl = document.getElementById('score-value');
  }

  setScore(value) {
    if (this.scoreEl) {
      this.scoreEl.textContent = String(value);
    }
  }
}
