// Sunglow Garden — game loop, state, HUD, plot actions and the day cycle.
import { CONFIG, SEED_START } from './config.js';
import { PLANTS, PLANT_ORDER, growthStage, isMature, sellPriceOf } from './plants.js';
import { seasonForDay, dayInSeason, daysLeftInSeason, rollWeather, weatherLabel, bonusCropForSeason } from './seasons.js';
import { makePlot, plantSeed, waterPlot, harvestPlot, clearPlot, overnightPlot, pestAppearsTonight } from './soil.js';
import { pickPestPlot, countTrouble, pestTaunt } from './pests.js';
import { UPGRADES, seedShopRows, buySeed, buyUpgrade, sellBasket } from './shop.js';
import { renderGarden, plotRects, plotAtPoint } from './render.js';
import { bindInput, TOOLS } from './input.js';
import { saveGame, loadGame, clearSave } from './save.js';
import * as audio from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

function newState() {
  const plots = [];
  for (let i = 0; i < CONFIG.gridCols * 5; i++) plots.push(makePlot());
  return {
    day: 1,
    coins: CONFIG.startCoins,
    coinsEarned: 0,
    seeds: { ...SEED_START },
    basket: {},
    plots,
    waterLeft: CONFIG.waterCapacityBase,
    waterCapacity: CONFIG.waterCapacityBase,
    upgradesOwned: [],
    harvested: 0,
    hasScarecrow: false,
    hasSprinkler: false,
    extraRow: false,
    fertilizerLeft: 0,
    weather: 'sunny',
    selectedTool: 'plant',
    selectedSeed: 'sunpetal',
    hover: -1,
    over: false,
    log: '',
  };
}

let game = newState();
let rects = plotRects(canvas, 4);

// ---- HUD ----
const $ = (id) => document.getElementById(id);
const els = {
  coins: $('coins'), harvestCount: $('harvest-count'), gardenLevel: $('garden-level'),
  goalFill: $('goal-fill'), seasonName: $('season-name'), weather: $('weather'),
  calendar: $('calendar'), dayLabel: $('day-label'), goalLabel: $('goal-label'),
  toolList: $('tool-list'), seedList: $('seed-list'), shopList: $('shop-list'),
  basket: $('basket'), log: $('log'), toast: $('toast'), plotTip: $('plot-tip'),
  overlay: $('overlay'), overlayTitle: $('overlay-title'), overlayText: $('overlay-text'),
  overlayButton: $('overlay-button'),
};

function season() { return seasonForDay(game.day); }
function bonusCrop() { return bonusCropForSeason(season()); }
function priceOf(cropId) { return sellPriceOf(PLANTS[cropId], season(), bonusCrop()); }

