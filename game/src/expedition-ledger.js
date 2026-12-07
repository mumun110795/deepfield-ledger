// expedition-ledger.js — the closer: the end-of-run receipt. Every line is shown
// arithmetic from the fuel ledger, plus the next-run choice.
import { WORLDS } from './star-chart.js';
import { fmtFuel, fmtCredits, RELIC_FRAGMENT_PRICE } from './fuel-ledger.js';

export function openLedger(G, note) {
  G.screen = 'ledger';
  if (note) G.runOver = note;
}

export function drawLedger(G) {
  const ctx = G.ctx;
  const L = G.ledger;
  const legs = L.legs.map((leg) => fmtFuel(leg.cost)).join('+');
  const legsSum = L.legs.reduce((s, leg) => s + leg.cost, 0);
  const relicFragments = L.relicCredits / RELIC_FRAGMENT_PRICE;
  const fourthClaim = G.rivalClaimed && G.rivalClaimed.has('kestrel')
    ? 'Kestrel Prime (SOL 25, after you left)' : '1 world';
  // The FUEL line wraps to two lines: the full arithmetic (~1180 px at
  // 17 px) overflows the panel's 1044 px inner width.
  const lines = [
    `Worlds surveyed ${L.worldsSurveyed}/9 · sites logged ${L.sitesLogged} · discoveries ${L.discoveries}`,
    `FUEL — start ${fmtFuel(L.fuelMax)} · burned ${fmtFuel(L.fuelBurned)} (legs ${legs}=${fmtFuel(legsSum)}, scan ${fmtFuel(L.fuelScan)}, detour ${fmtFuel(L.fuelDetour)})`,
    `caches +${fmtFuel(L.fuelCached)} · cap waste −${fmtFuel(L.fuelWasted)} · END ${fmtFuel(L.fuel)}`,
    `CREDITS — data sold ${fmtCredits(L.dataSold)} (surveys ${fmtCredits(L.dataSurveys)} + derelict ${fmtCredits(L.dataDerelict)}) + relics ${fmtCredits(L.relicCredits)} (${relicFragments} fragments @ ${RELIC_FRAGMENT_PRICE} cr) − repairs ${fmtCredits(L.repairSpent)} = ${fmtCredits(L.credits)}`,
    `TIME — ${L.sol} of ${L.solMax} sols · HULL ${L.hull}%${L.hullBeforeRepair !== undefined ? ` (repaired at Kestrel Prime SOL ${L.repairedSol}, from ${L.hullBeforeRepair}%)` : ''} · parts left ${L.parts}`,
    `RIVAL — Rho Vance claimed ${G.rival.claimed}/9 · beat you to ${G.rival.claimed > 3 ? fourthClaim : 'no world yet'}`,
  ];
  const x = 90;
  const y = 96;
  const w = 1100;
  const h = 690;
  ctx.save();
  // dim the sector behind the receipt
  ctx.fillStyle = 'rgba(3, 6, 14, 0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(8, 14, 28, 0.97)';
  ctx.strokeStyle = '#8fb8ff';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('EXPEDITION LEDGER — SECTOR DEEPFIELD · RUN 1', x + 28, y + 46);
  ctx.strokeStyle = 'rgba(143, 184, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 62);
  ctx.lineTo(x + w - 28, y + 62);
  ctx.stroke();
  ctx.font = '17px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, x + 28, y + 98 + i * 30));
  // verdict
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('SURVEY GRADE: CARTOGRAPHER — the rim is charted, the ledger balances.', x + 28, y + 282);
  // mini map: world states, full width so the right half is no longer empty.
  // No "open" entry in the legend: 5 surveyed + 4 claimed = 9, nothing open.
  ctx.fillStyle = '#8fb8ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('SECTOR MAP — surveyed ●  claimed by Vance ◆', x + 28, y + 318);
  const mx = x + 28;
  const my = y + 336;
  const mw = 1044;
  const mh = 110;
  ctx.fillStyle = 'rgba(3, 8, 18, 0.9)';
  ctx.strokeStyle = 'rgba(143, 184, 255, 0.5)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeRect(mx, my, mw, mh);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  for (const wld of WORLDS) {
    const px = mx + (wld.x / 1280) * mw;
    const py = my + (wld.y / 800) * mh;
    const surveyed = G.surveyed.has(wld.id);
    const claimed = G.rivalClaimed && G.rivalClaimed.has(wld.id);
    const dotColor = surveyed ? '#7ee7ff' : claimed ? '#ff8c42' : '#5a6b8c';
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    if (claimed) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    } else {
      ctx.arc(px, py, surveyed ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // every dot gets its name beside it (first word: KESTREL, AURIC, VESK)
    ctx.fillStyle = dotColor;
    ctx.fillText(wld.name.split(' ')[0], px + 10, py + 4);
  }
  ctx.textAlign = 'left';
  // surveyed vs claimed by Vance, under the map: what the run won and lost.
  const surveyedRows = [
    'Rustmere · star charts · 120 cr',
    'Ondine · ice core sample · 140 cr',
    'Thaleia · bio samples · 160 cr',
    'Cryovane · fuel cell · +22 fuel',
    'Vesk Hollow · relic fragments ×2 · 180 cr data + 180 cr relics',
  ];
  const claimedRows = ['Auric Deep · magnetosphere shelter', 'Gloam · survey data (150 cr)', 'Emberfall · magma cores (200 cr)', G.rivalClaimed && G.rivalClaimed.has('kestrel') ? 'Kestrel Prime · home port · repairs' : '+1 world (beat you to it)'];
  ctx.fillStyle = '#8fb8ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('SURVEYED 5/9', x + 28, y + 466);
  ctx.fillText('CLAIMED BY VANCE 4/9', x + 578, y + 466);
  ctx.font = '14px system-ui, sans-serif';
  surveyedRows.forEach((row, i) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillText(row, x + 28, y + 488 + i * 20);
  });
  claimedRows.forEach((row, i) => {
    ctx.fillStyle = '#ff8c42';
    ctx.fillText(row, x + 578, y + 488 + i * 20);
  });
  // next-run choice
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('NEXT RUN — choose:', x + 28, y + 592);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('[R] RE-FLY — relic discount carries over (burn −15%)', x + 28, y + 616);
  ctx.fillText('[O] OUTER RIM chart — 12 worlds, storms ×2', x + 28, y + 640);
  if (G.runOver) {
    ctx.fillStyle = '#ffb3ac';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(G.runOver, x + 28, y + 662);
  }
  ctx.restore();
}
