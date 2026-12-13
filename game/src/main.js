// Saffron Reach — game loop and wiring. Cast, wait, strike, fight,
// land, ledger, shop, sleep: the whole day on one pier.

import { speciesById, rarityStars } from './species-catalog.js';
import { SPOTS, spotById, baitById, phaseAt, DAY_END, CAST_MINUTES } from './spots-and-times.js';
import { makeRng, pickSpecies, rollWeightKg, planBite, castDepthFrom } from './fishing-simulation.js';
import { createFight, stepFight, tensionBand } from './tension-fight.js';
import { createLedger, addCatch, sellCreel, buyUpgrade, nextDay, creelCapacity } from './economy-and-shop.js';
import { drawBackdrop, drawPierAndFisher, drawLine, drawBobber, drawSplash, SURFACE_Y, VIEW_W, VIEW_H } from './scene-renderer.js';
import { drawFish } from './fish-renderer.js';
import { ledgerHtml, spotBaitHtml, shopHtml, almanacHtml, catchCardHtml, dayEndHtml, helpHtml } from './hud-and-panels.js';
import { stageScene } from './screenshot-scenes.js';
import { sfx, setMuted, isMuted } from './audio-synth.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const ledgerEl = document.getElementById('ledger');
const picksEl = document.getElementById('picks');
const messageEl = document.getElementById('message');
const panelEl = document.getElementById('panel');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const rng = shotName ? makeRng(20261213) : Math.random;

let state = createLedger();
const view = {
  spotId: 'reeds', baitId: 'worm', mode: 'ready', panel: null,
  message: 'Aim with the mouse, hold Space to charge your cast.',
  aimX: 640, power: 0, chargeDir: 1, bobberX: 640, dip: 0,
  castAnim: null, bitePlan: null, waitT: 0, nibbleIdx: 0, biteRing: 0,
  hooked: null, hookedKg: 0, fight: null, catchEntry: null,
  fishLeap: 0, shadowSpecies: null, castDepth: 0.5,
  shadows: [], particles: [], reelClickT: 0, lastPhase: 'calm',
};

function seedShadows() {
  view.shadows = [];
  for (let i = 0; i < 6; i++) {
    const sp = pickSpecies(rng, view.spotId, phaseAt(state.clock).id, 'worm', 0.4);
    view.shadows.push({
      species: sp, x: 380 + rng() * 440, y: SURFACE_Y + 62 + rng() * 170,
      dir: rng() < 0.5 ? -1 : 1, speed: 14 + rng() * 26, size: 44 + rng() * 46,
      phase: rng() * 9,
    });
  }
}
seedShadows();

// ---------- persistence (guarded; the game runs fine without it) ----------
function save() {
  if (shotName) return;
  try { localStorage.setItem('saffron-reach', JSON.stringify({ state, spotId: view.spotId, baitId: view.baitId })); } catch { /* private mode */ }
}
function load() {
  if (shotName || params.has('fresh')) return;
  try {
    const raw = localStorage.getItem('saffron-reach');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.state && data.state.gear) {
      state = data.state; view.spotId = data.spotId || 'reeds'; view.baitId = data.baitId || 'worm';
      view.message = 'Welcome back to the pier. Day ' + state.day + ' continues.';
      seedShadows();
    }
  } catch { /* corrupted save: start fresh */ }
}
load();

// ---------- HUD refresh ----------
function refreshHud() {
  ledgerEl.innerHTML = ledgerHtml(state, view);
  picksEl.innerHTML = spotBaitHtml(view, state.coins);
  messageEl.textContent = view.message;
}
function say(text) { view.message = text; messageEl.textContent = text; }

function openPanel(name) {
  view.panel = name;
  if (name === 'shop') panelEl.innerHTML = shopHtml(state);
  else if (name === 'almanac') panelEl.innerHTML = almanacHtml(state);
  else if (name === 'help') panelEl.innerHTML = helpHtml();
  else if (name === 'catch') panelEl.innerHTML = catchCardHtml(view.catchEntry, view.hooked);
  else if (name === 'dayend') panelEl.innerHTML = dayEndHtml(state);
  panelEl.classList.add('open');
  if (name === 'catch') {
    const c = document.getElementById('catch-fish');
    if (c) drawFish(c.getContext('2d'), view.hooked, 210, 78, 300, 1, 1.2);
  }
}
function closePanel() {
  view.panel = null;
  panelEl.classList.remove('open');
  panelEl.innerHTML = '';
  if (view.mode === 'catchcard') { view.mode = 'ready'; afterResolution(); }
  refreshHud();
}

