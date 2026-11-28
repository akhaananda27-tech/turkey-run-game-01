// Turkey Run — the game itself: states (title, playing, paused, end), the run loop,
// collisions, scoring and the deterministic screenshot modes (?shot=start|play|
// kitchen|end&seed=N) that render one fixed frame for the entry's screenshots.
import { CONFIG, stageFor } from './config.js';
import { mulberry32 } from './random.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { World } from './world.js';
import { Turkey, Farmer } from './turkey.js';
import { Renderer } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export class Game {
  constructor() {
    this.renderer = new Renderer(ctx);
    this.sfx = new SoundFX();
    this.state = 'title';
    this.best = Number(localStorage.getItem('turkey-run-best') || 0);
    this.resetRun(1);
    this.input = new Input(canvas, {
      onJumpPress: () => this.pressJump(),
      onConfirm: () => this.pressConfirm(),
      onPause: () => this.togglePause(),
      onMute: () => { this.muted = this.sfx.toggleMute(); },
      onPointer: () => this.pressPointer(),
    });
    this.muted = false;
    this.last = performance.now();
  }

  get stage() { return stageFor(this.distance); }

  resetRun(seed) {
    this.rng = mulberry32(seed);
    this.world = new World(this.rng);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.distance = 0;
    this.score = 0;
    this.bonus = 0;
    this.corn = 0;
    this.lives = CONFIG.startLives;
    this.speed = CONFIG.baseSpeed;
    this.escaped = false;
    this.now = 0;
  }

  start(seed) {
    this.resetRun(seed || (Date.now() % 2147483647));
    this.state = 'playing';
    this.sfx.unlock();
    this.sfx.click();
  }

  pressJump() {
    if (this.state === 'playing') {
      const kind = this.turkey.jump(this.now);
      if (kind === 'jump') this.sfx.jump();
      else if (kind === 'double') this.sfx.doubleJump();
    } else if (this.state === 'title' || this.state === 'end') {
      this.start();
    } else if (this.state === 'paused') {
      this.state = 'playing';
    }
  }

  pressConfirm() {
    if (this.state === 'title' || this.state === 'end') this.start();
    else if (this.state === 'paused') this.state = 'playing';
  }

  pressPointer() {
    this.sfx.unlock();
    if (this.state === 'playing') {
      const kind = this.turkey.jump(this.now);
      if (kind === 'jump') this.sfx.jump();
      else if (kind === 'double') this.sfx.doubleJump();
    } else if (this.state === 'title' || this.state === 'end') {
      this.start();
    } else if (this.state === 'paused') {
      this.state = 'playing';
    }
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  static boxesHit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  hitObstacle(ob) {
    this.lives -= 1;
    this.turkey.invulnerableUntil = this.now + CONFIG.invulnerableTime;
    this.farmer.grabbing = 0.5;
    this.sfx.hit();
    if (this.lives <= 0) this.endRun(false);
  }

  endRun(escaped) {
    this.escaped = escaped;
    this.state = 'end';
    if (escaped) this.sfx.escaped();
    else this.sfx.caught();
    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem('turkey-run-best', String(this.best));
    }
  }

  step(dt) {
    if (this.state !== 'playing') return;
    this.now += dt;
    this.speed = Math.min(CONFIG.maxSpeed, CONFIG.baseSpeed + this.distance * CONFIG.speedPerMetre);
    this.distance += (this.speed * dt) / 14;
    // Score is distance plus corn plus bonuses earned along the way; bonuses live
    // in their own counter so the per-frame recompute never wipes them.
    this.score = Math.floor(this.distance) + this.corn * CONFIG.cornScore + this.bonus;

    if (this.input.consumeJump()) {
      const kind = this.turkey.jump(this.now);
      if (kind === 'jump') this.sfx.jump();
      else if (kind === 'double') this.sfx.doubleJump();
    }
    this.turkey.update(dt, this.input.duckHeld);
    this.world.update(dt, this.distance, this.speed);

    const tbox = this.turkey.box();
    const invulnerable = this.now < this.turkey.invulnerableUntil;
    for (const ob of this.world.obstacles) {
      const obox = { x: ob.x, y: ob.y, w: ob.w, h: ob.h };
      if (ob.duckable) {
        // Clotheslines only hurt a turkey that stands up into them.
        const headBox = { x: tbox.x, y: tbox.y, w: tbox.w, h: 26 };
        if (!this.turkey.ducking && Game.boxesHit(headBox, obox) && !invulnerable) this.hitObstacle(ob);
      } else if (Game.boxesHit(tbox, obox) && !invulnerable) {
        this.hitObstacle(ob);
      }
      if (!ob.passed && ob.x + ob.w < this.turkey.x) {
        ob.passed = true;
        if (!invulnerable) {
          this.bonus += CONFIG.nearMissScore;
          this.farmer.gap = Math.min(CONFIG.maxGap, this.farmer.gap + 6);
          this.sfx.nearMiss();
        }
      }
    }
    for (const k of this.world.fallingKnives) {
      if (k.state === 'fall' || k.state === 'stuck') {
        const kbox = { x: k.x - 10, y: k.y - 20, w: 20, h: 58 };
        if (Game.boxesHit(tbox, kbox) && !invulnerable) this.hitObstacle(k);
      }
    }
    for (const c of this.world.corns) {
      if (!c.taken && Game.boxesHit(tbox, { x: c.x - 12, y: c.y - 14, w: 24, h: 28 })) {
        c.taken = true;
        this.corn += 1;
        this.farmer.gap = Math.min(CONFIG.maxGap, this.farmer.gap + 12);
        this.sfx.corn();
      }
    }

    this.farmer.update(dt, this.speed, false);
    if (this.farmer.caught) {
      this.endRun(false);
      return;
    }
    if (this.distance >= CONFIG.escapeDistance) {
      this.bonus += 100;
      this.score = Math.floor(this.distance) + this.corn * CONFIG.cornScore + this.bonus;
      this.endRun(true);
    }
  }

  frame(time) {
    const dt = Math.min(0.05, (time - this.last) / 1000 || 0.016);
    this.last = time;
    // Schedule the next frame first: a draw error must never freeze the game.
    if (this.state !== 'end' || this._shot) requestAnimationFrame((t) => this.frame(t));
    this.step(dt);
    this.renderer.draw(this, time / 1000);
  }

  // Deterministic screenshot modes: run the world a fixed number of steps from a
  // fixed seed, then draw exactly one frame. ?shot=start shows the title,
  // ?shot=play a mid-run in the farmyard, ?shot=kitchen a run in the kitchen stage,
  // ?shot=end the escaped end screen.
  shotMode() {
    const q = new URLSearchParams(location.search);
    const shot = q.get('shot');
    if (!shot) return false;
    const seed = Number(q.get('seed') || 1);
    this._shot = shot;
    if (shot === 'start') {
      this.state = 'title';
      this.renderer.draw(this, 1.2);
    } else if (shot === 'play' || shot === 'kitchen') {
      this.resetRun(seed);
      this.state = 'playing';
      this.distance = shot === 'kitchen' ? 760 : 120;
      // Pre-seed obstacles so the frame shows danger ahead.
      this.world.spawn(this.distance, this.speed);
      this.world.obstacles[0].x = 640;
      this.world.spawn(this.distance, this.speed);
      this.world.obstacles[1].x = 880;
      this.corn = 6;
      this.score = Math.floor(this.distance) + this.corn * CONFIG.cornScore;
      // The farmer stands close enough to be seen chasing in the shot.
      this.farmer.gap = 110;
      this.turkey.y = CONFIG.groundY - 60;
      this.turkey.vy = 120;
      this.renderer.draw(this, 2.4);
    } else if (shot === 'end') {
      this.resetRun(seed);
      this.state = 'end';
      this.escaped = true;
      this.distance = 1000;
      this.score = 1140;
      this.corn = 14;
      this.renderer.draw(this, 1.2);
    }
    return true;
  }
}

const game = new Game();
// Exposed for automated play-testing only; the game never reads it.
window.__turkeyRun = game;
if (!game.shotMode()) {
  requestAnimationFrame((t) => game.frame(t));
}