function updateHUD() {
  els.coins.textContent = game.coins;
  els.harvestCount.textContent = game.harvested;
  els.gardenLevel.textContent = 1 + Math.floor(game.coinsEarned / 100);
  els.goalFill.style.width = `${Math.min(100, (game.coinsEarned / CONFIG.seasonGoalCoins) * 100)}%`;
  els.seasonName.textContent = `${CONFIG.seasonIcons[season()]} ${season()}`;
  els.weather.textContent = weatherLabel(game.weather);
  els.dayLabel.textContent = `Day ${dayInSeason(game.day)} of ${CONFIG.seasonLengthDays} · ${daysLeftInSeason(game.day)} left`;
  els.goalLabel.textContent = `Season goal: ${CONFIG.seasonGoalCoins} coins (${game.coinsEarned} earned)`;

  // calendar: 7 day cells, past / today / future
  els.calendar.innerHTML = '';
  for (let d = 1; d <= CONFIG.seasonLengthDays; d++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day' + (d < dayInSeason(game.day) ? ' done' : d === dayInSeason(game.day) ? ' today' : '');
    cell.textContent = `D${d}`;
    els.calendar.appendChild(cell);
  }

  // tools
  els.toolList.innerHTML = '';
  for (const tool of TOOLS) {
    const btn = document.createElement('button');
    btn.className = 'tool-btn' + (game.selectedTool === tool.id ? ' selected' : '');
    btn.innerHTML = `<span>${tool.name}</span><span class="key">${tool.key}</span>`;
    btn.addEventListener('click', () => selectTool(tool.id));
    els.toolList.appendChild(btn);
  }

  // seeds
  els.seedList.innerHTML = '';
  for (const row of seedShopRows(game, season(), bonusCrop())) {
    const btn = document.createElement('button');
    btn.className = 'seed-btn' + (game.selectedTool === 'plant' && game.selectedSeed === row.id ? ' selected' : '');
    btn.disabled = row.owned <= 0;
    btn.innerHTML = `<span>${row.icon} ${row.name}${row.bonus ? ' ★' : ''}</span><span>×${row.owned} · <span class="price">${row.cost}c</span></span>`;
    btn.title = `${PLANTS[row.id].blurb} Grows in ${PLANTS[row.id].growDays} day(s), sells for ${priceOf(row.id)}c${row.bonus ? ' (in season!)' : ''}.`;
    btn.addEventListener('click', () => {
      if (row.owned <= 0) { buySeed(game, row.id); }
      selectSeed(row.id);
    });
    els.seedList.appendChild(btn);
  }
  const buyHint = document.createElement('p');
  buyHint.className = 'hint';
  buyHint.textContent = 'Out of a seed? Buy more in the Shop (right). ★ = in season, sells for 50% more.';
  els.seedList.appendChild(buyHint);

  // shop: seeds + upgrades
  els.shopList.innerHTML = '';
  for (const row of seedShopRows(game, season(), bonusCrop())) {
    const btn = document.createElement('button');
    btn.className = 'shop-btn';
    btn.disabled = game.coins < row.cost;
    btn.innerHTML = `<span>${row.icon} ${row.name} seed</span><span class="price">${row.cost} 🪙</span>`;
    btn.addEventListener('click', () => {
      if (buySeed(game, row.id)) { audio.soundCoin(); setLog(`Bought a ${row.name} seed.`); }
      refresh();
    });
    els.shopList.appendChild(btn);
  }
  for (const up of UPGRADES) {
    const owned = game.upgradesOwned.includes(up.id);
    const btn = document.createElement('button');
    btn.className = 'shop-btn';
    btn.disabled = owned || game.coins < up.cost;
    btn.innerHTML = `<span>${owned ? '✓ ' : ''}${up.name}</span><span class="price">${owned ? 'owned' : up.cost + ' 🪙'}</span>`;
    btn.title = up.blurb;
    btn.addEventListener('click', () => {
      if (buyUpgrade(game, up.id)) { audio.soundCoin(); setLog(`Bought ${up.name}! ${up.blurb}`); }
      refresh();
    });
    els.shopList.appendChild(btn);
  }

  // basket
  const entries = Object.entries(game.basket);
  if (entries.length === 0) {
    els.basket.innerHTML = '<span class="empty">Nothing harvested yet — ripe crops glow gold. Click them with the basket!</span>';
  } else {
    els.basket.innerHTML = entries.map(([id, n]) => {
      const p = PLANTS[id];
      return `<div>${p.icon} ${p.name} ×${n} — ${priceOf(id)}c each</div>`;
    }).join('');
  }
}

function setLog(text) {
  game.log = text;
  els.log.textContent = text;
}

let toastTimer = null;
function showToast(text) {
  els.toast.textContent = text;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1800);
}

function refresh() {
  updateHUD();
  saveGame(game);
}

// ---- actions ----
function selectTool(id) {
  game.selectedTool = id;
  if (id === 'plant' && !game.selectedSeed) game.selectedSeed = 'sunpetal';
  refresh();
}

function selectSeed(id) {
  game.selectedSeed = id;
  game.selectedTool = 'plant';
  refresh();
}

function plotTipText(index) {
  const plot = game.plots[index];
  if (!plot.cropId) {
    if (plot.weed) return 'Weeds! Use the Clear tool (X) to pull them.';
    return 'Empty bed — plant a seed here.';
  }
  const plant = PLANTS[plot.cropId];
  const stage = growthStage(plant, plot.ageDays, plot.fertilized);
  let text = `${plant.icon} ${plant.name} — ${plant.stages[stage]} (day ${plot.ageDays}/${plant.growDays}) · water ${plot.water}%`;
  if (stage >= 3) text += ` — READY! Harvest for ${priceOf(plot.cropId)}c.`;
  if (plot.wilted) text += ' · WILTED — water it now!';
  if (plot.pest) text += ' · 🐛 PEST — clear it before it eats growth!';
  if (plot.weed) text += ' · 🌿 weeds slow growth — clear them.';
  return text;
}

