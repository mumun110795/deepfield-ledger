// ion-storm.js — the rival of the open dark: a storm front that drifts toward the
// ship's course. Every threat is labelled with intent + distance/state + counter.
import { dist } from './star-chart.js';
import { STORM_BURST_COST } from './fuel-ledger.js';
import { applyDamage } from './hull-damage.js';
import { addLog } from './discovery-log.js';

const STORM_SPEED = 15; // px/s closing on the ship's course
const STORM_CONTACT = 60; // px — contact means a hull hit

export function createStorm(x, y) {
  return { x, y, active: true, cooldown: 0, warned: false };
}

export function stepStorm(G, dt) {
  const storm = G.storm;
  if (!storm || !storm.active) return;
  const ship = G.ship;
  const d = dist(storm.x, storm.y, ship.x, ship.y);
  if (d > 1) {
    storm.x += ((ship.x - storm.x) / d) * STORM_SPEED * dt;
    storm.y += ((ship.y - storm.y) / d) * STORM_SPEED * dt;
  }
  storm.cooldown = Math.max(0, storm.cooldown - dt);
  if (d <= STORM_CONTACT && storm.cooldown <= 0) {
    applyDamage(G, 8, 'ion storm contact');
    storm.cooldown = 8;
    addLog(G, 'ion storm contact — hull −8 (counter: burst burn or shelter at Auric Deep)');
  }
}

/** Seconds until the storm reaches the ship's course at its current closing speed. */
export function stormSeconds(G) {
  const d = dist(G.storm.x, G.storm.y, G.ship.x, G.ship.y);
  return Math.max(1, Math.round(d / STORM_SPEED));
}

export function stormDistance(G) {
  return Math.round(dist(G.storm.x, G.storm.y, G.ship.x, G.ship.y));
}

export function drawStorm(G) {
  const ctx = G.ctx;
  const storm = G.storm;
  if (!storm || !storm.active) return;
  ctx.save();
  // glowing storm cloud: layered translucent magenta/violet discs
  const puffs = [
    { dx: 0, dy: 0, r: 46, a: 0.5 },
    { dx: -34, dy: 18, r: 34, a: 0.4 },
    { dx: 36, dy: -14, r: 30, a: 0.4 },
    { dx: -12, dy: -30, r: 26, a: 0.35 },
    { dx: 22, dy: 26, r: 24, a: 0.35 },
  ];
  for (const p of puffs) {
    const grad = ctx.createRadialGradient(storm.x + p.dx, storm.y + p.dy, 2, storm.x + p.dx, storm.y + p.dy, p.r);
    grad.addColorStop(0, `rgba(214, 88, 255, ${p.a})`);
    grad.addColorStop(1, 'rgba(214, 88, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(storm.x + p.dx, storm.y + p.dy, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // lightning zigzag (fixed shape in staged shots: G.time is frozen there)
  ctx.strokeStyle = '#f2c6ff';
  ctx.lineWidth = 2;
  const t = G.time;
  const j = Math.sin(t * 9) * 4;
  ctx.beginPath();
  ctx.moveTo(storm.x - 18, storm.y - 26);
  ctx.lineTo(storm.x - 6 + j, storm.y - 8);
  ctx.lineTo(storm.x - 14, storm.y + 6);
  ctx.lineTo(storm.x + 4 + j, storm.y + 26);
  ctx.stroke();
  ctx.restore();
}

/** The storm's label: intent + distance/state + the counter that answers it.
 *  Fixed panel below-left of the storm with a leader line to the cloud, so it
 *  never covers the ship, the route or another label. */
export function drawStormLabel(G) {
  const ctx = G.ctx;
  const storm = G.storm;
  if (!storm || !storm.active) return;
  const d = stormDistance(G);
  const secs = stormSeconds(G);
  const lines = [
    'ION STORM — bearing down on your course',
    `· ${d} px · contact in ${secs} s`,
    `— COUNTER: burst burn ${STORM_BURST_COST.toFixed(1)} fuel to outrun`,
    '· or shelter behind AURIC DEEP',
  ];
  const x = 560;
  const y = 380;
  const w = 380;
  ctx.save();
  // leader line from the panel to the storm cloud
  ctx.strokeStyle = 'rgba(214, 88, 255, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(x + w - 20, y);
  ctx.lineTo(storm.x, storm.y + 20);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(26, 6, 34, 0.9)';
  ctx.strokeStyle = '#d658ff';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, 96);
  ctx.strokeRect(x, y, 340, 96);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2c6ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(lines[0], x + 12, y + 22);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(lines[1], x + 12, y + 44);
  ctx.fillText(lines[2], x + 12, y + 64);
  ctx.fillText(lines[3], x + 12, y + 84);
  ctx.restore();
}
