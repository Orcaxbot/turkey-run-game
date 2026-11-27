// Screenshot staging: ?shot=title|play|action|escaped|caught builds one fixed,
// photogenic scene out of the game's own code, frozen in place, so the maker
// screenshots are real renders of the game and reproducible from the same URL.
import { CONFIG } from './config.js';

function placeObstacle(game, kind, x) {
  const base = { kind, x, passed: false };
  if (kind === 'fence') Object.assign(base, { w: 50, h: 40 });
  if (kind === 'hay') Object.assign(base, { w: 56, h: 48 });
  if (kind === 'oven') Object.assign(base, { w: 78, h: 90 });
  if (kind === 'puddle') Object.assign(base, { w: 92, h: 12 });
  game.world.obstacles.push(base);
}

function placeCollectible(game, kind, x, y) {
  game.world.collectibles.push({ kind, x, y, taken: false });
}

export function stageShot(game, name) {
  const groundY = CONFIG.groundY;
  game.world.obstacles = [];
  game.world.collectibles = [];
  game.world.knives = [];
  game.frozen = true;
  game.animTime = 2.4;
  game.turkey.x = 280;
  game.turkey.y = groundY;
  game.turkey.vy = 0;
  game.turkey.onGround = true;
  game.turkey.ducking = false;

  if (name === 'title') {
    game.state = 'title';
    game.best = Math.max(game.best, 1840);
    return;
  }
  if (name === 'play') {
    game.state = 'playing';
    game.distance = 342;
    game.bonus = 908; // Score reads 1,250: 342m + 908 in pickups.
    game.corn = 31;
    game.lives = 3;
    game.speed = 480;
    game.farmerGap = 230;
    game.turkey.x = 380;
    placeObstacle(game, 'oven', 660);
    placeObstacle(game, 'fence', 920);
    placeCollectible(game, 'corn', 600, groundY - 150);
    placeCollectible(game, 'corn', 660, groundY - 180);
    placeCollectible(game, 'corn', 720, groundY - 150);
    placeCollectible(game, 'pumpkin', 1080, groundY - 16);
    game.world.knives.push({
      kind: 'knife', targetX: 1010, x: 1010, y: 300, vy: 900,
      state: 'falling', warnT: 0, stuckT: 0,
    });
    return;
  }
  if (name === 'action') {
    game.state = 'playing';
    game.distance = 587;
    game.bonus = 1723; // Score reads 2,310: 587m + 1,723 in pickups.
    game.corn = 54;
    game.lives = 2;
    game.speed = 590;
    game.farmerGap = 118;
    game.turkey.x = 300;
    game.turkey.y = groundY - 150;
    game.turkey.vy = -320;
    game.turkey.onGround = false;
    placeObstacle(game, 'hay', 560);
    placeObstacle(game, 'fence', 1020);
    placeCollectible(game, 'feather', 780, groundY - 230);
    placeCollectible(game, 'corn', 700, groundY - 190);
    placeCollectible(game, 'corn', 850, groundY - 210);
    game.world.knives.push({
      kind: 'knife', targetX: 950, x: 950, y: groundY - 8, vy: 0,
      state: 'stuck', warnT: 0, stuckT: 2.0,
    });
    return;
  }
  if (name === 'escaped') {
    game.state = 'escaped';
    game.distance = 1000;
    game.bonus = 3860; // Score reads 4,860: 1000m + 3,860 in pickups.
    game.best = Math.max(game.best, 4860);
    game.corn = 96;
    game.lives = 2;
    game.runSeconds = 148;
    game.confetti = [];
    for (let i = 0; i < 90; i++) {
      game.confetti.push({
        x: (i * 137) % 1280,
        y: (i * 89) % 500,
        color: ['#f2c230', '#e07b39', '#7d9b4a', '#e3646e', '#f6e3c2'][i % 5],
        size: 8 + (i % 4) * 3,
        spin: i * 0.7,
        fall: 20 + (i % 5) * 12,
      });
    }
    return;
  }
  if (name === 'caught') {
    game.state = 'caught';
    game.distance = 642;
    game.bonus = 2338; // Score reads 2,980: 642m + 2,338 in pickups.
    game.best = Math.max(game.best, 2980);
    game.corn = 61;
    game.lives = 0;
    game.runSeconds = 96;
    game.farmerGap = 48;
    game.turkey.x = 300;
    return;
  }
  game.frozen = false;
}