function onPlotClick(index) {
  if (game.over || index < 0) return;
  const plot = game.plots[index];
  const tool = game.selectedTool;

  if (tool === 'plant') {
    const id = game.selectedSeed;
    if (!id) { setLog('Pick a seed first.'); audio.soundError(); return; }
    if ((game.seeds[id] || 0) <= 0) {
      setLog(`Out of ${PLANTS[id].name} seeds — buy more in the Shop.`);
      audio.soundError();
      return;
    }
    if (plot.cropId) { setLog('That bed is already planted.'); audio.soundError(); return; }
    if (plot.weed) { setLog('Pull the weeds first (Clear tool).'); audio.soundError(); return; }
    const fertilized = game.fertilizerLeft > 0;
    plantSeed(plot, id);
    if (fertilized) { plot.fertilized = true; game.fertilizerLeft -= 1; }
    game.seeds[id] -= 1;
    audio.soundPlant();
    setLog(`Planted ${PLANTS[id].name}. Water it so it grows!`);
    showToast(`🌱 ${PLANTS[id].name} planted`);
  } else if (tool === 'water') {
    if (game.waterLeft <= 0) { setLog('The can is empty — end the day to refill it.'); audio.soundError(); return; }
    const added = waterPlot(plot, CONFIG.waterPerClick);
    if (added <= 0) { setLog('That bed is already soaked.'); return; }
    game.waterLeft -= 1;
    audio.soundWater();
    setLog(`Watered a bed (+${added}%). ${game.waterLeft} pours left in the can.`);
  } else if (tool === 'harvest') {
    if (!plot.cropId) { setLog('Nothing to harvest here.'); return; }
    const plant = PLANTS[plot.cropId];
    if (!isMature(plant, plot.ageDays, plot.fertilized)) {
      setLog(`${plant.name} is not ripe yet — ${plant.stages[growthStage(plant, plot.ageDays, plot.fertilized)]}.`);
      audio.soundError();
      return;
    }
    const id = harvestPlot(plot);
    game.basket[id] = (game.basket[id] || 0) + 1;
    game.harvested += 1;
    audio.soundHarvest();
    setLog(`Harvested ${plant.name}! Sell it for ${priceOf(id)}c (S).`);
    showToast(`🧺 +1 ${plant.name}`);
  } else if (tool === 'clear') {
    const cleared = clearPlot(plot);
    if (!cleared.weed && !cleared.pest) { setLog('Nothing to clear here.'); return; }
    audio.soundPlant();
    setLog(cleared.pest ? 'Pest chased off! The crop can breathe again.' : 'Weeds pulled. The bed is clean.');
  }
  refresh();
}

function onCanvasPoint(x, y) {
  const index = plotAtPoint(canvas, rects, x, y);
  if (index >= 0) onPlotClick(index);
}

function onCanvasHover(x, y) {
  const index = x < 0 ? -1 : plotAtPoint(canvas, rects, x, y);
  game.hover = index;
  if (index >= 0) {
    els.plotTip.textContent = plotTipText(index);
    els.plotTip.classList.remove('hidden');
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / canvas.width;
    const tipX = Math.min(rect.width - 270, (x + 14) * scaleX);
    const tipY = Math.min(rect.height - 60, (y + 14) * (rect.height / canvas.height));
    els.plotTip.style.left = `${tipX}px`;
    els.plotTip.style.top = `${tipY}px`;
  } else {
    els.plotTip.classList.add('hidden');
  }
}