// ---------- the fishing loop ----------
function laneCenter(t) { return 650 + Math.sin(t * 0.22) * 105; }

function startCharge() {
  if (view.panel) { if (view.panel === 'catch') closePanel(); return; }
  if (view.mode === 'ready') {
    if (state.creel.length >= creelCapacity(state.gear)) {
      say('Creel is full — sell at the ledger before casting again.');
      return;
    }
    view.mode = 'charging'; view.power = 0; view.chargeDir = 1;
    say('Charging… release in the bright feeding lane!');
  } else if (view.mode === 'waiting') {
    strikeEarly();
  } else if (view.mode === 'bite') {
    hookFish();
  }
}

function releaseCast() {
  if (view.mode !== 'charging') return;
  const bait = baitById(view.baitId);
  if (state.coins < bait.price) {
    view.baitId = 'worm';
    say('Not enough coins for ' + bait.name + ' — river worm it is.');
  } else if (bait.price > 0) {
    state.coins -= bait.price;
  }
  const t = performance.now() / 1000;
  const laneOffset = (view.aimX - laneCenter(t)) / 190;
  view.castDepth = castDepthFrom(view.power, laneOffset) * (0.7 + spotById(view.spotId).depth * 0.45);
  view.bobberX = Math.max(420, Math.min(832, 430 + (view.aimX - 430) * (0.45 + view.power * 0.62)));
  view.castAnim = { t: 0, fromX: 470, fromY: 250, toX: view.bobberX, toY: SURFACE_Y };
  view.mode = 'casting';
  state.clock += CAST_MINUTES;
  sfx.cast();
  say(view.castDepth > 0.72 ? 'A deep cast, right in the lane…' : 'Cast away. Watch the bobber, not the sky.');
  refreshHud(); save();
}

function beginWait() {
  view.mode = 'waiting';
  view.waitT = 0; view.nibbleIdx = 0; view.dip = 0;
  view.bitePlan = planBite(rng, view.baitId, state.weather);
  view.hooked = pickSpecies(rng, view.spotId, phaseAt(state.clock).id, view.baitId, view.castDepth);
  view.hookedKg = rollWeightKg(rng, view.hooked, view.castDepth, view.baitId);
  view.shadowSpecies = view.hooked;
  sfx.plip();
}

function strikeEarly() {
  // Striking at a nibble spooks the fish half the time.
  if (rng() < 0.55) {
    view.mode = 'ready';
    say('Too eager — that was only a nibble. The shadow melts away.');
    sfx.splash(false);
  } else {
    view.bitePlan.biteAt += 1.6;
    say('A nibble! Patience — wait for the ring and the shout.');
    sfx.nibble();
  }
}

function hookFish() {
  view.mode = 'fight';
  view.fight = createFight(view.hooked, view.hookedKg, state.gear);
  view.fishLeap = 0.65;
  view.lastPhase = 'calm';
  sfx.hook(); sfx.splash(true);
  say('Hooked! A ' + view.hooked.name + ' — reel in the calm, give line on the surge.');
}

function resolveFight() {
  const outcome = view.fight.outcome;
  if (outcome === 'landed') {
    view.catchEntry = addCatch(state, view.hooked, view.hookedKg);
    view.mode = 'catchcard';
    sfx.catchJingle(rarityStars(view.hooked));
    say('Landed: ' + view.hookedKg.toFixed(2) + ' kg ' + view.hooked.name + ', ' + view.catchEntry.value + ' coins of fish.');
    openPanel('catch');
  } else if (outcome === 'snapped') {
    view.mode = 'ready'; sfx.snap();
    say('SNAP. The line parted in the red. Braided line would have held.');
  } else {
    view.mode = 'ready'; sfx.splash(false);
    say('Slack line — the hook threw. Keep some tension on, always.');
  }
  view.fight = null;
  refreshHud(); save();
}

function afterResolution() {
  if (state.clock >= DAY_END && !view.panel) {
    if (state.creel.length) { /* day-end panel shows worth; sell on sleep */ }
    openPanel('dayend');
    sfx.dayEnd();
    say('22:00. The ledger closes for day ' + state.day + '.');
  } else {
    say('Aim with the mouse, hold Space to charge your cast.');
  }
  refreshHud();
}

