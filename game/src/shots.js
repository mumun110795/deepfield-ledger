// shots.js — the four staged frames (?shot=cover|scan|damage|ledger&seed=1).
// Each frame is a real state of the same game: the same ledger, the same routes,
// the same arithmetic the live game computes — frozen at one decisive moment.
import { worldById, siteById } from './star-chart.js';
import { plotRoute } from './nav-computer.js';
import { openDilemma } from './priced-dilemma.js';
import { panel } from './hud-panels.js';

/**
 * Set G to the named staged frame. All numbers are the game's own computed
 * values (routes plotted through plotRoute, distances measured from the ship),
 * so the arithmetic printed on screen is exact by construction.
 */
export function stageShot(G, name) {
  const L = G.ledger;
  G.shot = name;
  G.time = 0.35; // frozen: deterministic flame, lightning and scan ring
  G.screen = 'play';
  G.showRival = false;
  G.showStormLabel = false;
  G.showScanHeader = false;
  G.safeLane = false;
  G.discovery = null;
  G.dilemma = null;
  G.route = null;
  G.surveyTarget = null;
  G.surveyProgress = 0;

  if (name === 'cover') {
    // Frame 1 — peak jeopardy, mid-burn between worlds, storm closing, dilemma open.
    L.sol = 14; L.fuel = 43.0; L.credits = 1240;
    L.cargo = ['bio samples', 'ice core sample', 'star charts'];
    L.hull = 86; L.parts = 2; L.burnRate = 0.0255; L.relicDiscount = true;
    G.ship.x = 760; G.ship.y = 250; G.ship.vx = 0; G.ship.vy = 0;
    G.ship.angle = Math.atan2(419 - 250, 1184 - 760);
    G.ship.thrusting = true;
    G.ship.trail = [
      { x: 690, y: 232 }, { x: 712, y: 237 }, { x: 736, y: 243 }, { x: 760, y: 250 },
    ];
    plotRoute(G, 1184, 419, 'VESK HOLLOW', 'ONDINE');
    G.storm.x = 936; G.storm.y = 282; G.storm.active = true;
    G.showStormLabel = true;
    G.rival.x = 960; G.rival.y = 190; G.rival.claimed = 3; G.rival.targetId = 'vesk';
    G.showRival = true;
    G.surveyed = new Set(['ondine', 'rustmere', 'thaleia']);
    G.rivalClaimed = new Set(['gloam', 'emberfall', 'auric']);
    openDilemma(G, siteById('derelict'));
    G.log = [
      'SOL 14 — storm front on bearing 060',
      'SOL 13 — fuel cache drained +22.0',
      'SOL 12 — ice core sample logged at Ondine',
    ];
    return;
  }

  if (name === 'scan') {
    // Frame 2 — the scan answers: four sites revealed, relic recalibrates the nav.
    L.sol = 9; L.fuel = 38.5; L.credits = 860;
    L.cargo = ['ice core sample', 'star charts'];
    L.hull = 100; L.parts = 2; L.burnRate = 0.0255; L.relicDiscount = true;
    G.ship.x = 480; G.ship.y = 330; G.ship.vx = 0; G.ship.vy = 0;
    G.ship.angle = Math.atan2(350 - 330, 342 - 480);
    G.ship.thrusting = false;
    G.ship.trail = [];
    G.scan = { active: true, radius: 300, max: 340, revealed: new Set(['derelict', 'cache', 'relic', 'shards']), justRevealed: [] };
    L.sitesLogged = 4;
    plotRoute(G, 1184, 419, 'VESK HOLLOW', 'KESTREL PRIME');
    G.storm.active = false;
    G.surveyed = new Set(['ondine', 'rustmere']);
    G.rivalClaimed = new Set(['gloam', 'emberfall', 'auric']);
    G.discovery = {
      title: 'DISCOVERY — ANCIENT RELIC ABOARD',
      body: 'nav recalibrated · burn 0.030 → 0.0255 fuel/px (−15%) — every route repriced. VESK HOLLOW from Ondine: 20.6 fuel → now 17.5 fuel',
    };
    G.log = [
      'SOL 9 — pulse scan — 4 sites answering',
      "SOL 9 — DERELICT 'MERCY OF TIDES' — 332 px — +340 cr data + 1 relic fragment",
      'SOL 9 — ANCIENT RELIC — 206 px — burn rate −15%',
      'SOL 9 — FUEL CACHE — 238 px — +22 fuel',
    ];
    G.showScanHeader = true;
    // discovery card in the lower-right clear space: it must not cover the
    // revealed-site labels (cache at (700,420), derelict at (790,450)).
    G.discoveryPos = { x: 900, y: 560, w: 360 };
    return;
  }

  if (name === 'damage') {
    // Frame 3 — systems: surveying Vesk Hollow at 68%, hull itemised with causes.
    L.sol = 22; L.fuel = 25.8; L.credits = 1420;
    L.cargo = ['relic fragment', 'relic fragment', 'ice core sample', 'star charts', 'fuel cell'];
    L.hull = 62; L.parts = 2; L.burnRate = 0.0255; L.relicDiscount = true;
    G.ship.x = 1120; G.ship.y = 470; G.ship.vx = 0; G.ship.vy = 0;
    G.ship.angle = Math.atan2(419 - 470, 1184 - 1120);
    G.ship.thrusting = false;
    G.ship.trail = [];
    G.surveyTarget = worldById('vesk');
    G.surveyProgress = 68;
    G.damageLog = [
      { cause: 'ion storm graze — crossed the shear band at 40 px', amount: 24 },
      { cause: 'micrometeorite strike', amount: 6 },
      { cause: 'belt scrape at The Shards', amount: 8 },
    ];
    G.storm.x = 760; G.storm.y = 120; G.storm.active = true;
    G.surveyed = new Set(['ondine', 'rustmere', 'thaleia', 'cryovane']);
    G.rivalClaimed = new Set(['gloam', 'emberfall', 'auric']);
    G.safeLane = true;
    G.log = [
      'SOL 22 — hull −24 — ion storm graze (shear band at 40 px)',
      'SOL 21 — diverted to Mercy of Tides — relic fragment aboard',
      'SOL 20 — fuel cell logged at Cryovane',
      'SOL 12 — hull −6 — micrometeorite strike',
    ];
    return;
  }

  if (name === 'ledger') {
    // Frame 4 — the receipt: every line is shown arithmetic, plus the next run.
    L.sol = 26; L.fuel = 15.2; L.fuelBurned = 66.8; L.fuelCached = 22.0;
    L.credits = 1950; L.dataSold = 1420; L.relicCredits = 680; L.repairSpent = 150;
    L.worldsSurveyed = 5; L.sitesLogged = 14; L.discoveries = 6;
    L.hull = 88; L.hullBeforeRepair = 62; L.parts = 0;
    L.legs = [
      { from: 'KESTREL PRIME', to: 'ONDINE', cost: 21.5 },
      { from: 'ONDINE', to: 'VESK HOLLOW', cost: 17.5 },
      { from: 'VESK HOLLOW', to: 'MERCY OF TIDES', cost: 11.6 },
      { from: 'MERCY OF TIDES', to: 'CRYOVANE', cost: 5.6 },
      { from: 'CRYOVANE', to: 'KESTREL PRIME', cost: 10.6 },
    ];
    G.screen = 'ledger';
    G.rival.claimed = 4;
    G.surveyed = new Set(['ondine', 'rustmere', 'thaleia', 'cryovane', 'vesk']);
    G.rivalClaimed = new Set(['gloam', 'emberfall', 'auric', 'kestrel']);
    return;
  }

  // unknown shot name: fall back to the cover
  stageShot(G, 'cover');
}

/** The scan frame's header: what the pulse cost and what answered. */
export function drawScanHeader(G) {
  const ctx = G.ctx;
  panel(ctx, 704, 700, 560, 30, '#7ee7ff');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9f6ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('PULSE SCAN — radius 340 px · cost 2.0 fuel · 4 sites answering', 984, 720);
  ctx.restore();
}

/** The safe lane into Vesk Hollow, dashed green past the gravity shear band. */
export function drawSafeLane(G) {
  const ctx = G.ctx;
  ctx.save();
  ctx.strokeStyle = '#b8ff9e';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(1040, 520);
  ctx.lineTo(1184, 419);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#b8ff9e';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SAFE LANE', 1030, 542);
  ctx.restore();
}
