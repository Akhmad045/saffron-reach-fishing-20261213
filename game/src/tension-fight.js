// The fight: a reading game, not a mashing game. The fish alternates
// surging runs (telegraphed) with calm spells. Reel in the calm and
// the line comes home; reel into a surge and tension screams toward
// the snap. Give line to bleed tension, steer against the run to
// soften it, and never let it go fully slack or the hook throws.

export function createFight(species, kg, gear) {
  const strength = species.fight * (0.55 + kg / species.maxKg);
  return {
    species, kg, strength,
    distance: Math.min(1.05, 0.78 + strength * 0.3), // 1 = far out, 0 = at the pier
    tension: 0.35,
    stamina: 1,
    phase: 'calm', // calm | telegraph | surge
    phaseT: 0,
    phaseLength: 1.6,
    runDir: 1, // -1 runs left, +1 runs right
    redTime: 0, // sustained over-tension before the snap
    slackTime: 0, // sustained slack before the hook throws
    outcome: 'fighting', // fighting | landed | snapped | thrown
    gear,
    leaps: 0,
  };
}

const SNAP_AT = 1.0;
const RED_LIMIT = 0.85; // seconds pinned in the red before it parts
const SLACK_LIMIT = 1.6;

export function stepFight(f, dt, input) {
  if (f.outcome !== 'fighting') return f;
  const lineRating = 0.82 + f.gear.line * 0.16; // better line, higher ceiling
  const reelPower = 0.038 + f.gear.reel * 0.015;
  const rodGive = 0.75 + f.gear.rod * 0.14; // better rod absorbs surges

  f.phaseT += dt;
  if (f.phaseT >= f.phaseLength) {
    f.phaseT = 0;
    if (f.phase === 'calm') {
      f.phase = 'telegraph'; f.phaseLength = 0.55;
      f.runDir = Math.random() < 0.5 ? -1 : 1;
    } else if (f.phase === 'telegraph') {
      f.phase = 'surge'; f.phaseLength = 1.1 + f.strength * 0.7;
      if (Math.random() < 0.4) f.leaps++;
    } else {
      f.phase = 'calm'; f.phaseLength = 1.8 - Math.min(0.8, f.strength * 0.3) + f.stamina * 0.7;
    }
  }

  const steeringAgainst = input.steer === -f.runDir && f.phase === 'surge';
  const tired = 0.42 + 0.58 * f.stamina; // a tired fish surges weaker
  let pull = 0;
  if (f.phase === 'surge') pull = f.strength * 0.46 * tired * (steeringAgainst ? 0.55 : 1);
  else if (f.phase === 'telegraph') pull = f.strength * 0.1 * tired;
  else pull = f.strength * 0.045 * tired;

  if (input.reeling) {
    f.tension += (0.24 + pull * 1.05) * dt / rodGive;
    if (f.phase === 'calm') f.distance -= reelPower * dt * (1.75 - f.stamina * 0.85);
    else if (f.phase === 'telegraph') f.distance -= reelPower * 0.35 * dt;
    else f.distance += pull * 0.05 * dt; // surging fish takes line back
  } else {
    f.tension -= 0.55 * dt;
    if (f.phase === 'surge') f.distance += pull * 0.11 * dt;
  }
  f.tension += pull * dt * 0.3 / rodGive;
  f.tension = Math.max(0, Math.min(1.08, f.tension));

  // Stamina drains while tension sits in the honest green band.
  if (f.tension > 0.3 && f.tension < 0.82) f.stamina -= dt * 0.045 * (1.3 - f.strength * 0.35);
  f.stamina = Math.max(0.12, f.stamina);

  if (f.tension >= SNAP_AT * lineRating) f.redTime += dt; else f.redTime = Math.max(0, f.redTime - dt * 2);
  if (f.tension < 0.07 && f.phase !== 'calm') f.slackTime += dt; else f.slackTime = Math.max(0, f.slackTime - dt * 2);

  if (f.redTime > RED_LIMIT) f.outcome = 'snapped';
  else if (f.slackTime > SLACK_LIMIT) f.outcome = 'thrown';
  else if (f.distance <= 0.02) f.outcome = 'landed';
  f.distance = Math.max(0, Math.min(1, f.distance));
  return f;
}

// Where the gauge needle sits, and which band it is in, for the HUD.
export function tensionBand(f) {
  if (f.tension < 0.12) return 'slack';
  if (f.tension < 0.72) return 'green';
  if (f.tension < 0.92) return 'amber';
  return 'red';
}
