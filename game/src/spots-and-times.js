// Where and when you fish: four spots on the estuary, the day's five
// feeding phases, weather, and the bait box. Spot, time and bait all
// change which fish will even look at your hook.

export const SPOTS = [
  { id: 'reeds', name: 'Reed Flats', depth: 0.35, snag: 0.05,
    note: 'Shallow and kind. Dace, perch, and at first light, koi.',
    sky: ['#f7d9a0', '#f3e5c3'], water: ['#3e7d74', '#1f4d4a'], shore: 'reeds' },
  { id: 'mangrove', name: 'Mangrove Roots', depth: 0.55, snag: 0.16,
    note: 'Snappers ambush from the roots. Mind the snags.',
    sky: ['#f2c184', '#efe0bd'], water: ['#356b63', '#173f3d'], shore: 'mangrove' },
  { id: 'oyster', name: 'Oyster Beds', depth: 0.7, snag: 0.12,
    note: 'Hard bottom, painted trout, grumbling toadfish.',
    sky: ['#f6cf96', '#f1e3c0'], water: ['#2f6a72', '#173f49'], shore: 'oyster' },
  { id: 'channel', name: 'The Deep Channel', depth: 1.0, snag: 0.04,
    note: 'The river road. Catfish, sturgeon, things with prices.',
    sky: ['#eebd8a', '#ecd9b4'], water: ['#275d6b', '#102f3d'], shore: 'channel' },
];

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}

// The fishing day runs 06:00 to 22:00; each cast costs about
// thirty-five minutes, so dawn and dusk are short, precious windows.
export const DAY_START = 6 * 60;
export const DAY_END = 22 * 60;
export const CAST_MINUTES = 35;

export const PHASES = [
  { id: 'dawn', name: 'Dawn', from: 6 * 60, to: 8 * 60 },
  { id: 'morning', name: 'Morning', from: 8 * 60, to: 11 * 60 },
  { id: 'midday', name: 'Midday', from: 11 * 60, to: 16 * 60 },
  { id: 'dusk', name: 'Dusk', from: 16 * 60, to: 19 * 60 },
  { id: 'night', name: 'Night', from: 19 * 60, to: 22 * 60 },
];

export function phaseAt(clockMinutes) {
  return PHASES.find((p) => clockMinutes >= p.from && clockMinutes < p.to) || PHASES[PHASES.length - 1];
}

export function clockText(clockMinutes) {
  const h = Math.floor(clockMinutes / 60);
  const m = Math.floor(clockMinutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

export const WEATHERS = [
  { id: 'calm', name: 'Calm', biteSpeed: 1.0, tension: 1.0, note: 'Glass water. Fish see everything.' },
  { id: 'breeze', name: 'Breeze', biteSpeed: 1.2, tension: 1.08, note: 'A ripple hides your line. Bites come quicker.' },
  { id: 'squall', name: 'Rain squall', biteSpeed: 1.45, tension: 1.18, note: 'Rain stirs the feeders up. Hold on tight.' },
  { id: 'mist', name: 'River mist', biteSpeed: 0.85, tension: 0.95, note: 'Slow, soft, and the rare ones wander in.' },
];

export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) || WEATHERS[0];
}

// Bait changes both how fast a bite comes and how grand a fish bothers.
export const BAITS = [
  { id: 'worm', name: 'River Worm', price: 0, biteSpeed: 1.0, rarityPull: 0.0,
    note: 'Free from the mud bank. Honest, unglamorous.' },
  { id: 'shrimp', name: 'Brine Shrimp', price: 6, biteSpeed: 1.35, rarityPull: 0.55,
    note: '6 coins a cast. Snappers cannot leave it alone.' },
  { id: 'glow', name: 'Glow Lure', price: 14, biteSpeed: 1.15, rarityPull: 1.15,
    note: '14 coins a cast. A small false moon on your line.' },
];

export function baitById(id) {
  return BAITS.find((b) => b.id === id) || BAITS[0];
}
