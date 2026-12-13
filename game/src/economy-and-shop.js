// The ledger and the shop: every catch counted and priced, the creel
// sold for coins, coins turned into gear that visibly changes the
// cast, and a daily contract that gives the day a shape.

import { catchValue, lengthCm } from './species-catalog.js';
import { DAY_START, WEATHERS } from './spots-and-times.js';

export const MAX_GEAR = 5;

export const UPGRADES = [
  { id: 'rod', name: 'Split-Cane Rod', note: 'Absorbs surges; casts farther.',
    prices: [120, 260, 520, 950] },
  { id: 'line', name: 'Braided Line', note: 'Raises the snap ceiling.',
    prices: [90, 200, 420, 780] },
  { id: 'reel', name: 'Brass Reel', note: 'Winches calm fish home faster.',
    prices: [100, 230, 460, 860] },
  { id: 'creel', name: 'Woven Creel', note: 'Holds more fish before you must sell.',
    prices: [70, 160, 340, 640] },
];

export function creelCapacity(gear) {
  return 4 + gear.creel * 2;
}

export function createLedger() {
  return {
    day: 1,
    clock: DAY_START,
    weather: 'breeze',
    coins: 40,
    gear: { rod: 1, line: 1, reel: 1, creel: 1 },
    creel: [], // {speciesId, name, kg, cm, value, stars}
    log: [], // today's catches, newest last, sold or not
    caughtToday: 0,
    earnedToday: 0, // coins actually banked today
    contract: { target: 420, label: 'Earn 420 coins for the pier fund' },
    almanac: {}, // speciesId -> {count, bestKg}
    totalCaught: 0,
    totalEarned: 0,
    bestCatch: null,
  };
}

export function addCatch(state, species, kg) {
  const entry = {
    speciesId: species.id, name: species.name, kg,
    cm: lengthCm(species, kg), value: catchValue(species, kg),
    stars: species.rarity,
  };
  state.creel.push(entry);
  state.log.push(entry);
  state.caughtToday++;
  state.totalCaught++;
  const seen = state.almanac[species.id];
  entry.isNewSpecies = !seen;
  if (!seen || kg > seen.bestKg) state.almanac[species.id] = { count: (seen?.count || 0) + 1, bestKg: Math.max(kg, seen?.bestKg || 0) };
  else seen.count++;
  if (!state.bestCatch || entry.value > state.bestCatch.value) state.bestCatch = entry;
  return entry;
}

export function creelWorth(state) {
  return state.creel.reduce((sum, e) => sum + e.value, 0);
}

// What the day was worth so far: banked coins plus fish still in hand.
export function dayWorth(state) {
  return state.earnedToday + creelWorth(state);
}

export function sellCreel(state) {
  const worth = creelWorth(state);
  state.coins += worth;
  state.earnedToday += worth;
  state.totalEarned += worth;
  state.creel = [];
  return worth;
}

export function upgradePrice(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  const level = state.gear[id];
  if (!up || level >= MAX_GEAR) return null;
  return up.prices[level - 1];
}

export function buyUpgrade(state, id) {
  const price = upgradePrice(state, id);
  if (price === null || state.coins < price) return false;
  state.coins -= price;
  state.gear[id]++;
  return true;
}

export function contractMet(state) {
  return state.earnedToday >= state.contract.target;
}

export function contractProgress(state) {
  return Math.min(1, state.earnedToday / state.contract.target);
}

// Tomorrow: new weather, a steeper contract, yesterday's log filed away.
export function nextDay(state, rng) {
  const bonus = contractMet(state) ? 60 : 0;
  return {
    ...state,
    day: state.day + 1,
    clock: DAY_START,
    weather: WEATHERS[Math.floor(rng() * WEATHERS.length)].id,
    coins: state.coins + bonus,
    creel: [],
    log: [],
    caughtToday: 0,
    earnedToday: 0,
    contract: {
      target: 420 + state.day * 90,
      label: 'Earn ' + (420 + state.day * 90) + ' coins for the pier fund',
    },
  };
}
