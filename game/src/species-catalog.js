// The twelve fish of Saffron Reach: where they live, when they feed,
// how hard they fight, and what the ledger pays for them.

export const SPECIES = [
  { id: 'silver-dace', name: 'Silver Dace', latin: 'the quick coin',
    spots: ['reeds', 'mangrove', 'oyster', 'channel'],
    times: ['dawn', 'morning', 'midday', 'dusk'],
    minKg: 0.12, maxKg: 0.7, valuePerKg: 14, fight: 0.35, rarity: 1,
    body: '#cfd8d3', belly: '#f4ecd8', fin: '#8fb3a8', pattern: 'plain',
    blurb: 'Flashes like a dropped coin under the reeds.' },
  { id: 'reed-perch', name: 'Reed Perch', latin: 'the striped sentry',
    spots: ['reeds', 'mangrove'],
    times: ['dawn', 'morning', 'dusk'],
    minKg: 0.3, maxKg: 1.6, valuePerKg: 22, fight: 0.55, rarity: 1,
    body: '#7fae6d', belly: '#e9e4b8', fin: '#d97b4f', pattern: 'stripes',
    blurb: 'Guards one reed stem all its life, and fights like it.' },
  { id: 'mudskipper', name: 'Mudskipper', latin: 'the walking joke',
    spots: ['mangrove', 'reeds'],
    times: ['morning', 'midday'],
    minKg: 0.08, maxKg: 0.35, valuePerKg: 30, fight: 0.3, rarity: 2,
    body: '#9a7b55', belly: '#e6d3ae', fin: '#5d7d6a', pattern: 'spots',
    blurb: 'Half fish, half frog, entirely pleased with itself.' },
  { id: 'mangrove-snapper', name: 'Mangrove Snapper', latin: 'the root thief',
    spots: ['mangrove', 'oyster'],
    times: ['dawn', 'dusk', 'night'],
    minKg: 0.6, maxKg: 3.4, valuePerKg: 34, fight: 0.9, rarity: 2,
    body: '#c96f4a', belly: '#f0d9b0', fin: '#8a3b2e', pattern: 'plain',
    blurb: 'Runs for the roots the instant it feels the hook.' },
  { id: 'oyster-toadfish', name: 'Oyster Toadfish', latin: 'the grumbling stone',
    spots: ['oyster'],
    times: ['midday', 'dusk', 'night'],
    minKg: 0.5, maxKg: 2.6, valuePerKg: 26, fight: 0.7, rarity: 2,
    body: '#6d6a52', belly: '#d8cfae', fin: '#494734', pattern: 'spots',
    blurb: 'Looks like the oyster bed grew a opinion.' },
  { id: 'glass-eel', name: 'Glass Eel', latin: 'the clear ribbon',
    spots: ['channel', 'mangrove'],
    times: ['dusk', 'night'],
    minKg: 0.2, maxKg: 1.1, valuePerKg: 58, fight: 0.6, rarity: 3,
    body: '#bfe3dd', belly: '#eef7ee', fin: '#7fb8ad', pattern: 'eel',
    blurb: 'You see the river through it, then it is gone.' },
  { id: 'channel-catfish', name: 'Channel Catfish', latin: 'the deep landlord',
    spots: ['channel', 'oyster'],
    times: ['morning', 'midday', 'dusk', 'night'],
    minKg: 1.2, maxKg: 7.5, valuePerKg: 24, fight: 1.25, rarity: 2,
    body: '#5d6e7e', belly: '#cfd6cf', fin: '#3d4a57', pattern: 'whiskers',
    blurb: 'Pays no rent and collects it from everyone else.' },
  { id: 'coral-trout', name: 'Coral Trout', latin: 'the painted hunter',
    spots: ['oyster', 'channel'],
    times: ['dawn', 'morning', 'midday'],
    minKg: 0.8, maxKg: 4.2, valuePerKg: 46, fight: 1.0, rarity: 3,
    body: '#d96a57', belly: '#f6ddba', fin: '#a83e35', pattern: 'spots',
    blurb: 'Every spot is a different sunset.' },
  { id: 'moon-mackerel', name: 'Moon Mackerel', latin: 'the night courier',
    spots: ['channel'],
    times: ['night'],
    minKg: 0.5, maxKg: 2.2, valuePerKg: 64, fight: 1.1, rarity: 4,
    body: '#7d94c4', belly: '#e8ecf6', fin: '#44598c', pattern: 'stripes',
    blurb: 'Only runs when the moon lays its road on the water.' },
  { id: 'saffron-koi', name: 'Saffron Koi', latin: 'the reach namesake',
    spots: ['reeds', 'mangrove'],
    times: ['dawn', 'dusk'],
    minKg: 0.9, maxKg: 5.0, valuePerKg: 92, fight: 1.35, rarity: 4,
    body: '#e8a13c', belly: '#fbe8c0', fin: '#c96a2e', pattern: 'koi',
    blurb: 'The whole estuary is named for the colour of this fish.' },
  { id: 'pearl-sturgeon', name: 'Pearl Sturgeon', latin: 'the slow fortune',
    spots: ['channel'],
    times: ['dawn', 'night'],
    minKg: 3.0, maxKg: 14.0, valuePerKg: 78, fight: 1.7, rarity: 5,
    body: '#8d99a6', belly: '#e6e2d2', fin: '#5a6672', pattern: 'plates',
    blurb: 'Older than the pier. The ledger holds its breath.' },
  { id: 'gilded-arowana', name: 'Gilded Arowana', latin: 'the living ingot',
    spots: ['mangrove', 'channel'],
    times: ['dawn', 'dusk', 'night'],
    minKg: 1.5, maxKg: 6.5, valuePerKg: 150, fight: 1.9, rarity: 5,
    body: '#e3b83e', belly: '#f9ecc4', fin: '#b57f22', pattern: 'scales',
    blurb: 'Gold that swims. One catch can retire a rod.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// A specimen's length follows its weight, roughly cube-root scaled.
export function lengthCm(species, kg) {
  const maxLen = 30 + 18 * Math.cbrt(species.maxKg);
  return Math.max(12, Math.round(maxLen * Math.cbrt(kg / species.maxKg)));
}

// The ledger pays by weight, with a trophy bonus near the species' max.
export function catchValue(species, kg) {
  const trophy = 1 + 0.9 * Math.max(0, (kg - species.maxKg * 0.75) / (species.maxKg * 0.25));
  return Math.max(1, Math.round(kg * species.valuePerKg * 0.42 * trophy));
}

export function rarityStars(species) {
  return species.rarity;
}

export function rarityWord(species) {
  return ['', 'common', 'uncommon', 'rare', 'very rare', 'legendary'][species.rarity];
}
