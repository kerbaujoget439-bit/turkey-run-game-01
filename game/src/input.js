// Turkey Run — Thanksgiving Escape: keyboard and mouse input.
// One job: turn key presses and canvas clicks into one clean input state.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set(); // keys pressed since the last consume
    this.clicks = []; // {x, y} in canvas pixels, since the last consume
    this.onFirstGesture = null;

    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.key.toLowerCase());
      this.keys.add(event.key.toLowerCase());
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.clicks.push({ x, y });
      if (this.onFirstGesture) this.onFirstGesture();
    });
  }

  held(...keys) {
    return keys.some((key) => this.keys.has(key));
  }

  wasPressed(...keys) {
    return keys.some((key) => this.pressed.has(key));
  }

  jumpPressed() {
    return this.wasPressed(' ', 'arrowup', 'w');
  }

  duckHeld() {
    return this.held('arrowdown', 's');
  }

  moveDirection() {
    const left = this.held('arrowleft', 'a') ? -1 : 0;
    const right = this.held('arrowright', 'd') ? 1 : 0;
    return left + right;
  }

  takeClicks() {
    const taken = this.clicks;
    this.clicks = [];
    return taken;
  }

  endFrame() {
    this.pressed.clear();
  }
}
