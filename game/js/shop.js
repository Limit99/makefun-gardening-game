// Sunglow Garden — the shop: seeds and one-time garden upgrades.
import { PLANTS, PLANT_ORDER } from './plants.js';

export const UPGRADES = [
  {
    id: 'bigcan', name: '🌊 Big Watering Can', cost: 25,
    blurb: 'Carry 12 pours instead of 6.',
    applies: (state) => { state.waterCapacity = 12; },
  },
  {
    id: 'fertilizer', name: '🌱 Fertilizer Sack', cost: 30,
    blurb: 'Next 5 plantings grow a day faster.',
    applies: (state) => { state.fertilizerLeft = (state.fertilizerLeft || 0) + 5; },
  },
  {
    id: 'scarecrow', name: '🎃 Scarecrow', cost: 35,
    blurb: 'Pests visit far less often.',
    applies: (state) => { state.hasScarecrow = true; },
  },
  {
    id: 'sprinkler', name: '💦 Sprinkler', cost: 45,
    blurb: 'Every dawn, all beds get a drink.',
    applies: (state) => { state.hasSprinkler = true; },
  },
  {
    id: 'extrarow', name: '🪴 Extra Bed Row', cost: 60,
    blurb: 'Unlock 5 more beds to plant in.',
    applies: (state) => { state.extraRow = true; },
  },
];

/** Seed shop rows: id, name, cost, owned count, in-season bonus marker. */
export function seedShopRows(state, seasonName, bonusCrop) {
  return PLANT_ORDER.map((id) => {
    const plant = PLANTS[id];
    return {
      id, name: plant.name, icon: plant.icon, cost: plant.seedCost,
      owned: state.seeds[id] || 0, bonus: bonusCrop === id,
    };
  });
}

/** Buy one seed. Returns true on success. */
export function buySeed(state, plantId) {
  const plant = PLANTS[plantId];
  if (!plant || state.coins < plant.seedCost) return false;
  state.coins -= plant.seedCost;
  state.seeds[plantId] = (state.seeds[plantId] || 0) + 1;
  return true;
}

/** Buy an upgrade once. Returns true on success. */
export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || state.coins < up.cost || state.upgradesOwned.includes(upgradeId)) return false;
  state.coins -= up.cost;
  state.upgradesOwned.push(upgradeId);
  up.applies(state);
  return true;
}

/** Sell everything in the basket. Returns coins earned. */
export function sellBasket(state, sellPriceOf) {
  let earned = 0;
  for (const [cropId, count] of Object.entries(state.basket)) {
    earned += sellPriceOf(cropId) * count;
  }
  state.basket = {};
  state.coins += earned;
  state.coinsEarned += earned;
  return earned;
}
