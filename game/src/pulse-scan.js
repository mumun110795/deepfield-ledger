// pulse-scan.js — the scan that answers: one pulse sweeps the sector and every
// site inside its radius reports back with type, distance and yield (or hazard).
import { SITES, dist } from './star-chart.js';
import { SCAN_COST, SCAN_RADIUS } from './fuel-ledger.js';
import { addLog } from './discovery-log.js';

export function createScan() {
  return { active: false, radius: 0, max: SCAN_RADIUS, revealed: new Set(), justRevealed: [] };
}

/** Fire a pulse. Costs 2.0 fuel; reveals every site inside 340 px of the ship. */
export function fireScan(G) {
  const ledger = G.ledger;
  if (ledger.fuel < SCAN_COST) {
    addLog(G, 'scan failed — not enough fuel (needs 2.0)');
    return false;
  }
  ledger.fuel -= SCAN_COST;
  ledger.fuelBurned += SCAN_COST;
  const scan = G.scan;
  scan.active = true;
  scan.radius = 0;
  scan.justRevealed = [];
  for (const site of SITES) {
    const d = Math.round(dist(G.ship.x, G.ship.y, site.x, site.y));
    if (d <= SCAN_RADIUS && !scan.revealed.has(site.id)) {
      scan.revealed.add(site.id);
      scan.justRevealed.push({ ...site, d });
      ledger.sitesLogged += 1;
    }
  }
  if (scan.justRevealed.length > 0) {
    addLog(G, `pulse scan — ${scan.justRevealed.length} site${scan.justRevealed.length > 1 ? 's' : ''} answering`);
    for (const site of scan.justRevealed) addLog(G, `${site.name} — ${site.d} px — ${site.gain}`);
  } else {
    addLog(G, 'pulse scan — nothing new in range');
  }
  return true;
}

export function stepScan(G, dt) {
  const scan = G.scan;
  if (!scan.active) return;
  scan.radius = Math.min(scan.max, scan.radius + 420 * dt);
  if (scan.radius >= scan.max) scan.active = false;
}

export function drawScan(G) {
  const ctx = G.ctx;
  const scan = G.scan;
  if (!scan.active && scan.radius === 0) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(126, 231, 255, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(G.ship.x, G.ship.y, Math.max(1, scan.radius), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(126, 231, 255, 0.25)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(G.ship.x, G.ship.y, Math.max(1, scan.radius), 0, Math.PI * 2);
  ctx.stroke();
  // revealed-site labels, each with type, distance and yield (or hazard)
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  for (const site of SITES) {
    if (!scan.revealed.has(site.id)) continue;
    const d = Math.round(dist(G.ship.x, G.ship.y, site.x, site.y));
    const label = `${site.name} — ${d} px — ${site.gain}`;
    const lx = Math.min(site.x + 16, 1270 - ctx.measureText(label).width);
    const ly = site.y - 14;
    ctx.fillStyle = 'rgba(5, 10, 22, 0.88)';
    const w = ctx.measureText(label).width + 14;
    ctx.fillRect(lx - 7, ly - 17, w, 24);
    ctx.strokeStyle = site.kind === 'hazard' ? '#ff6b5e' : '#7ee7ff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx - 7, ly - 17, w, 24);
    ctx.fillStyle = site.kind === 'hazard' ? '#ffb3ac' : '#d9f6ff';
    ctx.fillText(label, lx, ly);
    // site marker diamond
    ctx.save();
    ctx.translate(site.x, site.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = site.kind === 'hazard' ? '#ff6b5e' : '#ffd166';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  ctx.restore();
}
