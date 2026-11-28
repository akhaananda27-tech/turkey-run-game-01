// Turkey Run — keyboard and mouse input. Jump, duck, pause, mute and menu actions all
// come through here, so the game logic never reads the DOM directly.
export class Input {
  constructor(canvas, hooks) {
    this.hooks = hooks;
    this.duckHeld = false;
    this.jumpQueued = false;
    this._onKeyDown = (e) => this.keyDown(e);
    this._onKeyUp = (e) => this.keyUp(e);
    this._onPointer = (e) => this.pointer(e);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    canvas.addEventListener('pointerdown', this._onPointer);
    // A long press on touch should jump, not open a context menu.
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  keyDown(e) {
    if (e.repeat) return;
    const c = e.code;
    if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') {
      e.preventDefault();
      this.jumpQueued = true;
      this.hooks.onJumpPress();
    } else if (c === 'ArrowDown' || c === 'KeyS') {
      e.preventDefault();
      this.duckHeld = true;
    } else if (c === 'Enter') {
      this.hooks.onConfirm();
    } else if (c === 'KeyP') {
      this.hooks.onPause();
    } else if (c === 'KeyM') {
      this.hooks.onMute();
    }
  }

  keyUp(e) {
    const c = e.code;
    if (c === 'ArrowDown' || c === 'KeyS') this.duckHeld = false;
  }

  pointer(e) {
    e.preventDefault();
    this.hooks.onPointer();
  }

  consumeJump() {
    const q = this.jumpQueued;
    this.jumpQueued = false;
    return q;
  }
}
