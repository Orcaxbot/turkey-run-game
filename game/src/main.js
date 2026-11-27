// Turkey Run — Escape the Farm.
// A side-scrolling runner: a turkey flees the farmer across an autumn farm,
// jumping fences, hay bales and the oven, dodging falling carving knives,
// grabbing corn on the way to the Wild Woods 1000 metres away.
import { CONFIG } from './config.js';
import { makeRandom } from './random.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import {
  createWorld,
  updateWorld,
  checkCollisions,
  drawWorldEntities,
} from './world.js';
import {
  drawSky,
  drawDistantFarm,
  drawGround,
  drawTurkey,
  drawFarmer,
} from './art.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = CONFIG.width;
const H = CONFIG.height;

const game = {
  state: 'title',
  world: createWorld(),
  turkey: { x: CONFIG.turkeyStartX, y: CONFIG.groundY, vy: 0, onGround: true, ducking: false, jumps: 0 },
  random: makeRandom(20261127),
  sfx: new SoundFX(),
  input: new Input(canvas),
  scrollX: 0,
  animTime: 0,
  distance: 0,
  bonus: 0,
  corn: 0,
  lives: CONFIG.startLives,
  speed: CONFIG.startSpeed,
  farmerGap: CONFIG.farmerStartGap,
  invincibleT: 0,
  shakeT: 0,
  runSeconds: 0,
  frozen: false,
  best: 0,
  confetti: [],
  buttons: [],
  muted: false,
};

try {
  game.best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0;
} catch {
  game.best = 0;
}

function saveBest() {
  try {
    window.localStorage.setItem('turkey-run-best', String(game.best));
  } catch {
    // Storage unavailable (private mode, file://): the game plays on regardless.
  }
}

function currentScore() {
  return Math.floor(game.distance) + game.bonus;
}

function resetRun() {
  game.world = createWorld();
  game.turkey = { x: CONFIG.turkeyStartX, y: CONFIG.groundY, vy: 0, onGround: true, ducking: false, jumps: 0 };
  game.distance = 0;
  game.bonus = 0;
  game.corn = 0;
  game.lives = CONFIG.startLives;
  game.speed = CONFIG.startSpeed;
  game.farmerGap = CONFIG.farmerStartGap;
  game.invincibleT = 0;
  game.runSeconds = 0;
  game.confetti = [];
}

function startGame() {
  resetRun();
  game.state = 'playing';
  game.sfx.unlock();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  const score = currentScore();
  if (score > game.best) {
    game.best = score;
    saveBest();
  }
  if (escaped) game.sfx.escaped();
  else game.sfx.caught();
  if (escaped) {
    game.confetti = [];
    for (let i = 0; i < 110; i++) {
      game.confetti.push({
        x: game.random() * W,
        y: game.random() * 420,
        color: ['#f2c230', '#e07b39', '#7d9b4a', '#e3646e', '#f6e3c2'][i % 5],
        size: 5 + (i % 4) * 2,
        spin: i * 0.7,
        fall: 20 + (i % 5) * 12,
      });
    }
  }
}

function applyEvents(events) {
  for (const e of events) {
    if (e.type === 'corn') {
      game.bonus += CONFIG.cornScore;
      game.corn += 1;
      game.sfx.corn();
    } else if (e.type === 'pumpkin') {
      game.bonus += CONFIG.pumpkinScore;
      game.sfx.pumpkin();
    } else if (e.type === 'feather') {
      game.bonus += CONFIG.featherScore;
      game.lives = Math.min(CONFIG.maxLives, game.lives + 1);
      game.sfx.feather();
    } else if (e.type === 'slip') {
      game.farmerGap -= 34;
      game.shakeT = 0.18;
      game.sfx.thud();
    } else if (e.type === 'hit') {
      if (game.invincibleT > 0) continue;
      game.lives -= 1;
      game.invincibleT = CONFIG.invincibleSeconds;
      game.turkey.x = Math.max(CONFIG.turkeyMinX, game.turkey.x - 70);
      game.farmerGap -= CONFIG.farmerKnockback;
      game.shakeT = 0.3;
      game.sfx.thud();
    }
  }
}

