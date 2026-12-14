import { initNavigation, getLang, TRANSLATIONS } from './i18n.js';
import { BiomassStoveViewer } from './stove3d.js';

initNavigation('exploded');

const canvasEl = document.getElementById('studio-3d-canvas');
const explodeSlider = document.getElementById('explode-slider');
const explodeVal = document.getElementById('explode-val');

const modeStandard = document.getElementById('mode-standard');
const modeThermal = document.getElementById('mode-thermal');
const modeBlueprint = document.getElementById('mode-blueprint');
const thermalScale = document.getElementById('thermal-scale');

const presetAssembled = document.getElementById('preset-assembled');
const presetExploded = document.getElementById('preset-exploded');
const presetCutaway = document.getElementById('preset-cutaway');

const flameOff = document.getElementById('flame-off');
const flameMed = document.getElementById('flame-med');
const flameTurbo = document.getElementById('flame-turbo');

const toggleCutaway = document.getElementById('toggle-cutaway');
const toggleAirflow = document.getElementById('toggle-airflow');
const togglePins = document.getElementById('toggle-pins');
const toggleRotate = document.getElementById('toggle-rotate');
const btnResetCam = document.getElementById('btn-reset-camera');
const airflowLegend = document.getElementById('airflow-legend');

const asmStep1 = document.getElementById('asm-step-1');
const asmStep2 = document.getElementById('asm-step-2');
const asmStep3 = document.getElementById('asm-step-3');

const btnEnterPresent = document.getElementById('btn-enter-present');
const btnExitPresent = document.getElementById('btn-exit-present');
const presentPrev = document.getElementById('present-prev');
const presentNext = document.getElementById('present-next');
const presentKicker = document.getElementById('present-kicker');
const presentTitle = document.getElementById('present-title');
const presentDesc = document.getElementById('present-desc');

const partButtons = document.querySelectorAll('[data-part]');
const inspectorName = document.getElementById('inspector-name');
const inspectorDim = document.getElementById('inspector-dim');
const inspectorDesc = document.getElementById('inspector-desc');

let activePart = 'outer';
let presentSlide = 0;

function renderPartInspector(partId) {
  activePart = partId || 'outer';
  const dict = TRANSLATIONS[getLang()] || TRANSLATIONS.th;

  inspectorName.textContent = dict[`part_${activePart}_name`] || '';
  inspectorDim.textContent = dict[`part_${activePart}_dim`] || '';
  inspectorDesc.textContent = dict[`part_${activePart}_desc`] || '';

  partButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.part === activePart);
  });
}

function setActiveGroup(btns, activeBtn) {
  btns.forEach((b) => b.classList.toggle('active', b === activeBtn));
}

const viewer = new BiomassStoveViewer(canvasEl, {
  interactive: true,
  autoRotate: false,
  initialExplode: 0,
  initialCutaway: false,
  initialFire: true,
  initialFlameLevel: 2,
  initialAirflow: false,
  initialMode: 'standard',
  enablePins: true,
  onSelectPart: (partId) => {
    renderPartInspector(partId);
  },
});

function setModeUI(mode) {
  viewer.setRenderMode(mode);
  const map = { standard: modeStandard, thermal: modeThermal, blueprint: modeBlueprint };
  setActiveGroup([modeStandard, modeThermal, modeBlueprint], map[mode]);
  thermalScale.classList.toggle('visible', mode === 'thermal');
}

function setFlameUI(level) {
  viewer.setFlameLevel(level);
  const map = { 0: flameOff, 1: flameMed, 2: flameTurbo };
  setActiveGroup([flameOff, flameMed, flameTurbo], map[level]);
}

function syncExplodeUI(pct) {
  explodeSlider.value = String(pct);
  explodeVal.textContent = `${pct}%`;
  viewer.setExplode(pct / 100);
}

// Render Mode buttons
modeStandard.addEventListener('click', () => setModeUI('standard'));
modeThermal.addEventListener('click', () => setModeUI('thermal'));
modeBlueprint.addEventListener('click', () => setModeUI('blueprint'));

// Flame Throttle buttons
flameOff.addEventListener('click', () => setFlameUI(0));
flameMed.addEventListener('click', () => setFlameUI(1));
flameTurbo.addEventListener('click', () => setFlameUI(2));

// Explode & Presets
explodeSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  explodeVal.textContent = `${pct}%`;
  viewer.setExplode(pct / 100);
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], null);
});

presetAssembled.addEventListener('click', () => {
  syncExplodeUI(0);
  toggleCutaway.checked = false;
  viewer.setCutaway(false);
  setFlameUI(2);
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], presetAssembled);
});

presetExploded.addEventListener('click', () => {
  syncExplodeUI(100);
  toggleCutaway.checked = false;
  viewer.setCutaway(false);
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], presetExploded);
});

presetCutaway.addEventListener('click', () => {
  syncExplodeUI(0);
  toggleCutaway.checked = true;
  viewer.setCutaway(true);
  toggleAirflow.checked = true;
  viewer.setAirflow(true);
  airflowLegend.classList.add('visible');
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], presetCutaway);
});

// Toggles
toggleCutaway.addEventListener('change', (e) => viewer.setCutaway(e.target.checked));
toggleAirflow.addEventListener('change', (e) => {
  viewer.setAirflow(e.target.checked);
  airflowLegend.classList.toggle('visible', e.target.checked);
});
togglePins.addEventListener('change', (e) => viewer.setPinsVisible(e.target.checked));
toggleRotate.addEventListener('change', (e) => viewer.setAutoRotate(e.target.checked));
btnResetCam.addEventListener('click', () => viewer.resetCamera());

