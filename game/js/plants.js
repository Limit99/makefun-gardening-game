// Sunglow Garden — the five original crops: growth time, prices, colours, stages.
export const PLANTS = {
  starturnip: {
    id: 'starturnip', name: 'Star Turnip', icon: '⭐', seedCost: 1, sellPrice: 4,
    growDays: 1, color: '#e9c46a', leaf: '#588157',
    blurb: 'Fast and humble — ready tomorrow.',
    stages: ['seed', 'sprout', 'leafy star', 'golden turnip'],
  },
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', icon: '🌻', seedCost: 2, sellPrice: 6,
    growDays: 2, color: '#ffb703', leaf: '#588157',
    blurb: 'A little sun that loves Summer.',
    stages: ['seed', 'sprout', 'green bud', 'golden bloom'],
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', icon: '🌙', seedCost: 5, sellPrice: 12,
    growDays: 3, color: '#9b5de5', leaf: '#4361ee',
    blurb: 'Ripens under Autumn moons — worth double then.',
    stages: ['seed', 'sprout', 'vine', 'glowing berries'],
  },
  emberchili: {
    id: 'emberchili', name: 'Ember Chili', icon: '🌶', seedCost: 9, sellPrice: 20,
    growDays: 4, color: '#e63946', leaf: '#2a9d8f',
    blurb: 'Slow, hot, and happiest in Winter frost.',
    stages: ['seed', 'sprout', 'bush', 'red embers'],
  },
  dewmelon: {
    id: 'dewmelon', name: 'Dewmelon', icon: '🍈', seedCost: 14, sellPrice: 32,
    growDays: 5, color: '#80ed99', leaf: '#386641',
    blurb: 'The big Spring prize — five days of patience.',
    stages: ['seed', 'sprout', 'sprawling vine', 'giant melon'],
  },
};

export const PLANT_ORDER = ['starturnip', 'sunpetal', 'moonberry', 'emberchili', 'dewmelon'];

/** Growth stage 0..3 for a crop planted `ageDays` ago (fertilizer speeds it). */
export function growthStage(plant, ageDays, fertilized) {
  const total = plant.growDays;
  const progress = (ageDays + (fertilized ? 1 : 0)) / total;
  if (progress <= 0) return 0;
  if (progress < 0.4) return 1;
  if (progress < 0.8) return 2;
  return 3;
}

/** True when the crop is ready to harvest. */
export function isMature(plant, ageDays, fertilized) {
  return growthStage(plant, ageDays, fertilized) >= 3;
}

/** Sell price, with the season bonus applied (x1.5, rounded) when in season. */
export function sellPriceOf(plant, seasonName, seasonBonusCrop) {
  const bonus = seasonBonusCrop === plant.id;
  return bonus ? Math.round(plant.sellPrice * 1.5) : plant.sellPrice;
}
