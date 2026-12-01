// Sunglow Garden — every tuning number in one place.
export const CONFIG = {
  gridCols: 5,
  gridRows: 4,
  startCoins: 30,
  seasonLengthDays: 7,
  seasonGoalCoins: 200,
  waterCapacityBase: 6,
  waterPerClick: 25,
  waterDrainSunny: 35,
  waterDrainCloudy: 22,
  waterDrainRainy: 0,
  wiltChanceUnwatered: 0.35,
  pestChancePerDay: 0.55,
  weedChancePerDay: 0.15,
  pestDamagePerDay: 1,
  fertilizerGrowthBonus: 1,
  sprinklerWater: 40,
  scarecrowPestReduction: 0.6,
  seasonNames: ['Summer', 'Autumn', 'Winter', 'Spring'],
  seasonIcons: { Summer: '☀', Autumn: '🍂', Winter: '❄', Spring: '🌸' },
  seasonBonusCrop: { Summer: 'sunpetal', Autumn: 'moonberry', Winter: 'emberchili', Spring: 'dewmelon' },
  weatherKinds: ['sunny', 'cloudy', 'rainy'],
  weatherLabels: { sunny: '☀ Clear skies', cloudy: '☁ Cloudy', rainy: '🌧 Rainy — beds stay wet' },
};

export const SEED_START = { sunpetal: 3, starturnip: 2, moonberry: 1, emberchili: 0, dewmelon: 0 };
