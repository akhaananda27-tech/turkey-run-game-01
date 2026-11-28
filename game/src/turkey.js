// Turkey Run — the turkey and the farmer who chases it. The turkey runs, jumps twice
// and ducks; the farmer closes in whenever the turkey stumbles, and catches it when
// the gap closes.
import { CONFIG } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CONFIG.turkeyX;
    this.y = CONFIG.groundY;
    this.vy = 0;
    this.jumps = 0;
    this.ducking = false;
    this.invulnerableUntil = 0;
    this.runPhase = 0;
    this.width = 56;
    this.height = 62;
  }

  get heightNow() { return this.ducking ? 38 : this.height; }
  get onGround() { return this.y >= CONFIG.groundY; }

  jump(now) {
    if (this.onGround) {
      this.vy = CONFIG.jumpVelocity;
      this.jumps = 1;
      this.ducking = false;
      return 'jump';
    }
    if (this.jumps === 1) {
      this.vy = CONFIG.doubleJumpVelocity;
      this.jumps = 2;
      return 'double';
    }
    return null;
  }

  update(dt, duckHeld) {
    this.vy += CONFIG.gravity * dt;
    this.y += this.vy * dt;
    if (this.y >= CONFIG.groundY) {
      this.y = CONFIG.groundY;
      this.vy = 0;
      this.jumps = 0;
    }
    this.ducking = duckHeld && this.onGround;
    this.runPhase += dt * 14;
  }

  box() {
    return { x: this.x - 22, y: this.y - this.heightNow, w: 46, h: this.heightNow };
  }
}

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = CONFIG.startGap;
    this.runPhase = 0;
    this.grabbing = 0;
  }

  // The farmer gains ground while the turkey is slow or hurt, and loses it while the
  // turkey runs clean and grabs corn. The pressure is gentle on purpose: the farmer
  // should feel threatening, not inevitable — corn and clean dodges buy real space.
  update(dt, speed, turkeyHurt) {
    const pressure = 11 + speed * 0.006;
    this.gap -= pressure * dt;
    if (turkeyHurt) this.gap -= 60;
    this.runPhase += dt * 13;
    if (this.grabbing > 0) this.grabbing -= dt;
  }

  get x() { return CONFIG.turkeyX - this.gap - 46; }
  get caught() { return this.gap <= CONFIG.catchGap; }
}
