// rival-surveyor.js — Captain Rho Vance of the Vance Cartel: a rival surveyor with
// a face, a name and a written intent, racing the player to the same worlds.
import { worldById, dist } from './star-chart.js';

export function createRival() {
  return { x: 940, y: 178, claimed: 3, targetId: 'vesk', speed: 22 };
}

/** The rival drifts toward its current target world and claims worlds over time. */
export function stepRival(G, dt) {
  const rival = G.rival;
  const ledger = G.ledger;
  const target = worldById(rival.targetId);
  if (target) {
    const d = dist(rival.x, rival.y, target.x, target.y);
    if (d > target.r + 60) {
      rival.x += ((target.x - rival.x) / d) * rival.speed * dt;
      rival.y += ((target.y - rival.y) / d) * rival.speed * dt;
    }
  }
  rival.claimed = Math.min(8, 3 + Math.floor((ledger.sol - 1) / 12));
}

export function drawRival(G) {
  const ctx = G.ctx;
  const rival = G.rival;
  const target = worldById(rival.targetId);
  ctx.save();
  // rival ship: small orange dart, heading toward its target
  const angle = target ? Math.atan2(target.y - rival.y, target.x - rival.x) : 0;
  ctx.translate(rival.x, rival.y);
  ctx.rotate(angle + Math.PI / 2);
  ctx.fillStyle = '#ff8c42';
  ctx.strokeStyle = '#3d1600';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(4, 5);
  ctx.lineTo(10, 10);
  ctx.lineTo(0, 7);
  ctx.lineTo(-10, 10);
  ctx.lineTo(-4, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // rival chip: face + name + written intent (short enough to fit the chip).
  // It sits 50 px above the rival ship so it clears Auric Deep's label,
  // which the old 64 px offset let it touch.
  const label = `RHO VANCE · Vance Cartel · claimed ${rival.claimed}/9 · racing you to ${target ? target.name : '—'}`;
  const x = Math.max(16, Math.min(rival.x - 190, 1280 - 560));
  const y = Math.max(48, rival.y - 50);
  ctx.save();
  ctx.fillStyle = 'rgba(34, 12, 2, 0.9)';
  ctx.strokeStyle = '#ff8c42';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, 544, 40);
  ctx.strokeRect(x, y, 544, 40);
  // face: simple helmeted portrait circle
  ctx.fillStyle = '#ffd9b0';
  ctx.beginPath();
  ctx.arc(x + 22, y + 20, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff8c42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 22, y + 20, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#3d1600';
  ctx.fillRect(x + 16, y + 16, 4, 3);
  ctx.fillRect(x + 24, y + 16, 4, 3);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 42, y + 25);
  ctx.restore();
}
