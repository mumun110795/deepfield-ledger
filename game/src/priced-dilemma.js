// priced-dilemma.js — the priced dilemma: a rich derelict off-route, both sides
// quantified (gain vs fuel + sols), decided with Y (divert) or N (hold course).
import { dist } from './star-chart.js';
import { plotRoute } from './nav-computer.js';
import { addLog } from './discovery-log.js';

/**
 * Open the dilemma for a derelict site while a route is plotted. The cost is the
 * detour in fuel (extra pixels × burn rate) plus 2 sols; the gain is the site's
 * data and relic. Returns the dilemma, or null when no route is plotted.
 */
export function openDilemma(G, site) {
  if (!G.route) return null;
  const ship = G.ship;
  const ledger = G.ledger;
  const direct = dist(ship.x, ship.y, G.route.tx, G.route.ty);
  const via = dist(ship.x, ship.y, site.x, site.y) + dist(site.x, site.y, G.route.tx, G.route.ty);
  const extraPx = Math.max(0, via - direct);
  const cost = +(extraPx * ledger.burnRate).toFixed(1);
  const pct = Math.max(1, Math.round((cost / ledger.fuel) * 100));
  G.dilemma = { site, cost, pct, sols: 2, fromLabel: G.route.label };
  return G.dilemma;
}

/** Resolve the dilemma: Y diverts (replan via the derelict), N holds course. */
export function decideDilemma(G, divert) {
  const d = G.dilemma;
  if (!d) return;
  if (divert) {
    const site = d.site;
    G.route = null;
    plotRoute(G, site.x, site.y, site.name, 'DIVERT');
    G.waypoint = { x: site.x, y: site.y, thenLabel: d.fromLabel, thenX: G.route.tx, thenY: G.route.ty };
    addLog(G, `diverted to ${site.name} — −${d.cost.toFixed(1)} fuel, +${d.sols} sols`);
  } else {
    addLog(G, `held course — ${d.site.name} left unlogged`);
  }
  G.dilemma = null;
}

export function drawDilemma(G) {
  const ctx = G.ctx;
  const d = G.dilemma;
  if (!d) return;
  const x = 700;
  const y = 560;
  const w = 560;
  const h = 122;
  ctx.save();
  ctx.fillStyle = 'rgba(26, 20, 2, 0.93)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`${d.site.name} ANSWERING — DIVERT?`, x + 14, y + 26);
  ctx.fillStyle = '#b8ff9e';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`GAIN  +340 cr data + 1 relic fragment`, x + 14, y + 52);
  ctx.fillStyle = '#ffb3ac';
  ctx.fillText(`COST  −${d.cost.toFixed(1)} fuel (${d.pct}% of reserve) + ${d.sols} sols`, x + 14, y + 76);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('[Y] DIVERT      [N] HOLD COURSE', x + 14, y + 104);
  ctx.restore();
}
