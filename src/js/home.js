import { initNavigation } from './i18n.js';
import { BiomassStoveViewer } from './stove3d.js';

initNavigation('home');

const canvasEl = document.getElementById('hero-3d-canvas');
const rangeEl = document.getElementById('hero-explode-range');

if (canvasEl) {
  const viewer = new BiomassStoveViewer(canvasEl, {
    interactive: true,
    autoRotate: true,
    initialExplode: 0.2,
    initialCutaway: false,
    initialFire: true,
    initialAirflow: false,
  });

  if (rangeEl) {
    rangeEl.addEventListener('input', (e) => {
      viewer.setExplode(Number(e.target.value) / 100);
    });
  }
}
