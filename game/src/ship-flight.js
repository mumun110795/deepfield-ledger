// ship-flight.js — the survey ship: thrust, drift, arrival, and its silhouette.
// Fuel burns by distance flown (0.030 fuel/px, or 0.0255 after the relic discount).
import { dist } from './star-chart.js';
import { burnForDistance } from './fuel-ledger.js';

const THRUST_ACCEL = 300; // px/s^2
const MAX_SPEED = 330; // px/s
const DRAG = 0.12; // gentle velocity decay per second, so drift is visible but controllable

export function createShip(x, y) {
  return { x, y, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false, trail: [] };
}

/** Apply one thrust step toward (ax, ay) unit direction; burns fuel for distance moved. */
export function thrustShip(G, dt, ax, ay) {
  const ship = G.ship;
  const ledger = G.ledger;
  if (ledger.fuel <= 0) return;
  ship.thrusting = true;
  ship.vx += ax * THRUST_ACCEL * dt;
  ship.vy += ay * THRUST_ACCEL * dt;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  if (speed > 4) ship.angle = Math.atan2(ship.vy, ship.vx);
}

export function stepShip(G, dt) {
  const ship = G.ship;
  const ledger = G.ledger;
  const prevX = ship.x;
  const prevY = ship.y;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const drag = Math.max(0, 1 - DRAG * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  ship.x = Math.max(14, Math.min(1266, ship.x));
  ship.y = Math.max(14, Math.min(786, ship.y));
  const moved = dist(prevX, prevY, ship.x, ship.y);
  if (moved > 0.01) burnForDistance(ledger, moved);
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();
  ship.thrusting = false;
}

/** True when the ship is inside a world's arrival ring. */
export function arrivedAt(ship, world) {
  return dist(ship.x, ship.y, world.x, world.y) <= world.r + 26;
}

export function drawShip(ctx, ship, time, below) {
  // drift trail
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ship.trail.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  // thrust flame (flicker is a fixed length in staged shots: time is frozen there)
  if (ship.thrusting) {
    const flame = 16 + Math.sin(time * 22) * 5;
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(-6, 12);
    ctx.lineTo(0, 12 + flame);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.moveTo(-3, 12);
    ctx.lineTo(0, 12 + flame * 0.55);
    ctx.lineTo(3, 12);
    ctx.closePath();
    ctx.fill();
  }
  // dart silhouette: known survey-ship shape, twin fins, cockpit
  ctx.fillStyle = '#e8f1ff';
  ctx.strokeStyle = '#0b1526';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(5, 6);
  ctx.lineTo(13, 12);
  ctx.lineTo(5, 9);
  ctx.lineTo(-5, 9);
  ctx.lineTo(-13, 12);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#37b6ff';
  ctx.beginPath();
  ctx.arc(0, -4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ship tag above the ship, so it never covers a world label below it —
  // unless the ship is right against its survey target, in which case the
  // tag flips below it (above it would sit on the target's crystal). The
  // below-offset is 44 px so the tag clears Gloam's label in the damage
  // frame, where the ship parks just right of it.
  const tagY = below ? ship.y + 44 : ship.y - 30;
  ctx.save();
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(5, 8, 18, 0.85)';
  ctx.lineWidth = 3;
  const label = 'S.V. LEDGER';
  ctx.strokeText(label, ship.x, tagY);
  ctx.fillText(label, ship.x, tagY);
  ctx.restore();
}
