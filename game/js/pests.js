// Sunglow Garden — pests and weeds: where they appear and what they cost.
import { CONFIG } from './config.js';

/** Pick a random planted plot for a pest to attack. Returns its index or -1. */
export function pickPestPlot(plots, random) {
  const planted = plots.map((p, i) => (p.cropId && !p.pest ? i : -1)).filter((i) => i >= 0);
  if (planted.length === 0) return -1;
  return planted[Math.floor(random() * planted.length)];
}

/** Count plots currently hit by pests or weeds. */
export function countTrouble(plots) {
  let pests = 0;
  let weeds = 0;
  for (const p of plots) {
    if (p.pest) pests += 1;
    if (p.weed) weeds += 1;
  }
  return { pests, weeds };
}

/** A pest's mood line, shown when one appears. */
export function pestTaunt() {
  const lines = [
    'A hungry aphid moved in!',
    'A beetle is munching your leaves!',
    'Slugs! Slugs in the beds!',
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
