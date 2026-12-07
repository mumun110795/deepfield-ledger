// star-chart.js — the map of Sector Deepfield: nine worlds anchored on the painted
// planets of the backdrop photo, plus four hidden sites a pulse scan reveals.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

/** Deterministic RNG (mulberry32) so the belt rocks and star dust never move. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WORLDS = [
  { id: 'rustmere',  name: 'RUSTMERE',    kind: 'rust-red desert',   x: 178,  y: 183, r: 48,  yield: 'star charts',              yieldCr: 120, yieldCargo: 'star charts' },
  { id: 'ondine',    name: 'ONDINE',      kind: 'blue ocean',        x: 570,  y: 115, r: 68,  yield: 'ice core sample',          yieldCr: 140, yieldCargo: 'ice core sample' },
  { id: 'auric',     name: 'AURIC DEEP',  kind: 'golden gas giant',  x: 1011, y: 219, r: 105, yield: 'magnetosphere shelter',    yieldCr: 0,   yieldCargo: null },
  { id: 'kestrel',   name: 'KESTREL PRIME', kind: 'ringed gas giant', x: 342, y: 350, r: 120, yield: 'home port · repairs',       yieldCr: 0,   yieldCargo: null },
  { id: 'thaleia',   name: 'THALEIA',     kind: 'green moon',        x: 780,  y: 326, r: 30,  yield: 'bio samples',              yieldCr: 160, yieldCargo: 'bio samples' },
  { id: 'vesk',      name: 'VESK HOLLOW', kind: 'purple crystal',    x: 1184, y: 419, r: 62,  yield: 'relic fragments ×2 (90 cr each) + 180 cr data', yieldCr: 180, yieldCargo: 'relic fragment ×2' },
  { id: 'cryovane',  name: 'CRYOVANE',    kind: 'ice',               x: 134,  y: 562, r: 42,  yield: 'fuel cell',                yieldCr: 0,   yieldCargo: 'fuel cell' },
  { id: 'emberfall', name: 'EMBERFALL',   kind: 'lava',              x: 525,  y: 678, r: 78,  yield: 'magma cores',              yieldCr: 200, yieldCargo: 'magma cores' },
  { id: 'gloam',     name: 'GLOAM',       kind: 'grey cratered moon', x: 1010, y: 544, r: 42, yield: 'survey data',              yieldCr: 150, yieldCargo: 'survey data' },
];

export const SITES = [
  { id: 'derelict', name: "DERELICT 'MERCY OF TIDES'", x: 790, y: 450, kind: 'derelict', gain: '+340 cr data + 1 relic fragment', cr: 340 },
  { id: 'cache',    name: 'FUEL CACHE',                 x: 700, y: 420, kind: 'cache',    gain: '+22 fuel',                     cr: 0 },
  { id: 'relic',    name: 'ANCIENT RELIC',              x: 640, y: 200, kind: 'relic',    gain: 'burn rate −15%',               cr: 0 },
  { id: 'shards',   name: 'THE SHARDS',                 x: 520, y: 640, kind: 'hazard',   gain: 'asteroid belt — hull risk',     cr: 0 },
];

/** The Shards: an asteroid belt band across the lower third of the sector. */
export const SHARDS_BELT = { x0: 140, y0: 706, x1: 980, y1: 600, width: 46 };

export function worldById(id) {
  return WORLDS.find((w) => w.id === id) || null;
}

export function siteById(id) {
  return SITES.find((s) => s.id === id) || null;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

/** Fixed belt-rock positions (seeded, so the belt never changes between frames). */
export function beltRocks() {
  const rng = mulberry32(20261207);
  const rocks = [];
  for (let i = 0; i < 90; i += 1) {
    const t = rng();
    const x = SHARDS_BELT.x0 + (SHARDS_BELT.x1 - SHARDS_BELT.x0) * t;
    const y = SHARDS_BELT.y0 + (SHARDS_BELT.y1 - SHARDS_BELT.y0) * t + (rng() - 0.5) * SHARDS_BELT.width;
    rocks.push({ x, y, r: 1 + rng() * 2.6 });
  }
  return rocks;
}
