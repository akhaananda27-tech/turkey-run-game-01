// Turkey Run — every pixel the game shows, drawn with canvas shapes: the farm and
// kitchen backdrops, the turkey, the farmer, the oven and the carving knife, the HUD
// and the title and end screens. All art is original, drawn in code.
import { CONFIG, stageFor } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  drawSky(stage, time) {
    const { ctx } = this;
    const g = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
    g.addColorStop(0, stage.skyTop);
    g.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.groundY);
    if (stage.name === 'KITCHEN') {
      // Indoors: a warm pendant lamp instead of the sun and clouds.
      ctx.strokeStyle = '#3d2b1a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(830, 0);
      ctx.lineTo(830, 56);
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ellipse(ctx, 830, 78, 42, 26);
      ctx.fillStyle = 'rgba(255, 243, 176, 0.30)';
      ellipse(ctx, 830, 78, 66, 44);
      return;
    }
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 830, 78, 42, 42);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ellipse(ctx, 830, 78, 62, 62);
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((i * 340 + time * 12) % 1100) - 80;
      ellipse(ctx, cx, 70 + i * 34, 52, 18);
      ellipse(ctx, cx + 34, 76 + i * 34, 40, 15);
    }
  }

  drawBackdrop(stage, distance) {
    const { ctx } = this;
    const off = (distance * 14) % 960;
    // Rolling hills.
    ctx.fillStyle = stage.name === 'KITCHEN' ? '#6b3d26' : '#8fae5a';
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    for (let x = 0; x <= CONFIG.width; x += 20) {
      ctx.lineTo(x, CONFIG.groundY - 46 - Math.sin((x + off) * 0.006) * 26);
    }
    ctx.lineTo(CONFIG.width, CONFIG.groundY);
    ctx.closePath();
    ctx.fill();

    if (stage.name === 'KITCHEN') {
      // Kitchen wall: checkered tiles, a window, hanging pans.
      ctx.fillStyle = '#e8d9b0';
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 16; x++) {
          if ((x + y) % 2 === 0) {
            ctx.fillStyle = '#e0cda2';
            ctx.fillRect(x * 60, 300 + y * 22, 60, 22);
          }
        }
      }
      ctx.fillStyle = '#7a4a30';
      ctx.fillRect(60, 120, 130, 130);
      ctx.fillStyle = '#bfe3f0';
      ctx.fillRect(70, 130, 110, 110);
      ctx.fillStyle = '#7a4a30';
      ctx.fillRect(120, 130, 8, 110);
      ctx.fillRect(70, 180, 110, 8);
      ctx.fillStyle = '#3d3d3d';
      ellipse(ctx, 700, 150, 34, 8);
      ctx.fillRect(696, 150, 8, 44);
      ellipse(ctx, 770, 160, 28, 7);
      ctx.fillRect(767, 160, 7, 36);
    } else {
      // Farmhouse and barn on the horizon.
      const bx = 700 - ((distance * 6) % 1200);
      ctx.fillStyle = '#a34d2d';
      ctx.fillRect(bx, 330, 150, 110);
      ctx.fillStyle = '#6e2f1a';
      ctx.beginPath();
      ctx.moveTo(bx - 14, 332);
      ctx.lineTo(bx + 75, 272);
      ctx.lineTo(bx + 164, 332);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f6e3c0';
      ctx.fillRect(bx + 60, 380, 30, 60);
      ctx.fillStyle = '#f6e3c0';
      ctx.fillRect(bx + 18, 352, 26, 26);
      ctx.fillRect(bx + 106, 352, 26, 26);
      // Autumn tree.
      const tx = 240 - ((distance * 9) % 1100);
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(tx, 330, 16, 110);
      ctx.fillStyle = '#e07b2a';
      ellipse(ctx, tx + 8, 316, 56, 44);
      ctx.fillStyle = '#d94f1e';
      ellipse(ctx, tx - 30, 336, 34, 26);
      ellipse(ctx, tx + 46, 336, 34, 26);
    }
  }

  drawGround(stage) {
    const { ctx } = this;
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CONFIG.groundY, CONFIG.width, CONFIG.height - CONFIG.groundY);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, CONFIG.groundY, CONFIG.width, 10);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 2;
    for (let x = 20; x < CONFIG.width; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, CONFIG.groundY + 12);
      ctx.lineTo(x + 6, CONFIG.groundY + 2);
      ctx.lineTo(x + 12, CONFIG.groundY + 12);
      ctx.stroke();
    }
  }

  drawLeaves(leaves) {
    const { ctx } = this;
    for (const leaf of leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(Math.sin(leaf.x * 0.05) * 0.6);
      ctx.fillStyle = leaf.s > 1 ? '#d94f1e' : '#e8a13a';
      ellipse(ctx, 0, 0, 6 * leaf.s, 3.5 * leaf.s);
      ctx.restore();
    }
  }

  drawCorn(c, time) {
    const { ctx } = this;
    const bob = Math.sin(time * 5 + c.bob) * 3;
    ctx.fillStyle = '#2f7d32';
    ctx.beginPath();
    ctx.moveTo(c.x - 9, c.y + bob - 12);
    ctx.lineTo(c.x - 2, c.y + bob - 26);
    ctx.lineTo(c.x + 2, c.y + bob - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffc93c';
    ellipse(ctx, c.x, c.y + bob, 9, 13);
    ctx.fillStyle = '#e8a13a';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(c.x + i * 5 - 1, c.y + bob - 10, 2, 20);
    }
  }

  drawOven(ob) {
    const { ctx } = this;
    ctx.fillStyle = '#3a3a3a';
    rr(ctx, ob.x - 4, ob.y - 6, ob.w + 8, ob.h + 6, 8);
    ctx.fill();
    ctx.fillStyle = '#5c5c5c';
    rr(ctx, ob.x, ob.y, ob.w, ob.h, 6);
    ctx.fill();
    // Fire glow in the oven window.
    ctx.fillStyle = '#ff7b1c';
    rr(ctx, ob.x + 12, ob.y + 18, ob.w - 24, 34, 5);
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(ob.x + 24, ob.y + 48);
    ctx.lineTo(ob.x + 34, ob.y + 26);
    ctx.lineTo(ob.x + 42, ob.y + 48);
    ctx.lineTo(ob.x + 52, ob.y + 26);
    ctx.lineTo(ob.x + 62, ob.y + 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.fillRect(ob.x + 12, ob.y + 60, ob.w - 24, 22);
    ctx.fillStyle = '#ddd';
    ctx.fillRect(ob.x + 12, ob.y + 66, ob.w - 24, 3);
  }

  drawKnife(ob) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.moveTo(-30, -6);
    ctx.lineTo(18, -6);
    ctx.lineTo(30, 0);
    ctx.lineTo(18, 6);
    ctx.lineTo(-30, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4e342e';
    rr(ctx, -44, -7, 18, 14, 4);
    ctx.fill();
    ctx.restore();
  }

  drawFallingKnife(k) {
    const { ctx } = this;
    if (k.state === 'warn') {
      ctx.fillStyle = 'rgba(217, 30, 30, 0.35)';
      ellipse(ctx, k.x, CONFIG.groundY + 6, 26, 6);
      ctx.fillStyle = '#d91e1e';
      ctx.font = 'bold 26px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', k.x, CONFIG.groundY - 120 + Math.sin(Date.now() / 90) * 4);
      return;
    }
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(8, -34);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4e342e';
    rr(ctx, -8, -52, 16, 20, 4);
    ctx.fill();
    ctx.restore();
    if (k.state === 'stuck') {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ellipse(ctx, k.x, CONFIG.groundY + 4, 18, 4);
    }
  }

  drawFence(ob) {
    const { ctx } = this;
    ctx.fillStyle = '#8d5a2b';
    ctx.fillRect(ob.x, ob.y + 8, ob.w, 8);
    ctx.fillRect(ob.x, ob.y + 30, ob.w, 8);
    ctx.fillRect(ob.x + 4, ob.y, 8, ob.h);
    ctx.fillRect(ob.x + ob.w - 12, ob.y, 8, ob.h);
  }

  drawHay(ob) {
    const { ctx } = this;
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2);
    ctx.strokeStyle = '#a67c1a';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2 - 6, ob.h / 2 - 6 - Math.abs(i) * 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawLine(ob) {
    const { ctx } = this;
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ob.x - 8, ob.y + 8);
    ctx.lineTo(ob.x + ob.w + 8, ob.y + 8);
    ctx.stroke();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(ob.x - 4, ob.y, 6, CONFIG.groundY - ob.y);
    ctx.fillRect(ob.x + ob.w - 2, ob.y, 6, CONFIG.groundY - ob.y);
    // A sheet and a sock hang on the line — duck under them.
    ctx.fillStyle = '#f5f0dc';
    ctx.fillRect(ob.x + 12, ob.y + 8, 22, 40);
    ctx.fillStyle = '#e07b2a';
    ctx.fillRect(ob.x + 40, ob.y + 8, 14, 26);
  }

  drawObstacle(ob) {
    if (ob.kind === 'oven') this.drawOven(ob);
    else if (ob.kind === 'knife') this.drawKnife(ob);
    else if (ob.kind === 'fence') this.drawFence(ob);
    else if (ob.kind === 'hay') this.drawHay(ob);
    else if (ob.kind === 'line') this.drawLine(ob);
  }

  drawTurkey(turkey, blink) {
    const { ctx } = this;
    if (blink) return;
    const legSwing = Math.sin(turkey.runPhase) * 10;
    const air = !turkey.onGround;
    // Ground shadow: it shrinks and fades as the turkey jumps higher.
    const airHeight = Math.max(0, CONFIG.groundY - turkey.y);
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.08, 0.28 - airHeight / 900)})`;
    ellipse(ctx, turkey.x, CONFIG.groundY + 6, 30 - Math.min(12, airHeight / 12), 6);
    ctx.save();
    ctx.translate(turkey.x, turkey.y);
    if (turkey.ducking) ctx.scale(1.15, 0.62);
    // Tail feathers.
    ctx.fillStyle = '#a3541f';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.38);
      ellipse(ctx, -26, -46, 8, 26);
      ctx.restore();
    }
    ctx.fillStyle = '#d97b2f';
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.38);
      ellipse(ctx, -24, -44, 6, 22);
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-6 + (air ? 4 : legSwing), 0);
    ctx.moveTo(6, -12);
    ctx.lineTo(6 + (air ? -2 : -legSwing), 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#8d5a2b';
    ellipse(ctx, 0, -34, 30, 26);
    ctx.fillStyle = '#a9743f';
    ellipse(ctx, 4, -30, 20, 18);
    // Wing.
    ctx.fillStyle = '#6e4520';
    ctx.save();
    ctx.translate(-2, -34);
    ctx.rotate(air ? -0.5 : Math.sin(turkey.runPhase) * 0.15);
    ellipse(ctx, -6, 0, 16, 10);
    ctx.restore();
    // Head.
    ctx.fillStyle = '#8d5a2b';
    ellipse(ctx, 26, -56, 13, 12);
    // Beak.
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(36, -58);
    ctx.lineTo(48, -54);
    ctx.lineTo(36, -50);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d91e1e';
    ellipse(ctx, 34, -46, 4, 7);
    // Eye.
    ctx.fillStyle = '#fff';
    ellipse(ctx, 28, -60, 4, 4);
    ctx.fillStyle = '#222';
    ellipse(ctx, 29, -60, 2, 2);
    ctx.restore();
  }

  drawFarmer(farmer, distance) {
    const { ctx } = this;
    const x = farmer.x;
    const legSwing = Math.sin(farmer.runPhase) * 11;
    ctx.save();
    ctx.translate(x, CONFIG.groundY);
    // Legs in overalls.
    ctx.strokeStyle = '#3e5a80';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(-4 + legSwing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Body: plaid shirt and overalls.
    ctx.fillStyle = '#c0392b';
    rr(ctx, -16, -72, 34, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#3e5a80';
    rr(ctx, -14, -52, 30, 22, 4);
    ctx.fill();
    // Reaching arm.
    const reach = farmer.grabbing > 0 ? 14 : Math.sin(farmer.runPhase) * 3;
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(12, -64);
    ctx.lineTo(30 + reach, -58);
    ctx.stroke();
    ctx.fillStyle = '#f1c27d';
    ellipse(ctx, 32 + reach, -58, 6, 6);
    // Head and straw hat.
    ctx.fillStyle = '#f1c27d';
    ellipse(ctx, 2, -82, 12, 12);
    ctx.fillStyle = '#e8c832';
    ellipse(ctx, 2, -90, 22, 6);
    ctx.fillStyle = '#d9b51f';
    rr(ctx, -8, -104, 20, 12, 4);
    ctx.fill();
    // Angry eye.
    ctx.fillStyle = '#222';
    ellipse(ctx, 8, -84, 2, 2);
    ctx.restore();
    // "FARMER!" warning tag when he is close.
    if (farmer.gap < 90) {
      ctx.fillStyle = '#d91e1e';
      ctx.font = 'bold 20px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE FARMER IS CLOSE!', CONFIG.width / 2, 116);
    }
  }

  drawHud(game) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
    rr(ctx, 12, 12, 400, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${game.score}`, 26, 38);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px Trebuchet MS, sans-serif';
    ctx.fillText(`${Math.floor(game.distance)} m  ·  ${game.stage.name}`, 26, 60);
    // Lives as hearts.
    for (let i = 0; i < CONFIG.startLives; i++) {
      const hx = 440 + i * 30;
      const hy = 34;
      ctx.fillStyle = i < game.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 8);
      ctx.bezierCurveTo(hx - 12, hy - 4, hx - 5, hy - 12, hx, hy - 4);
      ctx.bezierCurveTo(hx + 5, hy - 12, hx + 12, hy - 4, hx, hy + 8);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`BEST ${game.best}`, CONFIG.width - 16, 34);
    // Farmer proximity bar.
    const frac = 1 - Math.max(0, Math.min(1, (game.farmer.gap - CONFIG.catchGap) / (CONFIG.maxGap - CONFIG.catchGap)));
    ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
    rr(ctx, 12, CONFIG.height - 34, 260, 22, 8);
    ctx.fill();
    ctx.fillStyle = frac > 0.66 ? '#e63946' : frac > 0.33 ? '#f4a261' : '#7fae4c';
    rr(ctx, 16, CONFIG.height - 30, 252 * frac, 14, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER', 20, CONFIG.height - 40);
  }

  drawCenteredTitle(lines, y) {
    const { ctx } = this;
    ctx.textAlign = 'center';
    lines.forEach(([text, size, color, dy]) => {
      ctx.font = `bold ${size}px Trebuchet MS, sans-serif`;
      ctx.fillStyle = color;
      ctx.fillText(text, CONFIG.width / 2, y + dy);
    });
  }

  drawTitle(game) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(43, 26, 18, 0.45)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    this.drawCenteredTitle([
      ['TURKEY RUN', 72, '#ffd23c', 0],
      ['Escape Thanksgiving dinner!', 26, '#fff', 46],
    ], 150);
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText('The farmer is after you. Jump the ovens, dodge the carving knives,', CONFIG.width / 2, 250);
    ctx.fillText('grab the corn, and run 1000 m to freedom.', CONFIG.width / 2, 278);
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.fillText('SPACE or CLICK to start', CONFIG.width / 2, 330);
    ctx.fillStyle = '#fff';
    ctx.font = '17px Trebuchet MS, sans-serif';
    ctx.fillText('Jump: SPACE / ↑ / click   ·   Duck: ↓   ·   Pause: P   ·   Sound: M', CONFIG.width / 2, 368);
    ctx.fillText('Double-jump in the air. Three lives — the farmer catches slow turkeys.', CONFIG.width / 2, 394);
    if (game.best > 0) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 18px Trebuchet MS, sans-serif';
      ctx.fillText(`Best score: ${game.best}`, CONFIG.width / 2, 428);
    }
  }

  drawPaused() {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    this.drawCenteredTitle([
      ['PAUSED', 56, '#ffd23c', 0],
      ['Press P or click to keep running', 22, '#fff', 44],
    ], 220);
  }

  drawEnd(game) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
    if (game.escaped) {
      this.drawCenteredTitle([
        ['ESCAPED!', 64, '#7dd069', 0],
        ['You outran Thanksgiving dinner.', 26, '#fff', 46],
      ], 160);
    } else {
      this.drawCenteredTitle([
        ['CAUGHT!', 64, '#e63946', 0],
        ['The farmer got his Thanksgiving turkey.', 26, '#fff', 46],
      ], 160);
    }
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#ffd23c';
    ctx.textAlign = 'center';
    ctx.fillText(`Score ${game.score}  ·  Distance ${Math.floor(game.distance)} m  ·  Corn ${game.corn}`, CONFIG.width / 2, 250);
    ctx.fillStyle = '#fff';
    ctx.font = '20px Trebuchet MS, sans-serif';
    ctx.fillText(game.escaped
      ? 'The farm is behind you. The kitchen is empty. Happy Thanksgiving — yours, not theirs.'
      : 'The oven was already hot. Run again — the farm is still there.', CONFIG.width / 2, 290);
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.fillText('Press SPACE or CLICK to run again', CONFIG.width / 2, 350);
  }

  draw(game, time) {
    const { ctx } = this;
    const stage = stageFor(game.distance);
    this.drawSky(stage, time);
    this.drawBackdrop(stage, game.distance);
    this.drawGround(stage);
    this.drawLeaves(game.world.leaves);
    for (const c of game.world.corns) this.drawCorn(c, time);
    for (const ob of game.world.obstacles) this.drawObstacle(ob);
    for (const k of game.world.fallingKnives) this.drawFallingKnife(k);
    const blink = game.state === 'playing' && game.now < game.turkey.invulnerableUntil && Math.floor(time * 12) % 2 === 0;
    this.drawTurkey(game.turkey, blink);
    // The farmer chases during the run; once the turkey has escaped he is gone.
    const farmerGone = game.state === 'end' && game.escaped;
    if (!farmerGone && (game.state === 'playing' || game.state === 'paused' || game.state === 'end')) {
      this.drawFarmer(game.farmer, game.distance);
    }
    if (game.state === 'playing' || game.state === 'paused') this.drawHud(game);
    if (game.state === 'title') this.drawTitle(game);
    else if (game.state === 'paused') this.drawPaused();
    else if (game.state === 'end') this.drawEnd(game);
  }
}
