// discovery-log.js — the log of what was found (bottom-left panel) and the
// discovery cards that land when a find changes the next move.
export function createLog() {
  return [];
}

export function addLog(G, text) {
  G.log.unshift(`SOL ${G.ledger.sol} — ${text}`);
  if (G.log.length > 5) G.log.length = 5;
}

export function showDiscovery(G, title, body) {
  G.discovery = { title, body };
  G.ledger.discoveries += 1;
}

export function drawLog(G) {
  const ctx = G.ctx;
  const entries = G.log.slice(0, 4);
  if (entries.length === 0) return;
  // Narrow (420 px) and wrapped: the old 560 px width buried Emberfall's
  // lava planet under the panel. Long entries wrap to a second line; the
  // panel grows to fit, capped at 6 lines so it never reaches Cryovane.
  const x = 16;
  const w = 420;
  const font = '13px system-ui, sans-serif';
  // Whole entries only, capped at 5 lines: a 6th line would push the panel
  // top to y=634, 1 px from Cryovane's label. The oldest entry is dropped
  // whole (never mid-word) — in the damage frame it is the SOL 12 strike,
  // which the hull panel already itemises.
  const lines = [];
  for (const entry of entries) {
    const wrapped = wrapLines(ctx, entry, w - 24, font);
    if (lines.length + wrapped.length > 5) break;
    for (const line of wrapped) lines.push(line);
  }
  const shown = lines;
  const h = 30 + shown.length * 20;
  const y = 800 - 16 - h;
  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 22, 0.82)';
  ctx.strokeStyle = 'rgba(140, 190, 255, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#8fb8ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EXPEDITION LOG', x + 12, y + 20);
  ctx.font = font;
  ctx.fillStyle = '#e8f1ff';
  shown.forEach((line, i) => {
    ctx.fillText(line, x + 12, y + 40 + i * 20);
  });
  ctx.restore();
}

export function drawDiscovery(G) {
  const ctx = G.ctx;
  const d = G.discovery;
  if (!d) return;
  const pos = G.discoveryPos || { x: 700, y: 300, w: 420 };
  const x = pos.x;
  const y = pos.y;
  const w = pos.w;
  const lines = wrapLines(ctx, d.body, w - 28, '15px system-ui, sans-serif');
  const h = 34 + lines.length * 21 + 14;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 26, 14, 0.92)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.title, x + 14, y + 24);
  ctx.fillStyle = '#f4ffe8';
  ctx.font = '15px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, x + 14, y + 48 + i * 21));
  ctx.restore();
}

export function wrapLines(ctx, text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  ctx.restore();
  return lines;
}
