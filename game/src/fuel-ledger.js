// fuel-ledger.js — the expedition's accounts: fuel, sols, credits, cargo, hull.
// Every figure printed anywhere in the game is computed from this one ledger.
export const FUEL_MAX = 60.0;
export const BURN_BASE = 0.030; // fuel per pixel flown
export const BURN_RELIC = 0.0255; // burn rate after the ancient relic recalibrates the nav
export const SCAN_COST = 2.0;
export const SCAN_RADIUS = 340;
export const RELIC_FRAGMENT_PRICE = 90; // credits per relic fragment (Vesk Hollow ×2 = 180)
export const SOL_MAX = 40;
export const CARGO_MAX = 6;
export const STORM_BURST_COST = 4.5;

export function createLedger() {
  return {
    fuel: FUEL_MAX,
    fuelMax: FUEL_MAX,
    burnRate: BURN_BASE,
    relicDiscount: false,
    hull: 100,
    credits: 0,
    cargo: [],
    cargoMax: CARGO_MAX,
    sol: 1,
    solMax: SOL_MAX,
    parts: 2,
    // running totals for the expedition ledger (the receipt frame)
    fuelBurned: 0,
    fuelCached: 0,
    fuelScan: 0, // fuel spent on pulse scans (part of fuelBurned)
    fuelDetour: 0, // fuel spent on the derelict detour (part of fuelBurned)
    fuelWasted: 0, // cache gain lost to the full-tank cap
    repairedSol: undefined,
    legs: [], // { from, to, cost }
    dataSold: 0,
    dataSurveys: 0, // data credits from surveyed worlds (600: 120+140+160+180)
    dataDerelict: 0, // data credits from the derelict (340) — dataSold = surveys + derelict
    relicCredits: 0,
    repairSpent: 0,
    sitesLogged: 0,
    discoveries: 0,
    worldsSurveyed: 0,
  };
}

/** Burn fuel for `px` pixels flown at the current rate; returns fuel actually spent. */
export function burnForDistance(ledger, px) {
  const cost = px * ledger.burnRate;
  const spent = Math.min(ledger.fuel, cost);
  ledger.fuel -= spent;
  ledger.fuelBurned += spent;
  return spent;
}

export function addFuel(ledger, amount) {
  const before = ledger.fuel;
  ledger.fuel = Math.min(ledger.fuelMax, ledger.fuel + amount);
  ledger.fuelCached += amount;
  // a gain past a full tank is wasted: record what the 60.0 cap cut off
  ledger.fuelWasted += Math.max(0, before + amount - ledger.fuelMax);
}

export function addCredits(ledger, amount, kind) {
  ledger.credits += amount;
  if (kind === 'data') ledger.dataSold += amount;
  if (kind === 'relic') ledger.relicCredits += amount;
}

export function addCargo(ledger, item) {
  if (ledger.cargo.length >= ledger.cargoMax) return false;
  ledger.cargo.push(item);
  return true;
}

export function applyRelicDiscount(ledger) {
  if (ledger.relicDiscount) return false;
  ledger.relicDiscount = true;
  ledger.burnRate = BURN_RELIC;
  return true;
}

export function fmtFuel(v) {
  return v.toFixed(1);
}

export function fmtCredits(v) {
  return v.toLocaleString('en-US');
}
