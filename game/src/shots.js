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
    // Fuel walk: 60.0 start − 8.3 leg L1 − 2.0 scan (SOL 9) = 49.7 at SOL 9;
    // − 1.7 flown of L2 = 48.0 at the cache (SOL 13); cache +22.0, tank capped
    // at 60.0 (−10.0 wasted); − 4.2 more of L2 = 55.8. L2 flown by SOL 14: 5.9.
    // Credits: Rustmere 120 + Ondine 140 + Thaleia 160 = 420 (no starting balance).
    L.sol = 14; L.fuel = 55.8; L.credits = 420;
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
      'SOL 13 — fuel cache drained +22.0 (48.0 → 60.0, −10.0 wasted)',
      'SOL 12 — micrometeorite strike −6 hull',
      'SOL 6 — belt scrape at The Shards −8 hull',
    ];
    return;
  }

  if (name === 'scan') {
    // Frame 2 — the scan answers: four sites revealed, relic recalibrates the nav.
    // Fuel: 60.0 start − 8.3 leg L1 − 2.0 scan = 49.7. Credits: Rustmere 120 + Ondine 140 = 260.
    // Hull: 100 − 8 belt scrape SOL 6 = 92 (SOL 12 −6 → 86 at SOL 14, SOL 22 −24 → 62 at SOL 22).
    L.sol = 9; L.fuel = 49.7; L.credits = 260;
    L.cargo = ['ice core sample', 'star charts'];
    L.hull = 92; L.parts = 2; L.burnRate = 0.0255; L.relicDiscount = true;
    G.ship.x = 480; G.ship.y = 330; G.ship.vx = 0; G.ship.vy = 0;
    G.ship.angle = Math.atan2(350 - 330, 342 - 480);
    G.ship.thrusting = false;
    G.ship.trail = [];
    G.scan = { active: true, radius: 300, max: 340, revealed: new Set(['derelict', 'cache', 'relic', 'shards']), justRevealed: [] };
    L.sitesLogged = 4;
    plotRoute(G, 1184, 419, 'VESK HOLLOW', 'ONDINE');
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
    // discovery card in the middle clear space: at y=560 Emberfall's world
    // label backing (drawn after the card) covered the title's "D"; at y=480
    // the title clears it, and the card clears the revealed-site labels
    // (cache at (700,420), derelict at (790,450)) and Gloam's moon.
    G.discoveryPos = { x: 580, y: 480, w: 360 };
    return;
  }

  if (name === 'damage') {
    // Frame 3 — systems: surveying Vesk Hollow at 68%, hull itemised with causes.
    // Fuel: 55.8 (SOL 14) − 11.6 rest of L2 − 10.1 L3 − 3.6 detour − 17.0 L4 + 22.0 fuel cell = 35.5.
    // Credits: 420 + 340 derelict + 180 Vesk data = 940. Cargo 6/6: all five survey yields
    // (Vesk ×2 as one entry) + the derelict's relic fragment.
    L.sol = 22; L.fuel = 35.5; L.credits = 940;
    L.cargo = ['ice core sample', 'star charts', 'bio samples', 'relic fragment', 'fuel cell', 'relic fragment ×2'];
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
      'SOL 20 — fuel cell logged at Cryovane +22.0',
      'SOL 16 — diverted to Mercy of Tides — relic fragment aboard',
      'SOL 12 — hull −6 — micrometeorite strike',
    ];
    return;
  }

  if (name === 'ledger') {
    // Frame 4 — the receipt: every line is shown arithmetic, plus the next run.
    // FUEL: 60.0 − burned 66.1 (legs 60.5 + scan 2.0 + detour 3.6) + caches 44.0 − cap waste 10.0 = 27.9.
    // CREDITS: data 940 (surveys 600 + derelict 340) + relics 180 (Vesk ×2 @ 90) − repairs 150 = 970.
    // SOL: F3 SOL 22 → survey done SOL 22, repairs at Kestrel SOL 23, Vance took Kestrel SOL 25, ledger SOL 26.
    L.sol = 26; L.fuel = 27.9; L.fuelBurned = 66.1; L.fuelCached = 44.0;
    L.fuelWasted = 10.0; L.fuelScan = 2.0; L.fuelDetour = 3.6;
    L.credits = 970; L.dataSold = 940; L.dataSurveys = 600; L.dataDerelict = 340; L.relicCredits = 180; L.repairSpent = 150;
    L.worldsSurveyed = 5; L.sitesLogged = 4; L.discoveries = 1;
    L.hull = 88; L.hullBeforeRepair = 62; L.repairedSol = 23; L.parts = 0;
    L.legs = [
      { from: 'KESTREL PRIME', to: 'ONDINE', cost: 8.3 },
      { from: 'ONDINE', to: 'VESK HOLLOW', cost: 17.5 },
      { from: 'VESK HOLLOW', to: 'MERCY OF TIDES', cost: 10.1 },
      { from: 'MERCY OF TIDES', to: 'CRYOVANE', cost: 17.0 },
      { from: 'CRYOVANE', to: 'KESTREL PRIME', cost: 7.6 },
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

/** The scan frame's header: what the pulse cost, what answered, and the
 *  next move. Two lines, so the bottom-right is a panel with content in it
 *  instead of a thin strip with empty space around it. */
export function drawScanHeader(G) {
  const ctx = G.ctx;
  panel(ctx, 704, 690, 560, 84, '#7ee7ff');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d9f6ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('PULSE SCAN — radius 340 px · cost 2.0 fuel · 4 sites answering', 984, 716);
  ctx.fillStyle = '#b8ff9e';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('NEXT — survey VESK HOLLOW: relic fragments ×2 + 180 cr data', 984, 744);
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
