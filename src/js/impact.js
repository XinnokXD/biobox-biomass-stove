import { initNavigation, getLang, TRANSLATIONS } from './i18n.js';

initNavigation('impact');

const hoursInput = document.getElementById('calc-hours');
const hhInput = document.getElementById('calc-households');
const hoursVal = document.getElementById('calc-hours-val');
const hhVal = document.getElementById('calc-households-val');
const resMoney = document.getElementById('res-money');
const resCo2 = document.getElementById('res-co2');
const resCans = document.getElementById('res-cans');

function updateCalculator() {
  const dict = TRANSLATIONS[getLang()] || TRANSLATIONS.th;
  const hrs = Number(hoursInput.value);
  const hh = Number(hhInput.value);

  hoursVal.textContent = `${hrs.toFixed(1)} ${dict.calc_unit_hr}`;
  hhVal.textContent = `${hh.toLocaleString()} ${dict.calc_unit_hh}`;

  // Estimated savings vs LPG/charcoal: ~5 THB per cooking hour saved using local agri-waste
  const annualBaht = Math.round(hrs * 5 * 365 * hh);
  // Estimated ~0.6 kg CO2e displaced per cooking hour
  const annualCo2 = Math.round(hrs * 0.6 * 365 * hh);
  // Each stove upcycles 2 metal containers (1 square biscuit tin + 1 cylindrical paint can)
  const cansUpcycled = hh * 2;

  resMoney.textContent = `฿${annualBaht.toLocaleString()}`;
  resCo2.textContent = `${annualCo2.toLocaleString()} ${dict.calc_kg_unit}`;
  resCans.textContent = `${cansUpcycled.toLocaleString()} ${dict.calc_cans_unit}`;
}

hoursInput.addEventListener('input', updateCalculator);
hhInput.addEventListener('input', updateCalculator);
window.addEventListener('biobox:langchange', updateCalculator);

updateCalculator();