function updatePlaying(dt) {
  const input = game.input;
  const t = game.turkey;
  game.runSeconds += dt;
  game.speed = Math.min(CONFIG.maxSpeed, CONFIG.startSpeed + game.distance * CONFIG.speedPerMeter);
  game.distance += (game.speed * dt) / CONFIG.pixelsPerMeter;
  game.farmerGap = Math.min(320, game.farmerGap + CONFIG.farmerRegainPerSecond * dt);
  if (game.invincibleT > 0) game.invincibleT -= dt;
  if (game.shakeT > 0) game.shakeT -= dt;

  // Horizontal movement.
  const move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  t.x = Math.min(CONFIG.turkeyMaxX, Math.max(CONFIG.turkeyMinX, t.x + move * CONFIG.moveSpeed * dt));
  // Jump and double jump.
  if (input.jumpPressed) {
    if (t.onGround) {
      t.vy = CONFIG.jumpVelocity;
      t.onGround = false;
      t.jumps = 1;
      game.sfx.jump();
    } else if (t.jumps < 2) {
      t.vy = CONFIG.doubleJumpVelocity;
      t.jumps = 2;
      game.sfx.doubleJump();
    }
  }
  // Duck on the ground, slam down from the air.
  if (input.down && t.onGround) {
    t.ducking = true;
  } else {
    t.ducking = false;
    if (input.down && !t.onGround) t.vy = Math.max(t.vy, 1150);
  }
  // Gravity.
  t.vy += CONFIG.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= CONFIG.groundY) {
    t.y = CONFIG.groundY;
    t.vy = 0;
    t.onGround = true;
    t.jumps = 0;
  } else {
    t.onGround = false;
  }

  updateWorld(game, dt);
  applyEvents(checkCollisions(game));

  if (game.distance >= CONFIG.goalMeters) {
    endRun(true);
  } else if (game.lives <= 0 || game.farmerGap <= CONFIG.farmerCatchGap) {
    endRun(false);
  }
}

function buttonRect(id, x, y, w, h) {
  game.buttons.push({ id, x, y, w, h });
  return { x, y, w, h };
}

