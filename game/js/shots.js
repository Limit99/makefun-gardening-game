// Sunglow Garden — screenshot scenes (?shot=cover|harvest|pest|shop&seed=…).
// Each scene stages a real game state through the same code the player uses,
// so screenshots are true renders of the game, not composites.
import { plantSeed, waterPlot } from './soil.js';
import { PLANTS } from './plants.js';

/** Stage a scene into a fresh state object. Returns the state to use. */
export function stageShot(shot, newState, random) {
  const state = newState();
  const plots = state.plots;

  function plantAt(index, cropId, ageDays, water) {
    plantSeed(plots[index], cropId);
    plots[index].ageDays = ageDays;
    plots[index].water = water;
  }

  if (shot === 'cover') {
    // A full garden: crops at every stage, can in hand, seeds + basket + calendar.
    plantAt(0, 'starturnip', 1, 80);
    plantAt(1, 'sunpetal', 0, 70);
    plantAt(2, 'sunpetal', 1, 60);
    plantAt(3, 'sunpetal', 2, 55);
    plantAt(4, 'moonberry', 2, 65);
    plantAt(5, 'moonberry', 3, 50);
    plantAt(6, 'emberchili', 1, 75);
    plantAt(7, 'emberchili', 3, 45);
    plantAt(8, 'dewmelon', 2, 70);
    plantAt(9, 'dewmelon', 4, 40);
    plantAt(10, 'starturnip', 1, 85);
    plantAt(11, 'sunpetal', 2, 60);
    plots[12].weed = true;
    plantAt(13, 'moonberry', 1, 55);
    plantAt(14, 'emberchili', 4, 35);
    plots[15].water = 90;
    plantAt(16, 'dewmelon', 1, 80);
    plantAt(17, 'sunpetal', 0, 70);
    plantAt(18, 'starturnip', 1, 60);
    plantAt(19, 'moonberry', 3, 45);
    state.day = 4;
    state.weather = 'sunny';
    state.coins = 86;
    state.coinsEarned = 86;
    state.seeds = { sunpetal: 4, starturnip: 3, moonberry: 2, emberchili: 1, dewmelon: 1 };
    state.basket = { sunpetal: 3, starturnip: 2 };
    state.harvested = 5;
    state.selectedTool = 'water';
    state.waterLeft = 4;
  } else if (shot === 'harvest') {
    // A big harvest morning: many mature crops glowing, full basket.
    for (let i = 0; i < 20; i++) {
      const ids = ['sunpetal', 'moonberry', 'starturnip', 'emberchili', 'dewmelon'];
      const id = ids[i % ids.length];
      const plant = PLANTS[id];
      plantAt(i, id, plant.growDays, 30 + (i % 4) * 15);
    }
    state.day = 6;
    state.weather = 'cloudy';
    state.coins = 142;
    state.coinsEarned = 142;
    state.seeds = { sunpetal: 2, starturnip: 1, moonberry: 1, emberchili: 0, dewmelon: 0 };
    state.basket = { sunpetal: 5, moonberry: 3, emberchili: 2, dewmelon: 1, starturnip: 4 };
    state.harvested = 15;
    state.selectedTool = 'harvest';
  } else if (shot === 'pest') {
    // Trouble in the beds: pests, weeds and one wilted crop to rescue.
    plantAt(0, 'sunpetal', 2, 60);
    plantAt(1, 'moonberry', 2, 55);
    plantAt(2, 'emberchili', 3, 40);
    plantAt(3, 'dewmelon', 4, 30);
    plantAt(4, 'sunpetal', 1, 65);
    plantAt(5, 'starturnip', 1, 70);
    plantAt(6, 'moonberry', 3, 45);
    plantAt(7, 'sunpetal', 2, 50);
    plots[1].pest = true;
    plots[6].pest = true;
    plots[3].pest = true;
    plots[8].weed = true;
    plots[9].weed = true;
    plots[2].wilted = true;
    plots[2].water = 0;
    state.day = 5;
    state.weather = 'rainy';
    state.coins = 64;
    state.coinsEarned = 64;
    state.seeds = { sunpetal: 3, starturnip: 2, moonberry: 1, emberchili: 1, dewmelon: 0 };
    state.basket = { sunpetal: 2 };
    state.harvested = 8;
    state.selectedTool = 'clear';
  } else if (shot === 'shop') {
    // Late season: rich garden, upgrades bought, sprinkler + scarecrow in play.
    plantAt(0, 'dewmelon', 5, 80);
    plantAt(1, 'dewmelon', 4, 75);
    plantAt(2, 'emberchili', 4, 70);
    plantAt(3, 'moonberry', 3, 65);
    plantAt(4, 'sunpetal', 2, 60);
    plantAt(5, 'sunpetal', 2, 60);
    plantAt(6, 'moonberry', 2, 55);
    plantAt(7, 'emberchili', 2, 50);
    plantAt(8, 'starturnip', 1, 85);
    plantAt(9, 'dewmelon', 3, 70);
    state.day = 7;
    state.weather = 'sunny';
    state.coins = 178;
    state.coinsEarned = 178;
    state.seeds = { sunpetal: 5, starturnip: 4, moonberry: 3, emberchili: 2, dewmelon: 2 };
    state.basket = { dewmelon: 2, emberchili: 3, moonberry: 2 };
    state.harvested = 22;
    state.hasScarecrow = true;
    state.hasSprinkler = true;
    state.upgradesOwned = ['scarecrow', 'sprinkler', 'bigcan'];
    state.waterCapacity = 12;
    state.waterLeft = 9;
    state.selectedTool = 'water';
  }
  return state;
}
