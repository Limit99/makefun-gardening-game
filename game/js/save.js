// Sunglow Garden — save & load via localStorage, guarded so a blocked
// store never breaks the game (hosted top-10 sites forbid cookies, not this).
const KEY = 'sunglow-garden-save-v1';

export function saveGame(state) {
  try {
    const snapshot = {
      day: state.day, coins: state.coins, seeds: state.seeds, basket: state.basket,
      plots: state.plots, waterLeft: state.waterLeft, waterCapacity: state.waterCapacity,
      upgradesOwned: state.upgradesOwned, coinsEarned: state.coinsEarned,
      harvested: state.harvested, hasScarecrow: state.hasScarecrow,
      hasSprinkler: state.hasSprinkler, extraRow: state.extraRow,
      fertilizerLeft: state.fertilizerLeft, weather: state.weather,
    };
    window.localStorage.setItem(KEY, JSON.stringify(snapshot));
    return true;
  } catch (e) {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function clearSave() {
  try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}