// ---------- input ----------
const keys = {};
let pressHeld = false;
function pressDown() { if (!pressHeld) { pressHeld = true; startCharge(); } }
function pressUp() { pressHeld = false; releaseCast(); }

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pressDown(); }
  keys[e.key.toLowerCase()] = true;
  const spotIdx = ['1', '2', '3', '4'].indexOf(e.key);
  if (spotIdx >= 0 && view.mode === 'ready' && !view.panel) setSpot(SPOTS[spotIdx].id);
  if (e.key.toLowerCase() === 's' && !view.panel) openPanel('shop');
  if (e.key.toLowerCase() === 'l' && !view.panel) openPanel('almanac');
  if (e.key.toLowerCase() === 'm') toggleMute();
  if (e.key === 'Escape' && view.panel && view.panel !== 'dayend') closePanel();
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') pressUp();
  keys[e.key.toLowerCase()] = false;
});
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  view.aimX = Math.max(430, Math.min(832, (e.clientX - r.left) * (VIEW_W / r.width)));
});
canvas.addEventListener('mousedown', () => pressDown());
window.addEventListener('mouseup', () => pressUp());

function setSpot(id) {
  view.spotId = id;
  seedShadows();
  say(spotById(id).name + '. ' + spotById(id).note);
  refreshHud(); save();
}
function toggleMute() {
  setMuted(!isMuted());
  document.getElementById('mute-btn').textContent = isMuted() ? 'Sound off' : 'Sound on';
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  const action = btn.dataset.action;
  if (action === 'spot' && view.mode === 'ready' && !view.panel) setSpot(btn.dataset.id);
  else if (action === 'bait' && !view.panel) { view.baitId = btn.dataset.id; say(baitById(view.baitId).name + '. ' + baitById(view.baitId).note); refreshHud(); save(); }
  else if (action === 'sell') {
    const worth = sellCreel(state);
    if (worth > 0) { sfx.coin(); say('Sold the creel for ' + worth + ' coins. Day worth: ' + state.earnedToday + 'c banked.'); }
    if (view.panel === 'shop') openPanel('shop');
    refreshHud(); save();
  }
  else if (action === 'shop') openPanel('shop');
  else if (action === 'almanac') openPanel('almanac');
  else if (action === 'help') openPanel('help');
  else if (action === 'mute') toggleMute();
  else if (action === 'buy') {
    if (buyUpgrade(state, btn.dataset.id)) { sfx.buy(); say('Gear upgraded. The next cast will feel it.'); }
    openPanel('shop'); refreshHud(); save();
  }
  else if (action === 'close') closePanel();
  else if (action === 'nextday') {
    if (state.creel.length) sellCreel(state);
    state = nextDay(state, rng);
    closePanel(); seedShadows();
    say('Day ' + state.day + '. ' + state.contract.label + '. Dawn fish are feeding.');
    refreshHud(); save();
  }
  else if (action === 'restart') {
    state = createLedger(); view.mode = 'ready'; closePanel(); seedShadows();
    say('A fresh ledger, day 1. Aim, hold Space, cast.');
    refreshHud(); save();
  }
});

// ---------- update ----------
function update(dt, t) {
  if (shotName) return; // staged scenes hold their pose
  for (const sh of view.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    if (sh.x > 850) sh.dir = -1;
    if (sh.x < 360) sh.dir = 1;
    sh.y += Math.sin(t * 0.9 + sh.phase) * 6 * dt;
  }
  view.particles = view.particles.filter((p) => (p.life -= dt) > 0);
  if (view.panel) return;

  if (view.mode === 'charging') {
    view.power += view.chargeDir * dt * 0.85;
    if (view.power > 1) { view.power = 1; view.chargeDir = -1; }
    if (view.power < 0.08) { view.power = 0.08; view.chargeDir = 1; }
  } else if (view.mode === 'casting') {
    view.castAnim.t += dt * 1.7;
    if (view.castAnim.t >= 1) { view.castAnim = null; beginWait(); }
  } else if (view.mode === 'waiting') {
    view.waitT += dt;
    const plan = view.bitePlan;
    if (view.nibbleIdx < plan.nibbles.length && view.waitT >= plan.nibbles[view.nibbleIdx]) {
      view.nibbleIdx++; view.dip = 0.55; sfx.nibble();
      say('…a nibble. Not yet.');
    }
    view.dip = Math.max(0, view.dip - dt * 2.2);
    if (view.waitT >= plan.biteAt) {
      view.mode = 'bite'; view.biteRing = 1; view.dip = 1;
      sfx.bite();
      say('BITE! Strike now — Space!');
    }
  } else if (view.mode === 'bite') {
    view.biteRing -= dt / view.bitePlan.window;
    view.dip = 1;
    if (view.biteRing <= 0) {
      view.mode = 'ready'; view.dip = 0;
      say('Too slow — it spat the bait and told its friends.');
      afterResolution();
    }
  } else if (view.mode === 'fight' && view.fight) {
    const steer = (keys['a'] || keys['arrowleft']) ? -1 : (keys['d'] || keys['arrowright']) ? 1 : 0;
    stepFight(view.fight, dt, { reeling: pressHeld, steer });
    if (view.fight.phase === 'surge' && view.lastPhase !== 'surge') {
      sfx.surge();
      if (rng() < 0.65) view.fishLeap = 1;
      say('It surges ' + (view.fight.runDir > 0 ? 'right' : 'left') + ' — give line, steer ' + (view.fight.runDir > 0 ? 'left (A)' : 'right (D)') + '!');
    }
    if (view.fight.phase === 'calm' && view.lastPhase === 'surge') say('Calm water — reel, reel!');
    view.lastPhase = view.fight.phase;
    if (pressHeld) {
      view.reelClickT -= dt;
      if (view.reelClickT <= 0) { view.reelClickT = 0.09; sfx.reelClick(view.fight.tension); }
    }
    view.fishLeap = Math.max(0, view.fishLeap - dt * 0.9);
    if (view.fight.outcome !== 'fighting') resolveFight();
  }
}

