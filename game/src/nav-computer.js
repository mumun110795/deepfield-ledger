// nav-computer.js — the central mechanic: the route plotter computes every route
// live from the ledger (distance × burn rate = fuel cost) and prints the arithmetic
// in the headline banner. No slogan, only the numbers that decide the next move.
import { dist } from './star-chart.js';
import { fmtFuel } from './fuel-ledger.js';

/**
 * Plot a route from the ship to (tx, ty). Cost = distance × current burn rate,
 * ETA = 1 sol per ~220 px, reserve = fuel left on arrival. Returns the route.
 */
export function plotRoute(G, tx, ty, label, fromLabel) {
  const ship = G.ship;
  const ledger = G.ledger;
  const d = dist(ship.x, ship.y, tx, ty);
  const px = Math.round(d);
  const cost = +(px * ledger.burnRate).toFixed(1);
  const eta = Math.max(1, Math.round(px / 220));
  const reserve = +(ledger.fuel - cost).toFixed(1);
  const pct = Math.max(0, Math.round((reserve / ledger.fuelMax) * 100));
  G.route = { tx, ty, label, fromLabel, px, cost, eta, reserve, pct, rate: ledger.burnRate };
  return G.route;
}

/** Recompute the current route after a burn-rate change (the relic reprices it). */
export function repriceRoute(G) {
  if (!G.route) return null;
  return plotRoute(G, G.route.tx, G.route.ty, G.route.label, G.route.fromLabel);
}

/** The computing headline banner, two lines: the arithmetic itself is the focal
 *  line (big type), the route context sits underneath in small type. Same
 *  figures as the old single line — distance × burn rate = fuel cost, reserve
 *  on arrival — only the layout changed. */
export function navBannerLines(G) {
  const r = G.route;
  if (!r) return { focal: 'NAV ▸ no route plotted — click a world to compute a route', context: '' };
  const rateText = r.rate >= 0.03 ? r.rate.toFixed(3) : r.rate.toFixed(4);
  return {
    focal: `${r.px} px × ${rateText} = ${fmtFuel(r.cost)} FUEL · RESERVE ${fmtFuel(r.reserve)} (${r.pct}%)`,
    context: `NAV ▸ ${r.fromLabel} → ${r.label} · ETA ${r.eta} SOL${r.eta > 1 ? 'S' : ''}`,
  };
}

export function drawRoute(G) {
  const ctx = G.ctx;
  const r = G.route;
  if (!r) return;
  ctx.save();
  // dashed route line with a waypoint ring at the target
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.95)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(G.ship.x, G.ship.y);
  ctx.lineTo(r.tx, r.ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#7ee7ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(r.tx, r.ty, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7ee7ff';
  ctx.beginPath();
  ctx.arc(r.tx, r.ty, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
