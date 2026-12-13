// Deterministic staged states for the entry screenshots: real game
// state built through the same ledger/fight functions a player uses,
// frozen at the four moments that prove the game — a dusk fight with
// the ledger pricing the day, a dawn bite, the shop, a night trophy.

import { speciesById } from './species-catalog.js';
import { addCatch, sellCreel } from './economy-and-shop.js';
import { createFight } from './tension-fight.js';

function stockLedger(state, catches, sellFirst) {
  for (const [id, kg] of catches) addCatch(state, speciesById(id), kg);
  if (sellFirst > 0) {
    const keep = state.creel.splice(sellFirst);
    sellCreel(state);
    state.creel = keep;
  }
}

export function stageScene(name, state, view) {
  if (name === 'cover') {
    // Dusk at the mangroves, mid-fight with a saffron koi, day priced.
    state.day = 3; state.clock = 17 * 60 + 40; state.weather = 'breeze';
    state.coins = 214; state.gear = { rod: 2, line: 2, reel: 2, creel: 2 };
    state.contract = { target: 140, label: 'Earn 140 coins for the pier fund' };
    stockLedger(state, [
      ['silver-dace', 0.42], ['reed-perch', 1.18], ['mangrove-snapper', 2.35],
      ['mudskipper', 0.24], ['coral-trout', 2.9], ['mangrove-snapper', 1.72],
      ['reed-perch', 0.96],
    ], 4);
    view.spotId = 'mangrove'; view.baitId = 'shrimp';
    view.mode = 'fight';
    view.hooked = speciesById('saffron-koi'); view.hookedKg = 3.42;
    view.fight = createFight(view.hooked, view.hookedKg, state.gear);
    view.fight.phase = 'surge'; view.fight.runDir = 1;
    view.fight.tension = 0.78; view.fight.distance = 0.46; view.fight.stamina = 0.58;
    view.fishLeap = 0.52;
    view.message = 'It surges right — give line, steer left!';
  } else if (name === 'dawn') {
    // First light on the reed flats, the bite ring at full shout.
    state.day = 2; state.clock = 6 * 60 + 40; state.weather = 'mist';
    state.coins = 96; state.gear = { rod: 1, line: 1, reel: 2, creel: 1 };
    stockLedger(state, [['silver-dace', 0.38], ['reed-perch', 0.84]], 0);
    view.spotId = 'reeds'; view.baitId = 'worm';
    view.mode = 'bite';
    view.bobberX = 636; view.biteRing = 0.55;
    view.shadowSpecies = speciesById('saffron-koi');
    view.message = 'BITE! Strike now — Space!';
  } else if (name === 'shop') {
    // Midday at the oyster beds, shop open over a priced creel.
    state.day = 4; state.clock = 12 * 60 + 20; state.weather = 'calm';
    state.coins = 388; state.gear = { rod: 3, line: 2, reel: 2, creel: 2 };
    state.contract = { target: 170, label: 'Earn 170 coins for the pier fund' };
    stockLedger(state, [
      ['coral-trout', 3.15], ['oyster-toadfish', 1.9], ['channel-catfish', 4.6],
      ['silver-dace', 0.51], ['mangrove-snapper', 2.05], ['coral-trout', 1.44],
    ], 3);
    view.spotId = 'oyster'; view.baitId = 'shrimp';
    view.mode = 'ready'; view.panel = 'shop';
    view.message = 'Sell the creel, then the brass reel is yours.';
  } else if (name === 'night') {
    // Night in the deep channel, a moon mackerel on the catch card.
    state.day = 5; state.clock = 20 * 60 + 20; state.weather = 'calm';
    state.coins = 512; state.gear = { rod: 3, line: 3, reel: 3, creel: 2 };
    state.contract = { target: 200, label: 'Earn 200 coins for the pier fund' };
    stockLedger(state, [
      ['glass-eel', 0.72], ['channel-catfish', 5.9], ['mangrove-snapper', 2.6],
      ['saffron-koi', 2.85], ['silver-dace', 0.44],
    ], 3);
    view.spotId = 'channel'; view.baitId = 'glow';
    view.mode = 'catchcard'; view.panel = 'catch';
    view.hooked = speciesById('moon-mackerel'); view.hookedKg = 1.86;
    view.catchEntry = addCatch(state, view.hooked, view.hookedKg);
    view.message = 'The moon road pays out.';
  }
  return view;
}
