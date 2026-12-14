import { initNavigation, getLang, TRANSLATIONS } from './i18n.js';
import { BiomassStoveViewer } from './stove3d.js';

initNavigation('exploded');

const canvasEl = document.getElementById('studio-3d-canvas');
const explodeSlider = document.getElementById('explode-slider');
const explodeVal = document.getElementById('explode-val');

const presetAssembled = document.getElementById('preset-assembled');
const presetExploded = document.getElementById('preset-exploded');
const presetCutaway = document.getElementById('preset-cutaway');

const toggleCutaway = document.getElementById('toggle-cutaway');
const toggleFire = document.getElementById('toggle-fire');
const toggleAirflow = document.getElementById('toggle-airflow');
const toggleRotate = document.getElementById('toggle-rotate');
const btnResetCam = document.getElementById('btn-reset-camera');
const airflowLegend = document.getElementById('airflow-legend');

const asmStep1 = document.getElementById('asm-step-1');
const asmStep2 = document.getElementById('asm-step-2');
const asmStep3 = document.getElementById('asm-step-3');

const partButtons = document.querySelectorAll('[data-part]');
const inspectorName = document.getElementById('inspector-name');
const inspectorDim = document.getElementById('inspector-dim');
const inspectorDesc = document.getElementById('inspector-desc');

let activePart = 'outer';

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

function setActivePreset(activeBtn) {
  [presetAssembled, presetExploded, presetCutaway].forEach((b) => {
    b.classList.toggle('active', b === activeBtn);
  });
}

const viewer = new BiomassStoveViewer(canvasEl, {
  interactive: true,
  autoRotate: false,
  initialExplode: 0,
  initialCutaway: false,
  initialFire: true,
  initialAirflow: false,
  onSelectPart: (partId) => {
    renderPartInspector(partId);
  },
});

function syncExplodeUI(pct) {
  explodeSlider.value = String(pct);
  explodeVal.textContent = `${pct}%`;
  viewer.setExplode(pct / 100);
}

explodeSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  explodeVal.textContent = `${pct}%`;
  viewer.setExplode(pct / 100);
  setActivePreset(null);
});

presetAssembled.addEventListener('click', () => {
  syncExplodeUI(0);
  toggleCutaway.checked = false;
  viewer.setCutaway(false);
  toggleFire.checked = true;
  viewer.setFire(true);
  setActivePreset(presetAssembled);
});

presetExploded.addEventListener('click', () => {
  syncExplodeUI(100);
  toggleCutaway.checked = false;
  viewer.setCutaway(false);
  setActivePreset(presetExploded);
});

presetCutaway.addEventListener('click', () => {
  syncExplodeUI(0);
  toggleCutaway.checked = true;
  viewer.setCutaway(true);
  toggleAirflow.checked = true;
  viewer.setAirflow(true);
  airflowLegend.classList.add('visible');
  setActivePreset(presetCutaway);
});

toggleCutaway.addEventListener('change', (e) => {
  viewer.setCutaway(e.target.checked);
});

toggleFire.addEventListener('change', (e) => {
  viewer.setFire(e.target.checked);
});

toggleAirflow.addEventListener('change', (e) => {
  viewer.setAirflow(e.target.checked);
  airflowLegend.classList.toggle('visible', e.target.checked);
});

toggleRotate.addEventListener('change', (e) => {
  viewer.setAutoRotate(e.target.checked);
});

btnResetCam.addEventListener('click', () => {
  viewer.resetCamera();
});

asmStep1.addEventListener('click', () => {
  viewer.setAssemblyStep(1);
  explodeSlider.value = '82';
  explodeVal.textContent = '82%';
  toggleCutaway.checked = false;
  toggleFire.checked = false;
  renderPartInspector('inner');
});

asmStep2.addEventListener('click', () => {
  viewer.setAssemblyStep(2);
  explodeSlider.value = '32';
  explodeVal.textContent = '32%';
  toggleCutaway.checked = true;
  toggleFire.checked = false;
  renderPartInspector('inner');
});

asmStep3.addEventListener('click', () => {
  viewer.setAssemblyStep(3);
  explodeSlider.value = '0';
  explodeVal.textContent = '0%';
  toggleCutaway.checked = false;
  toggleFire.checked = true;
  renderPartInspector('lid');
});

partButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    renderPartInspector(btn.dataset.part);
  });
});

window.addEventListener('biobox:langchange', () => {
  renderPartInspector(activePart);
});

renderPartInspector('outer');