// 3-Step Assembly
asmStep1.addEventListener('click', () => {
  viewer.setAssemblyStep(1);
  explodeSlider.value = '85';
  explodeVal.textContent = '85%';
  toggleCutaway.checked = false;
  setFlameUI(0);
  renderPartInspector('inner');
});

asmStep2.addEventListener('click', () => {
  viewer.setAssemblyStep(2);
  explodeSlider.value = '32';
  explodeVal.textContent = '32%';
  toggleCutaway.checked = true;
  setFlameUI(0);
  renderPartInspector('inner');
});

asmStep3.addEventListener('click', () => {
  viewer.setAssemblyStep(3);
  explodeSlider.value = '0';
  explodeVal.textContent = '0%';
  toggleCutaway.checked = false;
  setFlameUI(2);
  renderPartInspector('lid');
});

partButtons.forEach((btn) => {
  btn.addEventListener('click', () => renderPartInspector(btn.dataset.part));
});

// =========================================================================
// CLASSROOM PRESENTATION MODE (5 CINEMATIC 3D SLIDES + KEYBOARD ← → / ESC)
// =========================================================================
const PRESENT_SLIDES = [
  {
    key: 'ps1',
    explode: 0,
    cutaway: false,
    airflow: false,
    flame: 2,
    mode: 'standard',
    pins: true,
    pos: [5.4, 4.0, 6.0],
    target: [0, 1.85, 0],
  },
  {
    key: 'ps2',
    explode: 95,
    cutaway: false,
    airflow: false,
    flame: 0,
    mode: 'standard',
    pins: true,
    pos: [6.4, 4.9, 7.2],
    target: [0, 2.7, 0],
  },
  {
    key: 'ps3',
    explode: 0,
    cutaway: true,
    airflow: true,
    flame: 2,
    mode: 'standard',
    pins: false,
    pos: [2.8, 3.0, 5.8],
    target: [0, 1.9, 0],
  },
  {
    key: 'ps4',
    explode: 20,
    cutaway: true,
    airflow: true,
    flame: 2,
    mode: 'thermal',
    pins: false,
    pos: [4.8, 3.8, 5.9],
    target: [0, 2.0, 0],
  },
  {
    key: 'ps5',
    explode: 65,
    cutaway: false,
    airflow: false,
    flame: 0,
    mode: 'blueprint',
    pins: true,
    pos: [6.2, 4.4, 6.6],
    target: [0, 2.45, 0],
  },
];

function applyPresentationSlide(index) {
  presentSlide = (index + PRESENT_SLIDES.length) % PRESENT_SLIDES.length;
  const s = PRESENT_SLIDES[presentSlide];
  const dict = TRANSLATIONS[getLang()] || TRANSLATIONS.th;

  presentKicker.textContent = dict[`${s.key}_k`] || '';
  presentTitle.textContent = dict[`${s.key}_t`] || '';
  presentDesc.textContent = dict[`${s.key}_d`] || '';

  syncExplodeUI(s.explode);
  setActiveGroup(
    [presetAssembled, presetExploded, presetCutaway],
    s.cutaway ? presetCutaway : s.explode >= 80 ? presetExploded : s.explode === 0 ? presetAssembled : null
  );
  toggleCutaway.checked = s.cutaway;
  viewer.setCutaway(s.cutaway);
  toggleAirflow.checked = s.airflow;
  viewer.setAirflow(s.airflow);
  airflowLegend.classList.toggle('visible', s.airflow);
  togglePins.checked = s.pins;
  viewer.setPinsVisible(s.pins);
  setFlameUI(s.flame);
  setModeUI(s.mode);
  viewer.flyTo(s.pos, s.target);
}

function setPresentationMode(active) {
  document.body.classList.toggle('present-mode', active);
  if (document.activeElement && document.activeElement.blur) {
    document.activeElement.blur();
  }
  setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
  if (active) {
    applyPresentationSlide(presentSlide);
  }
}

btnEnterPresent.addEventListener('click', () => setPresentationMode(true));
btnExitPresent.addEventListener('click', () => setPresentationMode(false));
presentPrev.addEventListener('click', () => applyPresentationSlide(presentSlide - 1));
presentNext.addEventListener('click', () => applyPresentationSlide(presentSlide + 1));

let lastKeyNav = 0;
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  if (e.key === 'p' || e.key === 'P') {
    setPresentationMode(!document.body.classList.contains('present-mode'));
  } else if (document.body.classList.contains('present-mode')) {
    const now = performance.now();
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      if (now - lastKeyNav < 220) return;
      lastKeyNav = now;
      applyPresentationSlide(presentSlide + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (now - lastKeyNav < 220) return;
      lastKeyNav = now;
      applyPresentationSlide(presentSlide - 1);
    } else if (e.key === 'Escape') {
      setPresentationMode(false);
    }
  }
});

window.addEventListener('biobox:langchange', () => {
  renderPartInspector(activePart);
  if (document.body.classList.contains('present-mode')) {
    applyPresentationSlide(presentSlide);
  }
});

renderPartInspector('outer');

// Auto-launch presentation mode if navigated with ?present=1
if (new URLSearchParams(window.location.search).get('present') === '1') {
  setPresentationMode(true);
}