// ---------- render ----------
function fishFightPos(t) {
  const f = view.fight;
  const x = 360 + f.distance * 430 + (f.phase === 'surge' ? f.runDir * 26 : 0);
  const leapY = Math.sin(Math.min(1, view.fishLeap) * Math.PI) * 128;
  const y = SURFACE_Y + 96 - leapY + Math.sin(t * 3.1) * 5;
  return { x, y, leaping: leapY > 26 };
}

function render(t) {
  const phase = phaseAt(state.clock);
  const spot = spotById(view.spotId);
  drawBackdrop(ctx, phase.id, spot, state.weather, t);

  // Feeding lane highlight while aiming.
  if (view.mode === 'ready' || view.mode === 'charging') {
    const lane = laneCenter(t);
    const grad = ctx.createRadialGradient(lane, SURFACE_Y + 6, 8, lane, SURFACE_Y + 6, 120);
    grad.addColorStop(0, 'rgba(247,217,160,0.5)');
    grad.addColorStop(1, 'rgba(247,217,160,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(lane, SURFACE_Y + 8, 122, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,0.95)';
    ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('FEEDING LANE', lane, SURFACE_Y - 16);
    // Aim marker.
    ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(view.aimX, SURFACE_Y + 4, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(view.aimX - 19, SURFACE_Y + 4); ctx.lineTo(view.aimX - 7, SURFACE_Y + 4);
    ctx.moveTo(view.aimX + 7, SURFACE_Y + 4); ctx.lineTo(view.aimX + 19, SURFACE_Y + 4);
    ctx.stroke();
  }

  // Underwater shadows.
  for (const sh of view.shadows) {
    const ghost = { ...sh.species, body: '#173f3d', belly: '#173f3d', fin: '#102f2c' };
    drawFish(ctx, ghost, sh.x, sh.y, sh.size, sh.dir, t * 2.4 + sh.phase, 0.4);
  }
  // The interested fish circling the bobber while waiting.
  if ((view.mode === 'waiting' || view.mode === 'bite') && view.shadowSpecies) {
    const circling = view.bobberX + Math.sin(t * 1.4) * 62;
    drawFish(ctx, view.shadowSpecies, circling, SURFACE_Y + 74 + Math.cos(t * 1.9) * 12,
      118, Math.cos(t * 1.4) > 0 ? 1 : -1, t * 3, 0.82);
  }

  const bend = view.mode === 'fight' && view.fight ? view.fight.tension * 0.95
    : view.mode === 'charging' ? view.power * 0.4 : 0.08;
  const lean = view.mode === 'fight' && view.fight ? view.fight.tension * 0.5 : 0;
  const tip = drawPierAndFisher(ctx, phase.id, bend, lean, t);

  if (view.mode === 'casting' && view.castAnim) {
    const a = view.castAnim;
    const x = a.fromX + (a.toX - a.fromX) * a.t;
    const y = a.fromY + (a.toY - a.fromY) * a.t - Math.sin(a.t * Math.PI) * 150;
    drawLine(ctx, tip, { x, y }, 0.25);
    drawBobber(ctx, x, y, 0, t);
  } else if (view.mode === 'waiting' || view.mode === 'bite') {
    const topY = drawBobber(ctx, view.bobberX, SURFACE_Y + 2, view.dip, t);
    drawLine(ctx, tip, { x: view.bobberX, y: topY }, 0.18);
    if (view.mode === 'bite') {
      const r = 26 + (1 - Math.max(0, view.biteRing)) * 10;
      ctx.strokeStyle = '#d93b2e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(view.bobberX, SURFACE_Y - 34, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0, view.biteRing) * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#d93b2e';
      ctx.font = 'bold 52px Georgia'; ctx.textAlign = 'center';
      ctx.fillText('!', view.bobberX, SURFACE_Y - 18);
      drawSplash(ctx, view.bobberX, SURFACE_Y, 0.8, t);
    }
  } else if (view.mode === 'fight' && view.fight) {
    const pos = fishFightPos(t);
    const size = 112 + Math.min(128, view.hookedKg * 22);
    drawLine(ctx, tip, { x: pos.x + size * 0.42, y: pos.y - 6 }, view.fight.tension);
    drawFish(ctx, view.hooked, pos.x, pos.y, size, view.fight.runDir, t * 7, 1);
    if (pos.leaping || view.fight.phase === 'surge') drawSplash(ctx, pos.x, SURFACE_Y, pos.leaping ? 1.15 : 0.7, t);
    drawFightHud(t);
  }

  if (view.mode === 'charging') drawPowerBar();
}

function drawPowerBar() {
  const x = 300, y = 56, w = 300, h = 22;
  ctx.fillStyle = 'rgba(38,34,24,0.85)';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 30, w + 20, 66, 9); ctx.fill();
  ctx.fillStyle = '#f7e8c3'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x, y - 9);
  ctx.fillStyle = '#574f3a'; ctx.fillRect(x, y, w, h);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fae6d'); grad.addColorStop(0.7, '#e8a13c'); grad.addColorStop(1, '#d93b2e');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w * view.power, h);
  ctx.strokeStyle = '#f7e8c3'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}

