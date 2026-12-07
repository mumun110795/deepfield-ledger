// main.js — DEEPFIELD LEDGER: boot, loop, input and the render order.
// A 2D canvas space exploration game: plot routes with the nav computer, burn
// fuel by distance, scan for sites, survey worlds, dodge the ion storm, beat
// Rho Vance to the best finds — and balance the expedition ledger.
import { WORLDS, worldById, siteById, dist, beltRocks, mulberry32 } from './star-chart.js';
import { createLedger, addFuel, addCredits, addCargo, applyRelicDiscount, RELIC_FRAGMENT_PRICE } from './fuel-ledger.js';
import { createShip, thrustShip, stepShip, arrivedAt, drawShip } from './ship-flight.js';
import { plotRoute, drawRoute } from './nav-computer.js';
import { createScan, fireScan, stepScan, drawScan } from './pulse-scan.js';
import { addLog, drawLog, drawDiscovery, showDiscovery } from './discovery-log.js';
import { createStorm, stepStorm, drawStorm, drawStormLabel } from './ion-storm.js';
import { createRival, stepRival, drawRival } from './rival-surveyor.js';
import { openDilemma, decideDilemma, drawDilemma } from './priced-dilemma.js';
import { createDamageLog, repairShip, drawHullPanel } from './hull-damage.js';
import { openLedger, drawLedger } from './expedition-ledger.js';
import { drawTopStrip, drawWorldLabels, drawCargoManifest, drawPlanetPanel, drawHints } from './hud-panels.js';
import { stageShot, drawScanHeader, drawSafeLane } from './shots.js';

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const SHOT_MODE = shotName !== null;

function createGame(ctx) {
  return {
    ctx,
    time: 0,
    solTimer: 0,
    ledger: createLedger(),
    ship: createShip(342, 470),
    route: null,
    waypoint: null,
    pendingWorld: null,
    flying: false,
    storm: createStorm(900, 300),
    rival: createRival(),
    scan: createScan(),
    surveyed: new Set(),
    rivalClaimed: new Set(['gloam', 'emberfall', 'auric']),
    log: [],
    damageLog: createDamageLog(),
    discovery: null,
    dilemma: null,
    dilemmaDecided: false,
    screen: 'play',
    shot: null,
    runOver: null,
    surveyTarget: null,
    surveyProgress: 0,
    showRival: true,
    showStormLabel: false,
    showScanHeader: false,
    safeLane: false,
    keys: {},
    backdrop: null,
    backdropReady: false,
    belt: beltRocks(),
  };
}

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 800;
const ctx = canvas.getContext('2d');
const G = createGame(ctx);

addLog(G, 'survey run opened — 9 worlds, 40 sols, 60.0 fuel');
addLog(G, 'click a world to plot a route — the nav prints the cost');

// ---------- input ----------
const THRUST_KEYS = { arrowup: [0, -1], w: [0, -1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowdown: [0, 1] };

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  G.keys[key] = true;
  if (key === 's' && !e.repeat) scanPressed();
  if (key === 'f' && !e.repeat) flyPressed();
  if (key === 'l' && !e.repeat && G.screen !== 'ledger') openLedger(G);
  if (key === 'r' && !e.repeat) restartGame();
  if ((key === 'y' || key === 'n') && G.dilemma && !e.repeat) decideDilemma(G, key === 'y');
  if (key === 'o' && G.screen === 'ledger' && !e.repeat) restartGame();
});

