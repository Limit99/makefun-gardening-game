// Sunglow Garden — one garden bed: soil, water, weeds and wilting.
import { CONFIG } from './config.js';

/** A fresh empty plot. */
export function makePlot() {
  return {
    cropId: null,
    ageDays: 0,
    water: 40,
    weed: false,
    pest: false,
    wilted: false,
    fertilized: false,
  };
}

/** Plant a seed in an empty plot. Returns false when the plot is occupied. */
export function plantSeed(plot, cropId) {
  if (plot.cropId) return false;
  plot.cropId = cropId;
  plot.ageDays = 0;
  plot.wilted = false;
  plot.weed = false;
  return true;
}

/** Water a plot. Returns the water actually added (0 when already soaked). */
export function waterPlot(plot, amount) {
  const before = plot.water;
  plot.water = Math.min(100, plot.water + amount);
  if (plot.wilted && plot.water >= 50) plot.wilted = false;
  return plot.water - before;
}

/** Harvest a mature crop, clearing the plot. Returns the crop id or null. */
export function harvestPlot(plot) {
  if (!plot.cropId) return null;
  const cropId = plot.cropId;
  plot.cropId = null;
  plot.ageDays = 0;
  plot.water = 40;
  plot.fertilized = false;
  return cropId;
}

/** Clear weeds / pests from a plot. Returns what was cleared. */
export function clearPlot(plot) {
  const cleared = { weed: plot.weed, pest: plot.pest };
  plot.weed = false;
  plot.pest = false;
  return cleared;
}

/**
 * Overnight step for one plot. Returns a short event string for the log, or ''.
 * Crops grow a day when watered; dry crops may wilt; pests eat growth.
 */
export function overnightPlot(plot, weather, random, hasScarecrow) {
  let event = '';
  if (plot.cropId) {
    const watered = plot.water > 0;
    if (watered) {
      plot.ageDays += 1;
    } else if (random() < CONFIG.wiltChanceUnwatered) {
      plot.wilted = true;
      event = 'A crop wilted from thirst!';
    }
    if (plot.pest) {
      plot.ageDays = Math.max(0, plot.ageDays - CONFIG.pestDamagePerDay);
      event = 'Pests nibbled a crop overnight!';
    }
  }
  plot.water = Math.max(0, plot.water - (weather === 'rainy' ? 0 : weather === 'cloudy' ? CONFIG.waterDrainCloudy : CONFIG.waterDrainSunny));
  if (weather === 'rainy') plot.water = Math.min(100, plot.water + 30);
  if (!plot.cropId && random() < CONFIG.weedChancePerDay) {
    plot.weed = true;
    event = 'Weeds sprouted in an empty bed!';
  }
  return event;
}

/** Should a new pest appear tonight? */
export function pestAppearsTonight(random, hasScarecrow) {
  const chance = CONFIG.pestChancePerDay * (hasScarecrow ? CONFIG.scarecrowPestReduction : 1);
  return random() < chance;
}
