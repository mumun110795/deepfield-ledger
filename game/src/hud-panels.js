// hud-panels.js — the HUD: one art direction for world + interface, dark panels
// with light borders so every figure stays readable when the frame is shrunk.
import { WORLDS } from './star-chart.js';
import { fmtFuel, fmtCredits } from './fuel-ledger.js';
import { navBannerLines } from './nav-computer.js';

/** Dark translucent panel with a light border. */
export function panel(ctx, x, y, w, h, border) {
  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 22, 0.85)';
  ctx.strokeStyle = border || 'rgba(140, 190, 255, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

/** Top strip: big title left, resource figures right, computing nav banner
 *  beneath — the arithmetic itself is the focal line in big type, so the
 *  number twist still reads when the frame is shrunk to a thumbnail. */
export function drawTopStrip(G) {
  const ctx = G.ctx;
  const L = G.ledger;
  panel(ctx, 0, 0, 1280, 104);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText('DEEPFIELD LEDGER', 16, 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#8fb8ff';
  ctx.fillText('Sector Deepfield · survey run', 16, 56);
  // resource figures
  ctx.textAlign = 'right';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  const res = `FUEL ${fmtFuel(L.fuel)}  ·  SOL ${L.sol}/${L.solMax}  ·  CR ${fmtCredits(L.credits)}  ·  CARGO ${L.cargo.length}/${L.cargoMax}  ·  HULL ${L.hull}%`;
  ctx.fillText(res, 1264, 34);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = L.fuel < 12 ? '#ffb3ac' : '#8fb8ff';
  ctx.fillText(`burn ${L.burnRate.toFixed(4)} fuel/px${L.relicDiscount ? ' · relic discount −15%' : ''} · parts ${L.parts}`, 1264, 56);
  // computing banner: the nav arithmetic as the focal line, route context below
  const banner = navBannerLines(G);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7ee7ff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(banner.focal, 640, 80);
  if (banner.context) {
    ctx.fillStyle = '#8fb8ff';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(banner.context, 640, 98);
  }
  ctx.restore();
}

/** World labels: name + status, ringed on the painted planet. */
export function drawWorldLabels(G) {
  const ctx = G.ctx;
  ctx.save();
  ctx.textAlign = 'center';
  for (const w of WORLDS) {
    const surveyed = G.surveyed.has(w.id);
    const claimed = G.rivalClaimed && G.rivalClaimed.has(w.id);
    // arrival ring
    ctx.strokeStyle = surveyed ? '#7ee7ff' : claimed ? '#ff8c42' : 'rgba(232, 241, 255, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // name label above the planet — except Cryovane and Ondine, whose labels
    // sit below it: Cryovane's above-slot is where the hull panel goes in the
    // damage frame, and Ondine's planet rises behind the top strip, so its
    // above-label would merge with the strip at thumbnail scale
    const label = `${w.name}${surveyed ? ' ✓' : claimed ? ' ◆ VANCE' : ''}`;
    ctx.font = 'bold 15px system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(w.x - tw / 2, 1280 - tw - 8));
    // label floor 126: the label's dark backing must clear the 104 px top
    // strip (backing top = ly − 17, so ly − 17 ≥ 109)
    const ly = w.id === 'cryovane' || w.id === 'ondine' ? w.y + w.r + 24 : Math.max(126, w.y - w.r - 10);
    ctx.fillStyle = 'rgba(5, 10, 22, 0.8)';
    ctx.fillRect(lx - 6, ly - 17, tw + 12, 22);
    ctx.fillStyle = surveyed ? '#7ee7ff' : claimed ? '#ff8c42' : '#ffffff';
    ctx.fillText(label, lx + tw / 2, ly);
  }
  ctx.restore();
}

/** Cargo manifest panel (shown when the hold is non-empty). Sized to its
 *  content (~210 px): the old 560 px width buried Gloam's moon under the
 *  panel in the damage frame, and even 240 px still touches its label. */
export function drawCargoManifest(G) {
  const ctx = G.ctx;
  const L = G.ledger;
  if (L.cargo.length === 0) return;
  const x = 704;
  const y = 470;
  const w = 210;
  const h = 34 + L.cargo.length * 22 + 14;
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8fb8ff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`CARGO ${L.cargo.length}/${L.cargoMax}`, x + 14, y + 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px system-ui, sans-serif';
  L.cargo.forEach((item, i) => ctx.fillText(`· ${item}`, x + 14, y + 52 + i * 22));
  ctx.restore();
}

/** Planet detail panel for the world being surveyed (bottom-right, clear of the log). */
export function drawPlanetPanel(G, world, progress) {
  const ctx = G.ctx;
  const x = 704;
  const y = 640;
  const w = 560;
  const h = 132;
  panel(ctx, x, y, w, h);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(world.name, x + 14, y + 26);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e8f1ff';
  ctx.fillText(`${world.kind} · survey ${Math.round(progress)}%`, x + 14, y + 52);
  ctx.fillText(`yield: ${world.yield}`, x + 14, y + 76);
  if (world.id === 'vesk') {
    ctx.fillStyle = '#ffb3ac';
    ctx.fillText('hazard: gravity shear — safe lane marked', x + 14, y + 100);
  } else if (world.id === 'emberfall') {
    ctx.fillStyle = '#ffb3ac';
    ctx.fillText('hazard: asteroid belt — hull risk', x + 14, y + 100);
  } else if (world.id === 'auric') {
    ctx.fillStyle = '#b8ff9e';
    ctx.fillText('magnetosphere shelters from the storm', x + 14, y + 100);
  }
  // survey progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x + 14, y + 112, w - 28, 8);
  ctx.fillStyle = '#7ee7ff';
  ctx.fillRect(x + 14, y + 112, (w - 28) * Math.min(1, progress / 100), 8);
  ctx.restore();
}

/** Bottom-right control hints (hidden on the ledger frame). */
export function drawHints(G) {
  const ctx = G.ctx;
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(232, 241, 255, 0.85)';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('click a world to plot · F fly · S scan · hold E survey · L ledger · R restart', 1264, 784);
  ctx.restore();
}
