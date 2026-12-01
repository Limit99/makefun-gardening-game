// Sunglow Garden — all canvas drawing: beds, plants at every stage, water, pests.
import { PLANTS, growthStage } from './plants.js';
import { CONFIG } from './config.js';

const MARGIN = 16;
const GAP = 10;

/** Plot rectangles for the current grid (5 cols, 4 rows + 1 with Extra Bed Row).
 * The bottom row leaves room for the tool badge drawn over the lawn. */
export function plotRects(canvas, rows) {
  const cols = CONFIG.gridCols;
  const top = MARGIN;
  const bottom = 52;
  const w = (canvas.width - MARGIN * 2 - GAP * (cols - 1)) / cols;
  const h = (canvas.height - top - bottom - GAP * (rows - 1)) / rows;
  const rects = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rects.push({
        x: MARGIN + c * (w + GAP),
        y: top + r * (h + GAP),
        w, h,
        index: r * cols + c,
      });
    }
  }
  return rects;
}

export function plotAtPoint(canvas, rects, x, y) {
  for (const rect of rects) {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return rect.index;
  }
  return -1;
}

function drawPlant(ctx, plant, stage, cx, baseY, size, wilted) {
  ctx.save();
  ctx.translate(cx, baseY);
  if (wilted) ctx.globalAlpha = 0.55;
  if (stage === 0) {
    // seed: three little dots in the soil
    ctx.fillStyle = '#8b5e34';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.arc(dx, -4, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // sprout: two fresh leaves
    ctx.strokeStyle = plant.leaf; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -14, -14, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -14, 14, -18); ctx.stroke();
    ctx.fillStyle = '#a7c957';
    ctx.beginPath(); ctx.ellipse(-14, -19, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -19, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // growing: stem + leaves + bud
    ctx.strokeStyle = plant.leaf; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -size * 0.55); ctx.stroke();
    ctx.fillStyle = plant.leaf;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 14, -size * 0.28, 13, 6, s * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = plant.color;
    ctx.beginPath(); ctx.arc(0, -size * 0.62, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    // mature: full plant with fruit / bloom, glowing ring
    ctx.strokeStyle = plant.leaf; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -size * 0.7); ctx.stroke();
    ctx.fillStyle = plant.leaf;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 16, -size * 0.35, 15, 7, s * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(0, -size * 0.78, size * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = plant.color;
    ctx.beginPath(); ctx.arc(0, -size * 0.78, size * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(size * 0.34)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(plant.icon, 0, -size * 0.78);
  }
  ctx.restore();
}

/** Draw the whole garden. `state` is the live game state, `hover` the hovered plot index. */
export function renderGarden(ctx, canvas, state, hover, selectedTool, selectedSeed) {
  const rows = state.extraRow ? 5 : 4;
  const rects = plotRects(canvas, rows);

  // lawn background
  const lawn = ctx.createLinearGradient(0, 0, 0, canvas.height);
  lawn.addColorStop(0, '#8ac926');
  lawn.addColorStop(1, '#6a994e');
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // decorative fence flowers along the top edge
  ctx.font = '16px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText('🌼 🌷 🌼 🌷 🌼 🌷 🌼 🌷 🌼 🌷 🌼 🌷 🌼 🌷 🌼', 18, 2);

  for (const rect of rects) {
    const plot = state.plots[rect.index];
    const cx = rect.x + rect.w / 2;
    const baseY = rect.y + rect.h - 18;

    // soil bed
    ctx.fillStyle = plot.weed ? '#5a7247' : '#7b4b2a';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.fillStyle = plot.weed ? '#4c6239' : '#6b3f22';
    roundRect(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 9);
    ctx.fill();
    // soil rows
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let i = 1; i <= 2; i++) {
      const y = rect.y + (rect.h / 3) * i;
      ctx.beginPath(); ctx.moveTo(rect.x + 10, y); ctx.lineTo(rect.x + rect.w - 10, y); ctx.stroke();
    }

    if (plot.cropId) {
      const plant = PLANTS[plot.cropId];
      const stage = growthStage(plant, plot.ageDays, plot.fertilized);
      drawPlant(ctx, plant, stage, cx, baseY, 52, plot.wilted);
      // stage label under the plant
      ctx.fillStyle = 'rgba(255,248,225,0.95)';
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const label = stage === 3 ? `✓ ${plant.name} — ready!` : `${plant.name} · ${plant.stages[stage]}`;
      ctx.fillText(label, cx, rect.y + rect.h - 8);
      if (plot.wilted) {
        ctx.fillStyle = '#e63946'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText('🥀 WILTED — water it!', cx, rect.y + 14);
      }
      if (plot.fertilized) {
        ctx.fillStyle = '#ffb703'; ctx.font = 'bold 11px sans-serif';
        ctx.fillText('✦ fertilized', cx, rect.y + 26);
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,225,0.75)';
      ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(plot.weed ? '🌿 weeds — click X to clear' : 'empty bed', cx, rect.y + rect.h / 2);
    }

    // pest badge
    if (plot.pest) {
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.arc(rect.x + rect.w - 18, rect.y + 18, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🐛', rect.x + rect.w - 18, rect.y + 19);
    }
    // weed badge
    if (plot.weed && !plot.cropId) {
      ctx.fillStyle = '#386641'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🌿🌿', cx, rect.y + 22);
    }

    // water meter
    const barW = rect.w - 24;
    const barX = rect.x + 12;
    const barY = rect.y + rect.h - 30;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, barX, barY, barW, 7, 3); ctx.fill();
    ctx.fillStyle = plot.water > 50 ? '#4cc9f0' : plot.water > 20 ? '#90be6d' : '#e07b00';
    roundRect(ctx, barX, barY, barW * (plot.water / 100), 7, 3); ctx.fill();

    // hover highlight
    if (hover === rect.index) {
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4;
      roundRect(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 13); ctx.stroke();
      ctx.fillStyle = 'rgba(255,183,3,0.25)';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
    }
    // mature glow
    if (plot.cropId && growthStage(PLANTS[plot.cropId], plot.ageDays, plot.fertilized) >= 3) {
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 3;
      roundRect(ctx, rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2, 11); ctx.stroke();
    }
  }

  // watering can in hand: bottom-left badge showing the active tool
  ctx.fillStyle = 'rgba(43,33,24,0.88)';
  roundRect(ctx, 12, canvas.height - 44, 300, 34, 17); ctx.fill();
  ctx.fillStyle = '#fff8e1'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const toolText = selectedTool === 'water'
    ? `🚰 Watering can in hand — ${state.waterLeft}/${state.waterCapacity} pours left`
    : selectedTool === 'harvest'
      ? '🧺 Harvest basket in hand — click a glowing crop'
      : selectedTool === 'clear'
        ? '🧹 Clearing weeds & pests — click a troubled bed'
        : selectedSeed
          ? `🌱 Planting ${PLANTS[selectedSeed].name} — click an empty bed`
          : '👆 Pick a seed or a tool, then click a bed';
  ctx.fillText(toolText, 26, canvas.height - 26);

  // can refill hint
  if (selectedTool === 'water' && state.waterLeft === 0) {
    ctx.fillStyle = '#e63946'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Can is empty! End the day to refill it.', 330, canvas.height - 26);
  }
  return rects;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