function endDay() {
  if (game.over) return;
  const events = [];
  // sprinkler waters every bed at dawn
  if (game.hasSprinkler) {
    for (const plot of game.plots) plot.water = Math.min(100, plot.water + CONFIG.sprinklerWater);
    events.push('The sprinkler watered every bed.');
  }
  for (const plot of game.plots) {
    const ev = overnightPlot(plot, game.weather, Math.random, game.hasScarecrow);
    if (ev && !events.includes(ev)) events.push(ev);
  }
  // a pest may move in tonight
  if (pestAppearsTonight(Math.random, game.hasScarecrow)) {
    const idx = pickPestPlot(game.plots, Math.random);
    if (idx >= 0) {
      game.plots[idx].pest = true;
      events.push(pestTaunt());
      audio.soundPest();
    }
  }
  game.day += 1;
  game.weather = rollWeather(Math.random);
  game.waterLeft = game.waterCapacity;
  audio.soundDay();

  const trouble = countTrouble(game.plots);
  const ripe = game.plots.filter((p) => p.cropId && isMature(PLANTS[p.cropId], p.ageDays, p.fertilized)).length;
  let summary = `Day ${game.day} — ${season()} · ${weatherLabel(game.weather)}. ${ripe} crop(s) ripe.`;
  if (trouble.pests) summary += ` ${trouble.pests} pest(s) in the beds!`;
  if (events.length) summary += ' ' + events.join(' ');
  setLog(summary);

  if (dayInSeason(game.day) === 1 && game.day > 1) {
    // a new season begins: report the season goal
    const met = game.coinsEarned >= CONFIG.seasonGoalCoins;
    showOverlay(
      met ? '🌻 Season Complete!' : '🍂 A New Season',
      met
        ? `You earned ${game.coinsEarned} coins — past the ${CONFIG.seasonGoalCoins}-coin season goal! The garden levels up and a new season begins. Keep growing!`
        : `You earned ${game.coinsEarned} of ${CONFIG.seasonGoalCoins} coins this season. A new season begins — ${bonusCropForSeason(season()) === 'sunpetal' ? 'Sunpetal' : PLANTS[bonusCropForSeason(season())].name} is in season now and sells for 50% more!`,
    );
    game.coinsEarned = 0;
  }
  refresh();
}

function sellAll() {
  const entries = Object.entries(game.basket);
  if (entries.length === 0) { setLog('Your basket is empty — harvest a ripe crop first.'); audio.soundError(); return; }
  const earned = sellBasket(game, priceOf);
  audio.soundCoin();
  setLog(`Sold the whole harvest for ${earned} coins!`);
  showToast(`💰 +${earned} coins`);
  if (game.coinsEarned >= CONFIG.seasonGoalCoins) {
    showToast(`🎉 Season goal reached: ${game.coinsEarned}/${CONFIG.seasonGoalCoins} coins!`);
  }
  refresh();
}

function showOverlay(title, text) {
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlay.classList.remove('hidden');
}

function hideOverlay() {
  els.overlay.classList.add('hidden');
}

function restart() {
  clearSave();
  game = newState();
  hideOverlay();
  setLog('A fresh garden! Pick a seed and plant your first bed.');
  refresh();
}

// ---- wiring ----
bindInput(canvas, {
  onCanvasPoint,
  onCanvasHover,
  onTool: selectTool,
  onSeed: selectSeed,
  onEndDay: endDay,
  onSellAll: sellAll,
  onMute: () => {
    audio.setMuted(!audio.isMuted());
    $('mute').textContent = audio.isMuted() ? '🔇 Sound off' : '🔊 Sound on';
  },
  onRestart: restart,
});
$('end-day').addEventListener('click', endDay);
$('sell-all').addEventListener('click', sellAll);
$('restart').addEventListener('click', restart);
$('mute').addEventListener('click', () => {
  audio.setMuted(!audio.isMuted());
  $('mute').textContent = audio.isMuted() ? '🔇 Sound off' : '🔊 Sound on';
});
els.overlayButton.addEventListener('click', hideOverlay);

// ---- screenshot scenes ----
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  game = stageShot(shot, newState, Math.random);
  setLog(`Scene: ${shot} — a real render of Sunglow Garden.`);
}

// ---- restore a saved garden on a plain load ----
if (!shot) {
  const saved = loadGame();
  if (saved && saved.plots && saved.plots.length >= 20) {
    Object.assign(game, saved);
    setLog('Welcome back! Your garden was saved.');
  }
}

// ---- main loop ----
function frame() {
  const rows = game.extraRow ? 5 : 4;
  rects = renderGarden(ctx, canvas, game, game.hover, game.selectedTool, game.selectedSeed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
refresh();

// Expose the game for playtesting (same realm as the page's own module).
window.__sunglow = {
  get game() { return game; },
  newState,
  endDay,
  sellAll,
  selectSeed,
  selectTool,
  onPlotClick,
  plotRects: () => rects,
};
