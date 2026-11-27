// Turkey Run — Thanksgiving Escape: the running world.
// One job: spawn hazards and pickups, chase with the farmer, and decide
// every collision — the turkey's body, the farmer's hands, the oven's heat.

import {
  CANVAS_WIDTH, GROUND_Y, ESCAPE_DISTANCE, STAGES, FARMER_CATCH_GAP,
  FARMER_BASE_SPEED, FARMER_SEARCH_SPEED, HIDE_RADIUS, GRAVITY, JUMP_SPEED,
  TURKEY_RUN_SPEED, CORN_SCORE, METRE_SCORE, HIDE_BONUS,
} from './config.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class World {
  constructor(seed) {
    this.rng = mulberry32(seed || 1);
    this.reset();
  }

  reset() {
    this.distance = 0; // metres run
    this.score = 0;
    this.lives = 3;
    this.time = 0;
    this.scroll = 0;
    this.turkey = { x: 320, y: GROUND_Y, vy: 0, onGround: true, ducking: false, hidden: false, invincible: 0, runPhase: 0, blink: 0 };
    this.farmer = { x: 60, gap: 260, runPhase: 0, searching: false, searchTimer: 0, spottedTimer: 0 };
    this.knives = []; // {x, y, vy, angle, spin}
    this.ovens = []; // {x, width}
    this.haystacks = []; // {x}
    this.corns = []; // {x, y, taken}
    this.pumpkins = []; // {x} decoration
    this.knifeTimer = 1.2;
    this.ovenTimer = 6;
    this.hayTimer = 3;
    this.cornTimer = 0.6;
    this.events = []; // {kind, text, t} floating notices
    this.spotted = false;
    this.escaped = false;
    this.caught = false;
    this.hideCooldown = 0;
  }

  stage() {
    for (const stage of STAGES) {
      if (this.distance >= stage.from && this.distance < stage.to) return stage;
    }
    return STAGES[STAGES.length - 1];
  }

  addEvent(kind, text) {
    this.events.push({ kind, text, t: 0 });
    if (this.events.length > 4) this.events.shift();
  }

  spawnKnife() {
    const stage = this.stage();
    const spread = 180 + this.rng() * 500;
    this.knives.push({
      x: this.turkey.x + spread + this.rng() * 300,
      y: -40 - this.rng() * 120,
      vy: 420 + this.rng() * 160 + stage.speed * 0.4,
      angle: this.rng() * 0.6 - 0.3,
      spin: (this.rng() - 0.5) * 2.4,
    });
  }

  spawnOven() {
    this.ovens.push({ x: CANVAS_WIDTH + 80, width: 110 });
  }

  spawnHaystack() {
    this.haystacks.push({ x: CANVAS_WIDTH + 60 });
  }

  spawnCorn() {
    const y = GROUND_Y - 40 - this.rng() * 130;
    this.corns.push({ x: CANVAS_WIDTH + 40, y, taken: false });
  }

  update(dt, input, sound) {
    this.time += dt;
    const stage = this.stage();
    const turkey = this.turkey;

    // The turkey runs: forward speed grows with the stage.
    const speed = stage.speed;
    this.scroll += speed * dt;
    this.distance += (speed * dt) / 14; // 14 px per metre
    this.score += METRE_SCORE * dt;

    // Jump, duck and shuffle.
    turkey.ducking = input.duckHeld() && turkey.onGround;
    if (input.jumpPressed() && turkey.onGround && !turkey.hidden) {
      turkey.vy = -JUMP_SPEED;
      turkey.onGround = false;
      sound.jump();
    }
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y) {
      turkey.y = GROUND_Y;
      turkey.vy = 0;
      turkey.onGround = true;
    }
    turkey.x += input.moveDirection() * 150 * dt;
    turkey.x = Math.max(180, Math.min(760, turkey.x));
    turkey.runPhase += dt * (turkey.onGround ? 11 : 4);
    if (turkey.invincible > 0) turkey.invincible -= dt;
    turkey.blink = Math.max(0, turkey.blink - dt);
    if (this.rng() < dt * 0.25) turkey.blink = 0.12;

    // Hiding: duck beside a haystack and the farmer loses the trail.
    this.hideCooldown = Math.max(0, this.hideCooldown - dt);
    const nearHay = this.haystacks.find((h) => Math.abs(h.x - turkey.x) < HIDE_RADIUS);
    if (turkey.ducking && nearHay && !turkey.hidden && this.hideCooldown <= 0) {
      turkey.hidden = true;
      this.farmer.searching = true;
      this.farmer.searchTimer = 2.2;
      this.score += HIDE_BONUS;
      this.addEvent('hide', `HIDDEN! +${HIDE_BONUS}`);
      sound.hideRustle();
    }
    if (turkey.hidden && (!turkey.ducking || this.farmer.searchTimer <= 0)) {
      turkey.hidden = false;
      this.hideCooldown = 1;
      if (this.farmer.searchTimer <= 0) this.farmer.searching = false;
    }

    // Spawning.
    this.knifeTimer -= dt;
    if (this.knifeTimer <= 0) {
      this.spawnKnife();
      this.knifeTimer = stage.knifeEvery * (0.75 + this.rng() * 0.5);
      sound.knifeWhoosh();
    }
    this.ovenTimer -= dt;
    if (this.ovenTimer <= 0) {
      this.spawnOven();
      this.ovenTimer = stage.ovenEvery * (0.8 + this.rng() * 0.4);
    }
    this.hayTimer -= dt;
    if (this.hayTimer <= 0) {
      this.spawnHaystack();
      this.hayTimer = 7 + this.rng() * 5;
    }
    this.cornTimer -= dt;
    if (this.cornTimer <= 0) {
      this.spawnCorn();
      this.cornTimer = 1.1 + this.rng() * 1.4;
    }
    if (this.rng() < dt * 0.3) this.pumpkins.push({ x: CANVAS_WIDTH + 40 });

    // Move everything left with the world.
    const dx = speed * dt;
    for (const knife of this.knives) {
      knife.x -= dx * 0.55;
      knife.y += knife.vy * dt;
      knife.angle += knife.spin * dt;
    }
    for (const oven of this.ovens) oven.x -= dx;
    for (const hay of this.haystacks) hay.x -= dx;
    for (const corn of this.corns) corn.x -= dx;
    for (const pumpkin of this.pumpkins) pumpkin.x -= dx;
    this.knives = this.knives.filter((k) => k.y < GROUND_Y + 80 && k.x > -80);
    this.ovens = this.ovens.filter((o) => o.x > -160);
    this.haystacks = this.haystacks.filter((h) => h.x > -120);
    this.corns = this.corns.filter((c) => c.x > -60 && !c.taken);
    this.pumpkins = this.pumpkins.filter((p) => p.x > -80);

    // The farmer: he stalks closer the longer the run goes, falls back when
    // the turkey grabs corn, and searches when the trail goes cold. A clean
    // run holds him off; stumbling lets him close in fast.
    const farmer = this.farmer;
    if (farmer.searching) {
      farmer.searchTimer -= dt;
      farmer.gap += FARMER_SEARCH_SPEED * dt;
      if (farmer.searchTimer <= 0) {
        farmer.searching = false;
        farmer.spottedTimer = 1.4;
        this.spotted = true;
        sound.spotted();
        this.addEvent('spotted', 'SPOTTED! RUN!');
      }
    } else {
      farmer.gap -= 14 * dt;
      if (farmer.spottedTimer > 0) {
        farmer.spottedTimer -= dt;
        farmer.gap -= 60 * dt;
        if (farmer.spottedTimer <= 0) this.spotted = false;
      }
    }
    farmer.gap = Math.max(FARMER_CATCH_GAP - 10, Math.min(420, farmer.gap));
    farmer.x = turkey.x - farmer.gap;
    farmer.runPhase += dt * 10;

    // Corn pickups.
    for (const corn of this.corns) {
      if (!corn.taken && Math.abs(corn.x - turkey.x) < 46 && Math.abs(corn.y - (turkey.y - 30)) < 60) {
        corn.taken = true;
        this.score += CORN_SCORE;
        this.farmer.gap = Math.min(420, this.farmer.gap + 30); // corn buys breathing room
        this.addEvent('corn', `CORN +${CORN_SCORE}`);
        sound.cornPickup();
      }
    }

    // Knife hits.
    if (turkey.invincible <= 0 && !turkey.hidden) {
      for (const knife of this.knives) {
        if (Math.abs(knife.x - turkey.x) < 34 && knife.y > turkey.y - 90 && knife.y < turkey.y + 30) {
          this.hurt('A CARVING KNIFE!', sound);
          knife.y = GROUND_Y + 200; // spent
          break;
        }
      }
    }

    // Oven heat: standing on the glowing oven burns.
    if (turkey.invincible <= 0 && !turkey.hidden && turkey.onGround) {
      for (const oven of this.ovens) {
        if (Math.abs(turkey.x - oven.x) < oven.width / 2 + 12) {
          this.hurt('THE OVEN!', sound);
          sound.ovenSizzle();
          turkey.vy = -520;
          turkey.onGround = false;
          break;
        }
      }
    }

    // Events fade.
    for (const event of this.events) event.t += dt;
    this.events = this.events.filter((e) => e.t < 1.6);

    // Endings.
    if (this.lives <= 0 || farmer.gap <= FARMER_CATCH_GAP) {
      this.caught = true;
    }
    if (this.distance >= ESCAPE_DISTANCE) {
      this.escaped = true;
    }
  }

  hurt(text, sound) {
    this.lives -= 1;
    this.turkey.invincible = 1.6;
    this.turkey.blink = 0.4;
    this.farmer.gap = Math.max(FARMER_CATCH_GAP + 30, this.farmer.gap - 90);
    this.addEvent('hurt', `${text} -1 LIFE`);
    sound.hurt();
    sound.gobble();
  }

  // A fixed, lively mid-run tableau for the play screenshot (?shot=play).
  stagePlayShot() {
    this.reset();
    this.distance = 512;
    this.score = 1240;
    this.lives = 2;
    this.time = 6;
    this.scroll = 4000;
    this.turkey.y = GROUND_Y - 90;
    this.turkey.vy = -300;
    this.turkey.onGround = false;
    this.turkey.runPhase = 2.4;
    this.farmer.gap = 150;
    this.farmer.x = this.turkey.x - 150;
    this.farmer.runPhase = 1.2;
    this.spotted = true;
    this.farmer.spottedTimer = 1.0;
    this.knives = [
      { x: 640, y: 300, vy: 500, angle: 0.2, spin: 1.1 },
      { x: 980, y: 120, vy: 560, angle: -0.3, spin: -0.9 },
    ];
    this.ovens = [{ x: 1060, width: 110 }];
    this.haystacks = [{ x: 180 }];
    this.corns = [
      { x: 520, y: GROUND_Y - 90, taken: false },
      { x: 580, y: GROUND_Y - 150, taken: false },
      { x: 640, y: GROUND_Y - 90, taken: false },
    ];
    this.pumpkins = [{ x: 880 }];
    this.events = [{ kind: 'spotted', text: 'SPOTTED! RUN!', t: 0.3 }];
  }

  // A finished escape for the end screenshot (?shot=end).
  stageEndShot() {
    this.reset();
    this.distance = ESCAPE_DISTANCE;
    this.score = 3420;
    this.lives = 2;
    this.time = 12;
    this.escaped = true;
    this.turkey.runPhase = 1.1;
    this.farmer.gap = 380;
    this.farmer.x = this.turkey.x - 380;
    this.corns = [{ x: 700, y: GROUND_Y - 90, taken: false }];
    this.pumpkins = [{ x: 980 }, { x: 180 }];
    this.haystacks = [{ x: 1100 }];
  }
}