function drawFightHud(t) {
  const f = view.fight;
  const x = 26, y = 24, w = 430;
  ctx.fillStyle = 'rgba(38,34,24,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 108, 10); ctx.fill();
  ctx.strokeStyle = '#e8a13c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 108, 10); ctx.stroke();
  ctx.fillStyle = '#f7e8c3'; ctx.textAlign = 'left';
  ctx.font = 'bold 21px Georgia';
  ctx.fillText(view.hooked.name + ' · ' + view.hookedKg.toFixed(2) + ' kg', x + 16, y + 30);
  ctx.font = 'italic 14.5px Georgia'; ctx.fillStyle = '#d8c9a0';
  const call = f.phase === 'surge' ? 'SURGING ' + (f.runDir > 0 ? '→ give line, steer A' : '← give line, steer D')
    : f.phase === 'telegraph' ? 'It gathers itself…' : 'Calm — hold Space and reel!';
  ctx.fillText(call, x + 16, y + 52);
  // Tension gauge with slack/green/amber/red bands.
  const gx = x + 16, gy = y + 64, gw = w - 32, gh = 17;
  const bands = [[0, 0.12, '#7d94c4'], [0.12, 0.72, '#6da85c'], [0.72, 0.92, '#e8a13c'], [0.92, 1.08, '#d93b2e']];
  for (const [a, b, col] of bands) {
    ctx.fillStyle = col;
    ctx.fillRect(gx + (a / 1.08) * gw, gy, ((b - a) / 1.08) * gw, gh);
  }
  ctx.strokeStyle = '#f7e8c3'; ctx.lineWidth = 2; ctx.strokeRect(gx, gy, gw, gh);
  const nx = gx + Math.min(1, f.tension / 1.08) * gw;
  ctx.fillStyle = '#fff6dc';
  ctx.beginPath();
  ctx.moveTo(nx, gy - 6); ctx.lineTo(nx - 7, gy - 16); ctx.lineTo(nx + 7, gy - 16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 1.6, gy - 4, 3.2, gh + 8);
  ctx.font = 'bold 12.5px Georgia'; ctx.fillStyle = '#f7e8c3';
  ctx.fillText('TENSION · ' + tensionBand(f).toUpperCase(), gx, gy + gh + 16);
  ctx.textAlign = 'right';
  ctx.fillText('fish stamina ' + Math.round(f.stamina * 100) + '%', gx + gw, gy + gh + 16);
  ctx.textAlign = 'left';
}

// ---------- boot ----------
if (shotName) {
  stageScene(shotName, state, view);
  if (view.panel) openPanel(view.panel);
}
refreshHud();
if (view.panel && shotName !== 'shop' && shotName !== 'night') closePanel();
refreshHud();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = shotName ? 12.5 : now / 1000;
  update(dt, t);
  render(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for local playtesting; harmless in production.
window.__saffron = { get state() { return state; }, view, pressDown, pressUp, openPanel, closePanel };
