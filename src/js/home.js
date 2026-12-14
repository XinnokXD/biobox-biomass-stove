import { initNavigation } from './i18n.js';
import { BiomassStoveViewer } from './stove3d.js';
import { initSmokeCompare } from './smokeCompare.js';

initNavigation('home');

// 1. Hero 3D Stove
const heroCanvas = document.getElementById('hero-3d-canvas');
const heroRange = document.getElementById('hero-explode-range');

if (heroCanvas) {
  const heroViewer = new BiomassStoveViewer(heroCanvas, {
    interactive: true,
    autoRotate: true,
    initialExplode: 0.18,
    initialCutaway: false,
    initialFire: true,
    initialFlameLevel: 2,
    initialAirflow: false,
    enablePins: true,
  });

  if (heroRange) {
    heroRange.addEventListener('input', (e) => {
      heroViewer.setExplode(Number(e.target.value) / 100);
    });
  }
}

// 2. Scroll-Driven 3D Hardware Launch Story
const storyCanvas = document.getElementById('story-3d-canvas');
const storyBadge = document.getElementById('story-mode-badge');
const storyCards = document.querySelectorAll('[data-story-step]');

if (storyCanvas && storyCards.length > 0) {
  const storyViewer = new BiomassStoveViewer(storyCanvas, {
    interactive: true,
    autoRotate: true,
    initialExplode: 0,
    initialCutaway: false,
    initialFire: true,
    initialFlameLevel: 1,
    initialAirflow: false,
    enablePins: true,
  });

  const STATES = [
    {
      badge: 'MODE // ASSEMBLED',
      explode: 0,
      cutaway: false,
      airflow: false,
      flame: 1,
      mode: 'standard',
      pos: [5.5, 4.1, 6.2],
      target: [0, 1.85, 0],
    },
    {
      badge: 'MODE // EXPLODED VIEW',
      explode: 0.95,
      cutaway: false,
      airflow: false,
      flame: 0,
      mode: 'standard',
      pos: [6.4, 4.8, 7.2],
      target: [0, 2.7, 0],
    },
    {
      badge: 'MODE // CUTAWAY & AIRFLOW',
      explode: 0,
      cutaway: true,
      airflow: true,
      flame: 2,
      mode: 'standard',
      pos: [3.2, 3.1, 5.9],
      target: [0, 1.85, 0],
    },
    {
      badge: 'MODE // THERMAL VISION 720°C',
      explode: 0.22,
      cutaway: true,
      airflow: true,
      flame: 2,
      mode: 'thermal',
      pos: [4.6, 3.7, 5.8],
      target: [0, 2.0, 0],
    },
  ];

  function applyStoryStep(index) {
    const st = STATES[index] || STATES[0];
    storyCards.forEach((c, idx) => c.classList.toggle('active', idx === index));
    if (storyBadge) storyBadge.textContent = st.badge;
    storyViewer.setExplode(st.explode);
    storyViewer.setCutaway(st.cutaway);
    storyViewer.setAirflow(st.airflow);
    storyViewer.setFlameLevel(st.flame);
    storyViewer.setRenderMode(st.mode);
    storyViewer.flyTo(st.pos, st.target);
  }

  storyCards.forEach((card, idx) => {
    card.addEventListener('click', () => applyStoryStep(idx));
  });

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.storyStep);
            applyStoryStep(idx);
          }
        });
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.1 }
    );
    storyCards.forEach((card) => obs.observe(card));
  }
}

// 3. Live Interactive Open Fire vs BIOBOX Smoke Comparison Slider
const smokeCompareEl = document.getElementById('smoke-compare');
if (smokeCompareEl) {
  initSmokeCompare(smokeCompareEl);
}
