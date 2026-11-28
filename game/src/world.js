// Turkey Run — the world ahead of the turkey: ovens to jump, carving knives to dodge,
// fences and hay bales on the farm, corn to grab, and the three stages of the escape.
import { CONFIG, stageFor } from './config.js';
import { range, pick } from './random.js';

const KINDS = {
  oven: { w: 86, h: 96, duckable: false },
  knife: { w: 62, h: 30, duckable: false },
  fence: { w: 54, h: 58, duckable: false },
  hay: { w: 70, h: 52, duckable: false },
  line: { w: 70, h: 120, duckable: true },
};

export class World {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = [];
    this.corns = [];
    this.fallingKnives = [];
    this.leaves = [];
    this.nextSpawnX = 1000;
    this.nextKnifeAt = 260;
    for (let i = 0; i < 26; i++) {
      this.leaves.push({ x: range(rng, 0, CONFIG.width), y: range(rng, 0, 300), s: range(rng, 0.6, 1.4), v: range(rng, 12, 30) });
    }
  }

  // What may appear depends on how far the turkey has run: the kitchen brings ovens
  // and falling knives, the farmyard brings fences and hay.
  kindsFor(distance) {
    const stage = stageFor(distance);
    if (stage.name === 'KITCHEN') return ['oven', 'oven', 'knife', 'line', 'knife'];
    if (stage.name === 'BARN') return ['fence', 'hay', 'knife', 'line', 'oven'];
    return ['fence', 'hay', 'knife', 'line'];
  }

  spawn(distance, speed) {
    const x = CONFIG.width + 60;
    const kind = pick(this.rng, this.kindsFor(distance));
    const def = KINDS[kind];
    const ob = { kind, x, w: def.w, h: def.h, duckable: def.duckable, passed: false, y: CONFIG.groundY - def.h };
    if (kind === 'line') ob.y = CONFIG.groundY - 132;
    this.obstacles.push(ob);
    // A row of corn tempts the turkey over (or under) the danger.
    if (this.rng() < 0.62) {
      const n = 3 + Math.floor(this.rng() * 3);
      for (let i = 0; i < n; i++) {
        const cy = kind === 'line'
          ? CONFIG.groundY - 34
          : CONFIG.groundY - def.h - 66 - (i % 2) * 8;
        this.corns.push({ x: x + 10 + i * 34, y: cy, taken: false, bob: this.rng() * 6.28 });
      }
    }
    // Sometimes a second obstacle chases the first, so the turkey cannot just jump once.
    if (this.rng() < 0.3) {
      const kind2 = pick(this.rng, this.kindsFor(distance));
      const d2 = KINDS[kind2];
      this.obstacles.push({ kind: kind2, x: x + 240, w: d2.w, h: d2.h, duckable: d2.duckable, passed: false, y: kind2 === 'line' ? CONFIG.groundY - 132 : CONFIG.groundY - d2.h });
    }
    const base = range(this.rng, CONFIG.spawnMinGap, CONFIG.spawnMaxGap);
    // Spawn again once the last obstacle has travelled this far left.
    this.nextSpawnX = CONFIG.width + 60 - base - speed * 0.35;
  }

  update(dt, distance, speed) {
    for (const ob of this.obstacles) ob.x -= speed * dt;
    for (const c of this.corns) c.x -= speed * dt;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.corns = this.corns.filter((c) => c.x > -40 && !c.taken);

    if (this.obstacles.length === 0 || this.obstacles[this.obstacles.length - 1].x < this.nextSpawnX) {
      this.spawn(distance, speed);
    }

    // Falling carving knives: a shadow warns where one will land, then it drops.
    if (distance > this.nextKnifeAt) {
      this.fallingKnives.push({ x: range(this.rng, 420, 900), y: -70, vy: 0, state: 'warn', t: 0.7 });
      this.nextKnifeAt = distance + range(this.rng, 220, 420);
    }
    for (const k of this.fallingKnives) {
      if (k.state === 'warn') {
        k.t -= dt;
        if (k.t <= 0) { k.state = 'fall'; k.vy = 60; }
      } else if (k.state === 'fall') {
        k.vy += 2400 * dt;
        k.y += k.vy * dt;
        if (k.y >= CONFIG.groundY - 8) { k.y = CONFIG.groundY - 8; k.state = 'stuck'; k.t = 0.9; }
      } else {
        k.t -= dt;
      }
    }
    this.fallingKnives = this.fallingKnives.filter((k) => k.state !== 'stuck' || k.t > 0);

    for (const leaf of this.leaves) {
      leaf.x -= (speed * 0.12 + leaf.v) * dt;
      leaf.y += leaf.v * 0.6 * dt;
      if (leaf.x < -12) { leaf.x = CONFIG.width + 10; leaf.y = range(this.rng, 0, 260); }
      if (leaf.y > 330) leaf.y = 0;
    }
  }
}
