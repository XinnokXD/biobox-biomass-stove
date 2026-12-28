import {grillMenu,currentDish} from './grill-menu.js';
import { initLab } from './lab.js';
import { getLang, TRANSLATIONS, translate } from './i18n.js';
import { BiomassStoveViewer } from './stove3d.js';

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

const partButtons = document.querySelectorAll('[data-part]');
const inspectorName = document.getElementById('inspector-name');
const inspectorDim = document.getElementById('inspector-dim');
const inspectorDesc = document.getElementById('inspector-desc');

const popover = document.querySelector('.part-info');
popover.querySelector('button').onclick = () => popover.hidden = true;
let activePart = 'outer';

function renderPartInspector(partId) {
  activePart = partId || 'outer';
  const dict = TRANSLATIONS[getLang()] || TRANSLATIONS.th;

  inspectorName.textContent = dict[`part_${activePart}_name`] || '';
  inspectorDim.textContent = dict[`part_${activePart}_dim`] || '';
  inspectorDesc.textContent = dict[`part_${activePart}_desc`] || '';

  popover.querySelector('b').textContent = inspectorName.textContent;
  popover.querySelector('span').textContent = inspectorDim.textContent;
  popover.querySelector('p').textContent = inspectorDesc.textContent;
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
    if (!document.body.classList.contains('present-mode')) popover.hidden = false;
  },
});

const topButtons = Array.from(document.querySelectorAll('[data-top]'));
const foodMenu=grillMenu('#studio-food');
function chooseTop(top) {
  foodMenu(top==='grill');
  if(top==='grill')viewer.setFood(currentDish());
  viewer.setTop(top);
  document.getElementById('top-desc').textContent = translate(top + '_desc');
  topButtons.forEach(button => {
    button.classList.toggle('active', button.dataset.top === top);
    button.setAttribute('aria-pressed', button.dataset.top === top);
  });
}
topButtons.forEach(button => button.onclick = () => chooseTop(button.dataset.top));
window.addEventListener('biobox:food',()=>chooseTop(viewer.state.top));
const params = new URLSearchParams(location.search);
chooseTop(['grill','boil'].includes(params.get('top')) ? params.get('top') : 'open');

function setModeUI(mode) {
  viewer.setRenderMode(mode);
  const map = { standard: modeStandard, thermal: modeThermal, blueprint: modeBlueprint };
  setActiveGroup([modeStandard, modeThermal, modeBlueprint], map[mode]);
  thermalScale.classList.toggle('visible', mode === 'thermal');
}

function setFlameUI(level) {
  if (level && viewer.state.targetExplode>0) syncExplodeUI(0);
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
  if (pct>0) {
    setFlameUI(0);
    toggleAirflow.checked = false;
    viewer.setAirflow(false);
    airflowLegend.classList.remove('visible');
  }
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], null);
});

presetAssembled.addEventListener('click', () => {
  syncExplodeUI(0);
  toggleCutaway.checked = false;
  viewer.setCutaway(false);
  toggleAirflow.checked = false;
  viewer.setAirflow(false);
  airflowLegend.classList.remove('visible');
  setFlameUI(2);
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], presetAssembled);
});

presetExploded.addEventListener('click', () => {
  syncExplodeUI(100);
  setFlameUI(0);
  toggleCutaway.checked = false;
  viewer.setCutaway(false);
  toggleAirflow.checked = false;
  viewer.setAirflow(false);
  airflowLegend.classList.remove('visible');
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], presetExploded);
});

presetCutaway.addEventListener('click', () => {
  syncExplodeUI(0);
  setFlameUI(1);
  toggleCutaway.checked = true;
  viewer.setCutaway(true);
  toggleAirflow.checked = true;
  viewer.setAirflow(true);
  airflowLegend.classList.add('visible');
  setActiveGroup([presetAssembled, presetExploded, presetCutaway], presetCutaway);
  viewer.resetCamera();
});

// Toggles
toggleCutaway.addEventListener('change', (e) => viewer.setCutaway(e.target.checked));
toggleAirflow.addEventListener('change', (e) => {
  if (e.target.checked) syncExplodeUI(0);
  viewer.setAirflow(e.target.checked);
  airflowLegend.classList.toggle('visible', e.target.checked);
});
togglePins.addEventListener('change', (e) => viewer.setPinsVisible(e.target.checked));
toggleRotate.addEventListener('change', (e) => viewer.setAutoRotate(e.target.checked));
btnResetCam.addEventListener('click', () => viewer.resetCamera());

// Exploded views break the air circuit.
for (const button of [asmStep1, asmStep2]) button.addEventListener('click', () => {
  toggleAirflow.checked = false;
  viewer.setAirflow(false);
  airflowLegend.classList.remove('visible');
});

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
  btn.addEventListener('click', () => viewer.selectPart(btn.dataset.part));
});

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') popover.hidden = true;
});
window.addEventListener('biobox:langchange', () => {
  chooseTop(viewer.state.top);
  renderPartInspector(activePart);
});
renderPartInspector('outer');
if (params.get('view') === 'cutaway') presetCutaway.click();

initLab();
