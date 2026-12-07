// pulse-scan.js — the scan that answers: one pulse sweeps the sector and every
// site inside its radius reports back with type, distance and yield (or hazard).
import { SITES, dist } from './star-chart.js';
import { SCAN_COST, SCAN_RADIUS } from './fuel-ledger.js';
import { addLog, wrapLines } from './discovery-log.js';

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
  ledger.fuelScan += SCAN_COST;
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
  // the discovery card's rect (scan frame): a site label must never run
  // under it — the Shards label used to lose "hull risk" to the card edge.
  // The height is the card's real height (same wrap as drawDiscovery), not
  // a hardcoded 130: with the card at y=480 the Shards label at y=609-633
  // clears the card's real bottom (591) and must not flip left into
  // Cryovane's world label.
  const card = G.discovery ? (G.discoveryPos || { x: 700, y: 300, w: 420 }) : null;
  const cardH = card ? 34 + wrapLines(ctx, G.discovery.body, card.w - 28, '15px system-ui, sans-serif').length * 21 + 14 : 130;
  const cardRect = card ? { x: card.x, y: card.y, w: card.w, h: cardH } : null;
  for (const site of SITES) {
    if (!scan.revealed.has(site.id)) continue;
    const d = Math.round(dist(G.ship.x, G.ship.y, site.x, site.y));
    const label = `${site.name} — ${d} px — ${site.gain}`;
    const w = ctx.measureText(label).width + 14;
    // 16 px clear of the right canvas edge (the Derelict label used to sit
    // flush against it)
    let lx = Math.min(site.x + 16, 1264 - w);
    const ly = site.y - 14;
    // flip to the left of the marker when the label would run under the card
    if (cardRect && lx + w > cardRect.x && ly + 7 > cardRect.y && ly - 17 < cardRect.y + cardRect.h) {
      lx = Math.max(8, site.x - 16 - w);
    }
    ctx.fillStyle = 'rgba(5, 10, 22, 0.88)';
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