function drawButton(x, y, w, h, label, fill, textColor) {
  ctx.fillStyle = fill;
  roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  roundRect(x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = textColor || '#fff8ea';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function outlinedText(text, x, y, size, fill, align) {
  ctx.font = `bold ${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(4, size / 9);
  ctx.strokeStyle = 'rgba(43, 26, 18, 0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function drawHeart(x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -5);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#d43d2a' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(43,26,18,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawHUD() {
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.55)';
  roundRect(16, 14, 1248, 58, 12);
  ctx.fill();
  outlinedText(`SCORE  ${currentScore().toLocaleString('en-US')}`, 36, 44, 28, '#ffe9b8', 'left');
  // Progress to the Wild Woods.
  const barX = 330;
  const barW = 520;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(barX, 30, barW, 16, 8);
  ctx.fill();
  const progress = Math.min(1, game.distance / CONFIG.goalMeters);
  ctx.fillStyle = '#7d9b4a';
  roundRect(barX, 30, Math.max(16, barW * progress), 16, 8);
  ctx.fill();
  ctx.fillStyle = '#f6e3c2';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WILD WOODS', barX + barW + 58, 39);
  outlinedText(`${Math.floor(game.distance)}m / ${CONFIG.goalMeters}m`, barX + barW / 2, 58, 15, '#fff8ea');
  // Lives.
  for (let i = 0; i < CONFIG.maxLives; i++) {
    drawHeart(1000 + i * 34, 43, 26, i < game.lives);
  }
  // Speed + buttons.
  outlinedText(`${(game.speed / CONFIG.startSpeed).toFixed(1)}×`, 1130, 44, 20, '#ffd9a0');
  drawButton(1172, 24, 40, 38, '❚❚', 'rgba(255,255,255,0.18)');
  buttonRect('pause', 1172, 24, 40, 38);
  drawButton(1218, 24, 40, 38, game.muted ? '✕' : '♪', 'rgba(255,255,255,0.18)');
  buttonRect('mute', 1218, 24, 40, 38);
  // Early hint, first seconds of a run.
  if (game.distance < 60 && game.state === 'playing') {
    outlinedText('← → move · SPACE jump (twice = double jump) · ↓ duck', W / 2, 660, 20, '#fff8ea');
  }
}

function drawPanel(x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.82)';
  roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f2c230';
  ctx.lineWidth = 3;
  roundRect(x, y, w, h, 18);
  ctx.stroke();
}

function drawTitle() {
  drawTurkey(ctx, 1010, CONFIG.groundY, { phase: game.animTime, airborne: false });
  drawFarmer(ctx, 150, CONFIG.groundY, game.animTime, true);
  drawPanel(90, 130, 700, 440);
  outlinedText('TURKEY RUN', 440, 196, 76, '#ffb347');
  outlinedText('Escape the Farm', 440, 252, 32, '#f6e3c2');
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 440, 300);
  ctx.fillText('Run, jump and duck — don\'t become dinner.', 440, 330);
  ctx.fillStyle = '#f6e3c2';
  ctx.font = '19px "Trebuchet MS", sans-serif';
  ctx.fillText('← → move · SPACE jump (twice = double jump) · ↓ duck & slide', 440, 380);
  ctx.fillText('Corn +10 · Pumpkin +25 · Golden Feather +50 and +1 heart', 440, 410);
  ctx.fillText('Reach the Wild Woods, 1000m away, to escape.', 440, 440);
  drawButton(320, 470, 240, 58, '▶  START RUN', '#5d8a3a');
  buttonRect('start', 320, 470, 240, 58);
  if (game.best > 0) {
    outlinedText(`Best score: ${game.best.toLocaleString('en-US')}`, 440, 552, 20, '#ffd9a0');
  }
}

function drawEnd(escaped) {
  ctx.fillStyle = escaped ? 'rgba(40, 80, 40, 0.45)' : 'rgba(60, 10, 10, 0.5)';
  ctx.fillRect(0, 0, W, H);
  if (escaped) {
    drawTurkey(ctx, 1010, CONFIG.groundY, { phase: game.animTime });
  } else {
    drawFarmer(ctx, 1010, CONFIG.groundY, game.animTime, true);
    drawTurkey(ctx, 880, CONFIG.groundY, { phase: game.animTime });
  }
  drawPanel(330, 120, 620, 460);
  if (escaped) {
    // Confetti falls over the panel, not behind it.
    for (const c of game.confetti) {
      ctx.save();
      ctx.translate(c.x, (c.y + game.animTime * c.fall) % 520);
      ctx.rotate(c.spin + game.animTime);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
      ctx.restore();
    }
  }
  outlinedText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 180, 64, escaped ? '#9ed670' : '#ff7a5c');
  ctx.fillStyle = '#f6e3c2';
  ctx.font = '21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    escaped ? 'You made it to the Wild Woods. Dinner is cancelled!' : 'The farmer got you… dinner is served.',
    640, 232,
  );
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.fillText(`Score: ${currentScore().toLocaleString('en-US')}`, 640, 300);
  ctx.fillText(`Distance: ${Math.floor(game.distance)}m   ·   Corn: ${game.corn}`, 640, 336);
  ctx.fillText(`Time: ${Math.floor(game.runSeconds)}s   ·   Best: ${game.best.toLocaleString('en-US')}`, 640, 372);
  drawButton(400, 420, 200, 56, '↻  PLAY AGAIN', '#5d8a3a');
  buttonRect('restart', 400, 420, 200, 56);
  drawButton(680, 420, 200, 56, 'TITLE', '#7a4a21');
  buttonRect('title', 680, 420, 200, 56);
  ctx.fillStyle = '#c99a68';
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillText('or press Enter to run again', 640, 520);
}

function drawPause() {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  ctx.fillRect(0, 0, W, H);
  drawPanel(440, 220, 400, 280);
  outlinedText('PAUSED', 640, 272, 48, '#ffe9b8');
  drawButton(500, 330, 280, 54, '▶  RESUME', '#5d8a3a');
  buttonRect('resume', 500, 330, 280, 54);
  drawButton(500, 400, 280, 54, '↻  RESTART', '#7a4a21');
  buttonRect('restart', 500, 400, 280, 54);
  ctx.fillStyle = '#c99a68';
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('press P to resume', 640, 478);
}

function render() {
  game.buttons = [];
  ctx.save();
  if (game.shakeT > 0) {
    ctx.translate((Math.random() - 0.5) * 10 * game.shakeT, (Math.random() - 0.5) * 8 * game.shakeT);
  }
  const t = game.animTime;
  drawSky(ctx, W, H, t);
  drawDistantFarm(ctx, W, CONFIG.groundY, game.scrollX);
  drawGround(ctx, W, CONFIG.groundY, H, game.scrollX, t);
  drawWorldEntities(ctx, game, t);
  const farmerX = game.turkey.x - game.farmerGap - 55;
  drawFarmer(ctx, farmerX, CONFIG.groundY, t, game.farmerGap < 150);
  const blink = game.invincibleT > 0;
  drawTurkey(ctx, game.turkey.x, game.turkey.y, {
    phase: t,
    ducking: game.turkey.ducking,
    airborne: !game.turkey.onGround,
    blink,
  });
  // Danger vignette when the farmer is close behind.
  if (game.state === 'playing' && game.farmerGap < 130) {
    const pulse = 0.25 + 0.15 * Math.sin(t * 8);
    const vg = ctx.createLinearGradient(0, 0, 220, 0);
    vg.addColorStop(0, `rgba(212, 61, 42, ${pulse})`);
    vg.addColorStop(1, 'rgba(212, 61, 42, 0)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 220, H);
  }
  if (game.state === 'playing' || game.state === 'paused') drawHUD();
  if (game.state === 'title') drawTitle();
  if (game.state === 'caught') drawEnd(false);
  if (game.state === 'escaped') drawEnd(true);
  if (game.state === 'paused') drawPause();
  ctx.restore();
}

function handleClicks() {
  for (const click of game.input.drainClicks()) {
    game.sfx.unlock();
    for (const b of game.buttons) {
      if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
        if (b.id === 'start' || b.id === 'restart') startGame();
        else if (b.id === 'title') game.state = 'title';
        else if (b.id === 'resume') game.state = 'playing';
        else if (b.id === 'pause' && game.state === 'playing') game.state = 'paused';
        else if (b.id === 'mute') game.muted = game.sfx.toggleMute();
        return;
      }
    }
    // Clicking the scene itself starts the game from the title.
    if (game.state === 'title') startGame();
  }
}

function update(dt) {
  const input = game.input;
  if (input.mutePressed) game.muted = game.sfx.toggleMute();
  if (game.state === 'title') {
    if (input.confirmPressed) startGame();
  } else if (game.state === 'playing') {
    if (input.pausePressed) {
      game.state = 'paused';
    } else {
      updatePlaying(dt);
    }
  } else if (game.state === 'paused') {
    if (input.pausePressed) game.state = 'playing';
  } else if (game.state === 'caught' || game.state === 'escaped') {
    if (input.confirmPressed) startGame();
    if (input.keys.has('KeyT')) game.state = 'title';
  }
  handleClicks();
  input.endFrame();
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.033, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  if (game.frozen) {
    // Screenshot staging: the scene is posed and must not advance.
    render();
    requestAnimationFrame(frame);
    return;
  }
  game.animTime += dt;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// Screenshot staging (?shot=...) freezes the world into one fixed scene.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(game, shotName);
  // Let the first frame paint, then signal the screenshot tool.
  requestAnimationFrame(() => {
    render();
    window.__shotReady = true;
  });
}
requestAnimationFrame(frame);

// Handle for smoke tests and the screenshot tool.
window.__turkeyGame = {
  game,
  start: startGame,
  state: () => game.state,
  score: () => currentScore(),
};
