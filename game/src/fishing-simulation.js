// The unseen half of fishing: which fish finds your bait, how it
// nibbles before it commits, and how big the specimen runs.
// Pure and seeded, so tests and screenshot scenes are reproducible.

import { SPECIES } from './species-catalog.js';
import { baitById, weatherById } from './spots-and-times.js';

// Small deterministic RNG (mulberry32) for tests and staged scenes.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Weight of one species for this cast: it must live at the spot; being
// out of its feeding phase nearly silences it; rarity is suppressed
// unless bait and cast depth argue for a grander fish.
export function speciesWeight(species, spotId, phaseId, baitId, castDepth) {
  if (!species.spots.includes(spotId)) return 0;
  const bait = baitById(baitId);
  let w = Math.pow(0.42, species.rarity - 1);
  if (!species.times.includes(phaseId)) w *= 0.03;
  w *= 1 + bait.rarityPull * (species.rarity - 1) * 0.85;
  w *= 1 + castDepth * (species.rarity - 1) * 0.45;
  return w;
}

export function pickSpecies(rng, spotId, phaseId, baitId, castDepth) {
  const weights = SPECIES.map((s) => speciesWeight(s, spotId, phaseId, baitId, castDepth));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

// Specimen size skews small; a deep cast and fine bait shift it up.
export function rollWeightKg(rng, species, castDepth, baitId) {
  const bait = baitById(baitId);
  const skew = Math.pow(rng(), 1.7 - castDepth * 0.5 - bait.rarityPull * 0.25);
  const kg = species.minKg + (species.maxKg - species.minKg) * Math.min(1, skew);
  return Math.round(kg * 100) / 100;
}

// The bite plan: a wait, some teasing nibbles that are NOT the bite,
// then the real take and the window you have to strike in.
export function planBite(rng, baitId, weatherId) {
  const speed = baitById(baitId).biteSpeed * weatherById(weatherId).biteSpeed;
  const wait = (2.6 + rng() * 4.5) / speed;
  const nibbleCount = 1 + Math.floor(rng() * 3);
  const nibbles = [];
  for (let i = 0; i < nibbleCount; i++) nibbles.push(wait * (0.25 + 0.65 * rng()));
  nibbles.sort((a, b) => a - b);
  return { biteAt: wait, nibbles, window: 0.75 + rng() * 0.45 };
}

// Cast quality from charge power and aim: landing in the bright
// "feeding lane" deepens the cast and sweetens the pick.
export function castDepthFrom(power, laneOffset) {
  const lane = Math.max(0, 1 - Math.abs(laneOffset));
  return Math.min(1, Math.max(0.05, power * 0.65 + lane * 0.45));
}
