// Turkey Run — Thanksgiving Escape: the game itself.
// One job: title, play, caught and escaped screens, the HUD, the loop,
// the buttons, and the deterministic ?shot= staging for screenshots.

import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, ESCAPE_DISTANCE, START_LIVES, SHOT_STAGES } from './config.js';
import { World } from './world.js';
import { Input } from './input.js';
import { SoundEngine } from './audio.js';
import { drawTurkey, drawFarmer, drawOven, drawKnife, drawHaystack, drawCorn, drawPumpkin, drawScenery } from './art.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundEngine();
    this.world = new World(1);
    this.state = 'title'; // title | play | caught | escaped
    this.best = 0;
    this.shot = null;
    this.lastTime = 0;
    this.flash = 0;
    this.buttons = [];
    this.input.onFirstGesture = () => {
      this.sound.ensure();
    };

    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot && SHOT_STAGES.includes(shot)) {
      const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
      this.shot = shot;
      this.world = new World(seed);
      if (shot === 'play') {
        this.state = 'play';
        this.world.stagePlayShot();
      } else if (shot === 'end') {
        this.state = 'escaped';
        this.world.stageEndShot();
        this.best = Math.floor(this.world.score);
      } else {
        this.state = 'title';
      }
    }
  }

  start() {
    const loop = (time) => {
      const dt = Math.min(0.05, this.lastTime ? (time - this.lastTime) / 1000 : 0.016);
      this.lastTime = time;
      this.update(dt);
      this.render();
      this.input.endFrame();
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }

  startRun() {
    this.world = new World((Math.random() * 1e9) | 0);
    this.state = 'play';
    this.sound.ensure();
    this.sound.gobble();
    this.sound.startMusic();
  }

  restart() {
    this.startRun();
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt);
    if (this.state === 'play') {
      this.world.update(dt, this.input, this.sound);
      if (this.world.caught) {
        this.state = 'caught';
        this.best = Math.max(this.best, Math.floor(this.world.score));
        this.sound.stopMusic();
        this.sound.caughtSting();
        this.flash = 0.5;
      } else if (this.world.escaped) {
        this.state = 'escaped';
        this.best = Math.max(this.best, Math.floor(this.world.score));
        this.sound.stopMusic();
        this.sound.escapeFanfare();
      }
    } else {
      // Title and end screens idle gently: the turkey bobs, the farmer waits.
      this.world.time += dt;
      this.world.turkey.runPhase += dt * 2;
    }

    // Buttons: mouse clicks and the keyboard shortcuts that match them.
    const clicks = this.input.takeClicks();
    for (const button of this.buttons) {
      const hit = clicks.some((c) => c.x >= button.x && c.x <= button.x + button.w && c.y >= button.y && c.y <= button.y + button.h);
      if (hit) button.action();
    }
    if (this.input.wasPressed('enter', ' ')) {
      if (this.state === 'title') this.startRun();
      else if (this.state === 'caught' || this.state === 'escaped') this.restart();
    }
    if (this.input.wasPressed('m')) this.sound.toggleMute();
    if (this.input.wasPressed('r') && (this.state === 'caught' || this.state === 'escaped')) this.restart();
  }

  render() {
    const ctx = this.ctx;
    const world = this.world;
    const stage = world.stage();
    this.buttons = [];

    drawScenery(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, stage, world.scroll, world.time);

    if (this.state === 'title') {
      this.renderTitle(ctx);
      return;
    }

    // The world, in play or frozen behind an end screen.
    for (const pumpkin of world.pumpkins) drawPumpkin(ctx, pumpkin.x, GROUND_Y - 14, 1);
    for (const hay of world.haystacks) drawHaystack(ctx, hay.x, GROUND_Y, 1);
    for (const oven of world.ovens) drawOven(ctx, oven.x, GROUND_Y, 1);
    for (const corn of world.corns) {
      if (!corn.taken) drawCorn(ctx, corn.x, corn.y, 1, Math.sin(world.time * 4 + corn.x) * 4);
    }
    for (const knife of world.knives) drawKnife(ctx, knife.x, knife.y, knife.angle, 1);

    // The farmer, chasing from the left.
    drawFarmer(ctx, world.farmer.x, GROUND_Y - 46, 1.15, {
      runPhase: world.farmer.runPhase,
      searching: world.farmer.searching,
    });

    // The turkey, flashing while invincible after a hit.
    const turkey = world.turkey;
    const visible = turkey.invincible <= 0 || Math.floor(world.time * 12) % 2 === 0;
    if (visible) {
      drawTurkey(ctx, turkey.x, turkey.y - 30, 1.05, {
        runPhase: turkey.runPhase,
        ducking: turkey.ducking,
        hidden: turkey.hidden,
        blink: turkey.blink > 0,
      });
    }
    if (turkey.hidden) {
      ctx.fillStyle = 'rgba(20, 20, 20, 0.65)';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN IN THE HAY…', turkey.x, turkey.y - 130);
    }

    this.renderHud(ctx);

    if (this.state === 'caught') this.renderEnd(ctx, false);
    if (this.state === 'escaped') this.renderEnd(ctx, true);
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(200, 30, 20, ${this.flash * 0.5})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }

  renderHud(ctx) {
    const world = this.world;
    const stage = world.stage();
    // Top bar.
    ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
    roundRect(ctx, 16, 14, CANVAS_WIDTH - 32, 64, 14);
    ctx.fill();
    ctx.fillStyle = '#f6d493';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 46);
    const distance = Math.min(ESCAPE_DISTANCE, Math.floor(world.distance));
    ctx.fillText(`DISTANCE ${distance}m / ${ESCAPE_DISTANCE}m`, 300, 46);
    // Lives as hearts.
    ctx.textAlign = 'left';
    let hearts = '';
    for (let i = 0; i < START_LIVES; i++) hearts += i < world.lives ? '♥ ' : '♡ ';
    ctx.fillStyle = world.lives === 1 ? '#ff6b5e' : '#ff8fa3';
    ctx.fillText(hearts, 700, 46);
    ctx.fillStyle = '#f6d493';
    ctx.textAlign = 'right';
    ctx.fillText(stage.name, CANVAS_WIDTH - 36, 46);
    ctx.textBaseline = 'alphabetic';

    // Danger meter: how close the farmer is.
    const gapRatio = Math.max(0, Math.min(1, world.farmer.gap / 420));
    const meterX = 36;
    const meterY = 92;
    const meterW = 300;
    ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
    roundRect(ctx, meterX - 10, meterY - 10, meterW + 20, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#3d2b1a';
    ctx.fillRect(meterX, meterY, meterW, 16);
    ctx.fillStyle = gapRatio > 0.5 ? '#4e9b47' : gapRatio > 0.25 ? '#f39c12' : '#c0392b';
    ctx.fillRect(meterX, meterY, meterW * (1 - gapRatio), 16);
    ctx.fillStyle = '#f6d493';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(world.spotted || world.farmer.searching ? '! THE FARMER IS CLOSE !' : 'FARMER DISTANCE', meterX, meterY + 38);

    // Progress bar to the forest, with its label inside the same dark panel.
    const progress = Math.min(1, world.distance / ESCAPE_DISTANCE);
    ctx.fillStyle = 'rgba(43, 26, 16, 0.82)';
    roundRect(ctx, CANVAS_WIDTH - 336, 82, 320, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#f6d493';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPE TO THE FOREST', CANVAS_WIDTH - 176, 100);
    ctx.fillStyle = '#4e9b47';
    ctx.fillRect(CANVAS_WIDTH - 326, 110, 300 * progress, 12);

    // Floating event notices.
    ctx.textAlign = 'center';
    world.events.forEach((event, i) => {
      const alpha = Math.max(0, 1 - event.t / 1.6);
      ctx.fillStyle = event.kind === 'hurt' ? `rgba(255, 80, 60, ${alpha})` : `rgba(255, 240, 180, ${alpha})`;
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText(event.text, CANVAS_WIDTH / 2, 180 + i * 36);
    });
    ctx.textAlign = 'left';
  }

  renderTitle(ctx) {
    const world = this.world;
    // The farm, with the turkey on the left and the farmer lurking on the
    // right — the hint panel sits between them, clear of both characters.
    drawPumpkin(ctx, 180, GROUND_Y - 14, 1.2);
    drawPumpkin(ctx, 620, GROUND_Y - 14, 0.9);
    drawHaystack(ctx, 880, GROUND_Y, 1.1);
    drawTurkey(ctx, 175, GROUND_Y - 40, 1.35, { runPhase: world.turkey.runPhase });
    drawFarmer(ctx, 1090, GROUND_Y - 46, 1.1, { runPhase: world.turkey.runPhase * 0.5 });
    drawKnife(ctx, 700, 240, 0.4, 1.2);
    drawOven(ctx, 1210, GROUND_Y, 0.9);

    // Title card.
    ctx.fillStyle = 'rgba(43, 26, 16, 0.78)';
    roundRect(ctx, 240, 60, 800, 300, 20);
    ctx.fill();
    ctx.fillStyle = '#f6d493';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('TURKEY RUN', 640, 140);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('— THANKSGIVING ESCAPE —', 640, 190);
    ctx.fillStyle = '#fdf0c0';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Thanksgiving dinner is coming — and YOU are the main course!', 640, 240);
    ctx.fillText('Outrun the farmer, dodge the carving knives,', 640, 272);
    ctx.fillText('leap the glowing oven and hide in the hay. Reach the forest!', 640, 304);

    this.drawButton(ctx, 490, 390, 300, 64, '▶  START THE ESCAPE', () => this.startRun());
    // How-to-play panel, dark-backed so it reads over the bright sky.
    ctx.fillStyle = 'rgba(43, 26, 16, 0.78)';
    roundRect(ctx, 270, 472, 740, 96, 14);
    ctx.fill();
    ctx.fillStyle = '#f6d493';
    ctx.textAlign = 'center';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Space / ↑ jump  •  ↓ duck & hide in hay  •  ← → shuffle', 640, 500);
    ctx.fillText('Collect corn for points. 3 lives. 1200m to freedom.', 640, 530);
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = '#d9a066';
    ctx.fillText('An original game — all art drawn in code, all sounds synthesized live.', 640, 556);
    ctx.textAlign = 'left';
    ctx.textAlign = 'left';
  }

  renderEnd(ctx, escaped) {
    const world = this.world;
    ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = escaped ? 'rgba(78, 155, 71, 0.92)' : 'rgba(160, 40, 25, 0.92)';
    roundRect(ctx, 340, 150, 600, 330, 20);
    ctx.fill();
    ctx.fillStyle = '#fff8e0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(escaped ? '🦃 ESCAPED!' : 'CAUGHT!', 640, 230);
    ctx.font = '24px Georgia, serif';
    if (escaped) {
      ctx.fillText('You reached the forest — no Thanksgiving dinner for you!', 640, 280);
      ctx.fillText('The farmer is still searching the haystacks…', 640, 314);
    } else {
      ctx.fillText('The farmer got you… but every turkey deserves a rematch!', 640, 280);
      ctx.fillText('Tip: hide in the hay when he closes in, and leap the oven.', 640, 314);
    }
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`SCORE ${Math.floor(world.score)}   •   ${Math.min(ESCAPE_DISTANCE, Math.floor(world.distance))}m   •   BEST ${this.best}`, 640, 372);
    this.drawButton(ctx, 490, 400, 300, 60, '↻  RUN AGAIN', () => this.restart());
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Press R or Enter, or click Run Again', 640, 500);
    ctx.textAlign = 'left';
  }

  drawButton(ctx, x, y, w, h, label, action) {
    ctx.fillStyle = '#e67e22';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#fdf0c0';
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 12);
    ctx.stroke();
    ctx.fillStyle = '#fff8e0';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    this.buttons.push({ x, y, w, h, action });
  }
}
