// hull-damage.js — hull integrity: every hit is itemised with its cause, and the
// fix (parts + time) is priced next to it. Win-only dossiers read shallow; this
// one shows what went wrong and what it costs.
import { addLog } from './discovery-log.js';

export function createDamageLog() {
  return [];
}

/** Apply a hull hit and record its cause for the itemised panel. */
export function applyDamage(G, amount, cause) {
  const ledger = G.ledger;
  ledger.hull = Math.max(0, ledger.hull - amount);
  G.damageLog.push({ cause, amount });
  addLog(G, `hull −${amount} — ${cause}`);
  if (ledger.hull <= 0) {
    G.screen = 'ledger';
    G.runOver = 'The Ledger went down with her hull at 0%.';
  }
}

/** Repair at Kestrel Prime: 2 parts + 40 s restores +26 hull, costs 150 cr. */
export function repairShip(G) {
  const ledger = G.ledger;
  if (ledger.parts < 2) {
    addLog(G, 'repair failed — need 2 parts');
    return false;
  }
  if (ledger.hull >= 100) {
    addLog(G, 'hull already at 100%');
    return false;
  }
  ledger.parts -= 2;
  if (ledger.hullBeforeRepair === undefined) ledger.hullBeforeRepair = ledger.hull;
  ledger.repairedSol = ledger.sol;
  ledger.hull = Math.min(100, ledger.hull + 26);
  ledger.credits -= 150;
  ledger.repairSpent += 150;
  addLog(G, `repaired +26 hull (−2 parts, −150 cr) — hull now ${ledger.hull}%`);
  return true;
}

/** The itemised damage panel: each hit with its cause, plus the priced fix. */
export function drawHullPanel(G) {
  const ctx = G.ctx;
  const ledger = G.ledger;
  const x = 16;
  const y = 420;
  const w = 560;
  const rows = G.damageLog.slice(-3);
  const h = 28 + rows.length * 20 + 36;
  ctx.save();
  ctx.fillStyle = 'rgba(30, 6, 6, 0.9)';
  ctx.strokeStyle = '#ff6b5e';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb3ac';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`HULL ${ledger.hull}% — damage, itemised`, x + 14, y + 22);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px system-ui, sans-serif';
  rows.forEach((row, i) => {
    ctx.fillText(`−${row.amount}  ${row.cause}`, x + 14, y + 44 + i * 20);
  });
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FIX: 2 repair parts + 40 s → +26 (88%) · or limp at half thrust', x + 14, y + h - 14);
  ctx.restore();
}
