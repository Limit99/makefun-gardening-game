// Sunglow Garden — seasons, the day calendar and weather.
import { CONFIG } from './config.js';

export function seasonForDay(day) {
  const index = Math.floor((day - 1) / CONFIG.seasonLengthDays) % 4;
  return CONFIG.seasonNames[index];
}

export function dayInSeason(day) {
  return ((day - 1) % CONFIG.seasonLengthDays) + 1;
}

export function daysLeftInSeason(day) {
  return CONFIG.seasonLengthDays - dayInSeason(day) + 1;
}

/** Pick tomorrow's weather. Rain is rarer and kind to the soil. */
export function rollWeather(random) {
  const roll = random();
  if (roll < 0.55) return 'sunny';
  if (roll < 0.82) return 'cloudy';
  return 'rainy';
}

/** How much soil water a day of this weather drains. */
export function waterDrainFor(weather) {
  if (weather === 'rainy') return CONFIG.waterDrainRainy;
  if (weather === 'cloudy') return CONFIG.waterDrainCloudy;
  return CONFIG.waterDrainSunny;
}

export function weatherLabel(weather) {
  return CONFIG.weatherLabels[weather] || weather;
}

/** Season bonus crop id for the current season. */
export function bonusCropForSeason(seasonName) {
  return CONFIG.seasonBonusCrop[seasonName];
}
