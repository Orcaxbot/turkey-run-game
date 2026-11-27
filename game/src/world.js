// The world: obstacle clusters, collectibles, falling knives and collisions.
// Entities live in plain arrays on the game state; this module moves them,
// spawns new clusters and reports what the turkey ran into.
import { CONFIG } from './config.js';
import { pickRandom } from './random.js';
import {
  drawOven,
  drawKnife,
  drawHayBale,
  drawFenceObstacle,
  drawPuddle,
  drawCorn,
  drawFeather,
  drawPumpkin,
} from './art.js';

export function createWorld() {
  return {
    obstacles: [],
    collectibles: [],
    knives: [],
    spawnIn: 420,
  };
}

function addObstacle(world, kind, x) {
  // Hitboxes are a few pixels smaller than the art on every side: grazing
  // the very top corner of a fence is a near miss, not a wound. The game
  // should punish running into an obstacle, not a 3-pixel clip.
  const base = { kind, x, passed: false };
  if (kind === 'fence') Object.assign(base, { w: 50, h: 40 });
  if (kind === 'hay') Object.assign(base, { w: 56, h: 48 });
  if (kind === 'oven') Object.assign(base, { w: 78, h: 90 });
  if (kind === 'puddle') Object.assign(base, { w: 92, h: 12 });
  world.obstacles.push(base);
  return base;
}

function addCollectible(world, kind, x, y) {
  world.collectibles.push({ kind, x, y, taken: false });
}

function spawnCluster(game) {
  const { world, random, speed } = game;
  const startX = CONFIG.width + 120;
  let roll = random();
  const groundY = CONFIG.groundY;
  // Early game is gentle: the first 150m are single fences and hay bales
  // only, and the double fence waits until 250m, so a new player learns the
  // jump before the game asks for two in a row.
  if (game.distance < 150) roll = roll < 0.5 ? 0.1 : 0.3;
  if (game.distance < 250 && roll >= 0.55 && roll < 0.7) roll = 0.1;
  if (roll < 0.2) {
    addObstacle(world, 'fence', startX);
    addCollectible(world, 'corn', startX - 40, groundY - 110);
    addCollectible(world, 'corn', startX, groundY - 140);
    addCollectible(world, 'corn', startX + 40, groundY - 110);
  } else if (roll < 0.38) {
    addObstacle(world, 'hay', startX);
    addCollectible(world, 'corn', startX - 70, groundY - 70);
    addCollectible(world, 'corn', startX + 70, groundY - 70);
    if (random() < 0.35) addCollectible(world, 'pumpkin', startX + 190, groundY - 16);
  } else if (roll < 0.55) {
    addObstacle(world, 'oven', startX);
    addCollectible(world, 'corn', startX - 60, groundY - 150);
    addCollectible(world, 'corn', startX + 60, groundY - 150);
  } else if (roll < 0.7) {
    addObstacle(world, 'fence', startX);
    addObstacle(world, 'fence', startX + 300);
    addCollectible(world, 'corn', startX + 150, groundY - 120);
  } else if (roll < 0.82) {
    // A carving knife drops from the sky, telegraphed first.
    const targetX = Math.min(game.turkey.x + 300, CONFIG.width - 120);
    world.knives.push({
      kind: 'knife',
      targetX,
      x: targetX,
      y: -60,
      vy: 0,
      state: 'warning',
      warnT: CONFIG.knifeWarnSeconds,
      stuckT: 0,
    });
    game.sfx.knifeWhistle();
    addCollectible(world, 'corn', startX, groundY - 70);
  } else if (roll < 0.92) {
    addObstacle(world, 'puddle', startX);
    addObstacle(world, 'fence', startX + 210);
  } else {
    addCollectible(world, 'feather', startX, groundY - 230);
    addObstacle(world, 'hay', startX + 150);
  }
  const gap = CONFIG.minClusterGap + random() * (CONFIG.maxClusterGap - CONFIG.minClusterGap);
  world.spawnIn = gap + speed * 0.22;
}