window.addEventListener('keyup', (e) => {
  G.keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener('click', (e) => {
  if (G.screen === 'ledger' || SHOT_MODE) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (800 / rect.height);
  // nearest world first, then a revealed site
  let best = null;
  let bestD = 1e9;
  for (const w of WORLDS) {
    const d = dist(x, y, w.x, w.y);
    if (d < w.r + 30 && d < bestD) { best = w; bestD = d; }
  }
  if (best) {
    plotRoute(G, best.x, best.y, best.name, 'SHIP');
    G.pendingWorld = best;
    G.flying = false;
    addLog(G, `route plotted to ${best.name} — ${G.route.px} px × ${G.route.rate.toFixed(3)} = ${G.route.cost.toFixed(1)} fuel`);
    return;
  }
  for (const s of G.scan.revealed) {
    const site = siteById(s);
    if (!site) continue;
    if (dist(x, y, site.x, site.y) < 24) {
      plotRoute(G, site.x, site.y, site.name, 'SHIP');
      G.pendingWorld = null;
      G.flying = false;
      return;
    }
  }
});

function scanPressed() {
  if (G.screen === 'ledger' || SHOT_MODE) return;
  if (fireScan(G)) {
    const derelict = G.scan.justRevealed.find((s) => s.id === 'derelict');
    if (derelict && G.route && !G.dilemmaDecided) {
      openDilemma(G, siteById('derelict'));
      G.dilemmaDecided = true;
    }
    const relic = G.scan.justRevealed.find((s) => s.id === 'relic');
    if (relic && applyRelicDiscount(G.ledger)) {
      showDiscovery(G, 'DISCOVERY — ANCIENT RELIC ABOARD', 'nav recalibrated · burn 0.030 → 0.0255 fuel/px (−15%) — every route repriced');
    }
    const cache = G.scan.justRevealed.find((s) => s.id === 'cache');
    if (cache) {
      addFuel(G.ledger, 22.0);
      addLog(G, 'fuel cache drained +22.0');
    }
  }
}

function flyPressed() {
  if (G.screen === 'ledger' || SHOT_MODE || !G.route) return;
  if (G.ledger.fuel <= 0) {
    addLog(G, 'cannot fly — fuel empty');
    return;
  }
  G.flying = true;
}

function restartGame() {
  const fresh = createGame(ctx);
  fresh.backdrop = G.backdrop;
  fresh.backdropReady = G.backdropReady;
  Object.keys(G).forEach((k) => { delete G[k]; });
  Object.assign(G, fresh);
  addLog(G, 'survey run opened — 9 worlds, 40 sols, 60.0 fuel');
}

// ---------- simulation ----------
function step(G, dt) {
  G.time += dt;
  G.solTimer += dt;
  if (G.solTimer >= 25) {
    G.solTimer -= 25;
    G.ledger.sol = Math.min(40, G.ledger.sol + 1);
  }
  if (G.ledger.sol >= 40 && G.screen !== 'ledger') {
    openLedger(G, '40 sols — the window closed. The ledger is the run.');
  }

  // free thrust (arrows + W/A/D)
  let ax = 0;
  let ay = 0;
  for (const [key, dir] of Object.entries(THRUST_KEYS)) {
    if (G.keys[key]) { ax += dir[0]; ay += dir[1]; }
  }
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    thrustShip(G, dt, ax / len, ay / len);
    G.flying = false;
  }

  // route flying: steer toward the route target
  if (G.flying && G.route) {
    const d = dist(G.ship.x, G.ship.y, G.route.tx, G.route.ty);
    if (d > 4) {
      thrustShip(G, dt, (G.route.tx - G.ship.x) / d, (G.route.ty - G.ship.y) / d);
    }
    const target = G.pendingWorld;
    if (target && arrivedAt(G.ship, target)) {
      G.ledger.legs.push({ from: G.route.fromLabel, to: target.name, cost: G.route.cost });
      addLog(G, `arrived at ${target.name} — leg cost ${G.route.cost.toFixed(1)} fuel`);
      G.route = null;
      G.flying = false;
      G.surveyTarget = target;
      G.surveyProgress = 0;
      if (G.waypoint) {
        const wp = G.waypoint;
        G.waypoint = null;
        plotRoute(G, wp.thenX, wp.thenY, wp.thenLabel, 'DERELICT');
        G.pendingWorld = worldById(wp.thenId || '');
        G.flying = true;
      }
    } else if (!target && d <= 26) {
      addLog(G, `arrived at ${G.route.label}`);
      G.route = null;
      G.flying = false;
    }
  }

  stepShip(G, dt);
  stepStorm(G, dt);
  stepRival(G, dt);
  stepScan(G, dt);

  // surveying: hold E inside a world's ring
  if (G.surveyTarget && G.keys['e']) {
    if (arrivedAt(G.ship, G.surveyTarget)) {
      G.surveyProgress = Math.min(100, G.surveyProgress + dt * 25);
      if (G.surveyProgress >= 100) completeSurvey(G);
    }
  } else if (G.surveyTarget) {
    G.surveyProgress = Math.max(0, G.surveyProgress - dt * 10);
  }

  // repair at Kestrel Prime: hold Q inside its ring
  if (G.keys['q'] && arrivedAt(G.ship, worldById('kestrel'))) {
    repairShip(G);
    G.keys['q'] = false;
  }
}

function completeSurvey(G) {
  const world = G.surveyTarget;
  if (!world || G.surveyed.has(world.id)) return;
  G.surveyed.add(world.id);
  const L = G.ledger;
  L.worldsSurveyed += 1;
  if (world.yieldCr > 0) addCredits(L, world.yieldCr, 'data');
  if (world.yieldCargo) addCargo(L, world.yieldCargo);
  if (world.id === 'cryovane') {
    addFuel(L, 22.0);
    addLog(G, 'fuel cell recovered +22.0');
  }
  if (world.id === 'vesk') addCredits(L, 2 * RELIC_FRAGMENT_PRICE, 'relic'); // relic fragments ×2 @ 90 cr
  addLog(G, `surveyed ${world.name} — ${world.yield}`);
  G.surveyTarget = null;
  G.surveyProgress = 0;
}

// ---------- render ----------
function drawFallbackSky(G) {
  const ctx = G.ctx;
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, '#0a0d24');
  grad.addColorStop(1, '#120a24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 800);
  const rng = mulberry32(20261207);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 220; i += 1) {
    ctx.globalAlpha = 0.25 + rng() * 0.75;
    ctx.fillRect(rng() * 1280, rng() * 800, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
}

function drawBelt(G) {
  const ctx = G.ctx;
  ctx.save();
  ctx.fillStyle = 'rgba(200, 190, 170, 0.55)';
  for (const rock of G.belt) {
    ctx.beginPath();
    ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function render(G) {
  const ctx = G.ctx;
  if (G.backdropReady) ctx.drawImage(G.backdrop, 0, 0, 1280, 800);
  else drawFallbackSky(G);
  drawBelt(G);
  if (G.screen === 'ledger') {
    drawLedger(G);
    return;
  }
  drawScan(G);
  if (G.storm && G.storm.active) {
    drawStorm(G);
    if (G.showStormLabel) drawStormLabel(G);
  }
  if (G.showRival) drawRival(G);
  drawRoute(G);
  if (G.surveyTarget) drawPlanetPanel(G, G.surveyTarget, G.surveyProgress);
  if (G.shot === 'damage' || (G.shot === null && G.ledger.hull < 100)) drawHullPanel(G);
  if (G.ledger.cargo.length > 0 && (G.shot === null || G.shot === 'damage')) drawCargoManifest(G);
  if (G.safeLane) drawSafeLane(G);
  if (G.showScanHeader) drawScanHeader(G);
  drawDiscovery(G);
  drawDilemma(G);
  // world labels and the ship draw last (before the HUD chrome) so a panel
  // never hides a world's name or the ship itself
  drawWorldLabels(G);
  // the ship tag flips below the ship when it is right against its survey
  // target — above it would sit on the target world's crystal
  const tagBelow = G.surveyTarget
    && dist(G.ship.x, G.ship.y, G.surveyTarget.x, G.surveyTarget.y) < G.surveyTarget.r + 40;
  drawShip(ctx, G.ship, G.time, tagBelow);
  drawTopStrip(G);
  drawLog(G);
  // the control hints hide while the dilemma panel is open: the panel moved
  // to the bottom of the frame, where the hints line would run across it
  if (G.shot === null && !G.dilemma) drawHints(G);
}

// ---------- boot ----------
const backdrop = new Image();
backdrop.onload = () => {
  G.backdrop = backdrop;
  G.backdropReady = true;
  if (SHOT_MODE) {
    stageShot(G, shotName);
    render(G);
  }
};
backdrop.onerror = () => {
  G.backdropReady = false;
  if (SHOT_MODE) {
    stageShot(G, shotName);
    render(G);
  }
};
backdrop.src = 'assets/sector-backdrop.jpg';

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT_MODE) {
    step(G, dt);
    render(G);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
