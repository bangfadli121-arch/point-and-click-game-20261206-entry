// Pointer and keyboard input: hover glow, click-to-use, Esc closes dialogue.
import { hotspotAt, clickHotspot, hideDialogue } from './state.js';

export function wireInput(canvas, state, hooks) {
  const tooltip = document.getElementById('tooltip');

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPos(event);
    const h = hotspotAt(x, y);
    state.hovered = h;
    canvas.style.cursor = h ? 'pointer' : 'default';
    if (h) {
      tooltip.hidden = false;
      tooltip.textContent = h.label;
      tooltip.style.left = event.clientX - canvas.getBoundingClientRect().left + 14 + 'px';
      tooltip.style.top = event.clientY - canvas.getBoundingClientRect().top + 12 + 'px';
    } else {
      tooltip.hidden = true;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    state.hovered = null;
    tooltip.hidden = true;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPos(event);
    const h = hotspotAt(x, y);
    if (h) {
      clickHotspot(state, h.id);
      hooks.onAction();
    } else if (state.dialogue) {
      hideDialogue(state);
      hooks.onAction();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.dialogue) {
      hideDialogue(state);
      hooks.onAction();
    }
  });
}
