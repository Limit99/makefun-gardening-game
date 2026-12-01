// Sunglow Garden — mouse + keyboard input: tools, seeds, plot clicks, hotkeys.
import { PLANT_ORDER } from './plants.js';

export const TOOLS = [
  { id: 'plant', name: '🌱 Plant', key: '1' },
  { id: 'water', name: '🚰 Water', key: 'W' },
  { id: 'harvest', name: '🧺 Harvest', key: 'H' },
  { id: 'clear', name: '🧹 Clear', key: 'X' },
];

/**
 * Wire canvas clicks + keyboard. `handlers` carries the game's actions:
 * onPlotClick(index), onTool(id), onSeed(id), onEndDay(), onSellAll(),
 * onMute(), onRestart(). Returns a cleanup function.
 */
export function bindInput(canvas, handlers) {
  const onClick = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    handlers.onCanvasPoint(x, y);
  };
  canvas.addEventListener('click', onClick);

  const onMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    handlers.onCanvasHover(x, y);
  };
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', () => handlers.onCanvasHover(-1, -1));

  const onKey = (event) => {
    const key = event.key.toUpperCase();
    if (key >= '1' && key <= '5') {
      const plantId = PLANT_ORDER[Number(key) - 1];
      if (plantId) handlers.onSeed(plantId);
      return;
    }
    if (key === 'W') handlers.onTool('water');
    else if (key === 'H') handlers.onTool('harvest');
    else if (key === 'X') handlers.onTool('clear');
    else if (key === 'N') handlers.onEndDay();
    else if (key === 'S') handlers.onSellAll();
    else if (key === 'M') handlers.onMute();
    else if (key === 'P') handlers.onTool('plant');
  };
  window.addEventListener('keydown', onKey);

  return () => {
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('mousemove', onMove);
    window.removeEventListener('keydown', onKey);
  };
}