export function updateWorld(game, dt) {
  const { world, speed } = game;
  const move = speed * dt;
  game.scrollX += move;
  world.spawnIn -= move;
  if (world.spawnIn <= 0) spawnCluster(game);
  for (const o of world.obstacles) o.x -= move;
  for (const c of world.collectibles) c.x -= move;
  for (const k of world.knives) {
    if (k.state === 'warning') {
      k.warnT -= dt;
      k.x = k.targetX;
      if (k.warnT <= 0) {
        k.state = 'falling';
        k.vy = 240;
      }
    } else if (k.state === 'falling') {
      k.vy += 4200 * dt;
      k.y += k.vy * dt;
      if (k.y >= CONFIG.groundY - 8) {
        k.y = CONFIG.groundY - 8;
        k.state = 'stuck';
        k.stuckT = 2.6;
      }
    } else if (k.state === 'stuck') {
      k.stuckT -= dt;
      k.x -= move;
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -160);
  world.collectibles = world.collectibles.filter((c) => c.x > -80 && !c.taken);
  world.knives = world.knives.filter((k) => (k.state !== 'stuck' || k.stuckT > 0) && k.x > -80);
}

export function turkeyHitbox(game) {
  const t = game.turkey;
  if (t.ducking && t.onGround) {
    return { x: t.x - 30, y: t.y - 42, w: 62, h: 42 };
  }
  return { x: t.x - 26, y: t.y - 66, w: 54, h: 66 };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function checkCollisions(game) {
  const events = [];
  const box = turkeyHitbox(game);
  const groundY = CONFIG.groundY;
  for (const o of game.world.obstacles) {
    const ob = { x: o.x - o.w / 2, y: groundY - o.h, w: o.w, h: o.h };
    if (o.kind === 'puddle') {
      // A puddle is a slip, not a wound: it costs ground, not a life.
      if (!o.passed && boxesOverlap(box, ob) && game.turkey.onGround) {
        o.passed = true;
        events.push({ type: 'slip', obstacle: o });
      }
      continue;
    }
    if (!o.passed && boxesOverlap(box, ob)) {
      o.passed = true;
      events.push({ type: 'hit', obstacle: o });
    }
  }
  for (const k of game.world.knives) {
    if (k.state === 'falling' || k.state === 'stuck') {
      const kb = { x: k.x - 8, y: k.y - 50, w: 16, h: 50 };
      if (!k.passed && boxesOverlap(box, kb)) {
        k.passed = true;
        events.push({ type: 'hit', obstacle: k });
      }
    }
  }
  for (const c of game.world.collectibles) {
    if (c.taken) continue;
    const cb = { x: c.x - 26, y: c.y - 26, w: 52, h: 52 };
    if (boxesOverlap(box, cb)) {
      c.taken = true;
      events.push({ type: c.kind, collectible: c });
    }
  }
  return events;
}

export function drawWorldEntities(ctx, game, time) {
  const groundY = CONFIG.groundY;
  for (const c of game.world.collectibles) {
    if (c.kind === 'corn') drawCorn(ctx, c.x, c.y, time);
    if (c.kind === 'feather') drawFeather(ctx, c.x, c.y, time);
    if (c.kind === 'pumpkin') drawPumpkin(ctx, c.x, groundY, time);
  }
  for (const o of game.world.obstacles) {
    if (o.kind === 'fence') drawFenceObstacle(ctx, o.x, groundY);
    if (o.kind === 'hay') drawHayBale(ctx, o.x, groundY);
    if (o.kind === 'oven') drawOven(ctx, o.x, groundY, time);
    if (o.kind === 'puddle') drawPuddle(ctx, o.x, groundY, time);
  }
  for (const k of game.world.knives) {
    if (k.state === 'warning') {
      // Telegraph: a flashing target on the ground where the knife will land.
      const pulse = 0.45 + 0.35 * Math.sin(time * 14);
      ctx.fillStyle = `rgba(212, 61, 42, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(k.targetX, groundY - 4, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(212, 61, 42, ${pulse + 0.25})`;
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', k.targetX, groundY - 46);
    } else if (k.state === 'falling') {
      drawKnife(ctx, k.x, k.y, 0.5, false);
    } else if (k.state === 'stuck') {
      drawKnife(ctx, k.x, k.y, 0.08, true);
    }
  }
}
