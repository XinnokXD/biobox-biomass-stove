import { initNavigation } from './i18n.js';

initNavigation('impact');
const form = document.getElementById('cost-sheet');
const field = id => document.getElementById(id);
const format = new Intl.NumberFormat('en-US', {maximumFractionDigits:2});
const printButton = field('print-cost');
const cents = key => field(key).disabled ? 0 : Math.round(field(key).valueAsNumber * 100);
const extras = ['grill_cost', 'pot_cost'];

function calculate() {
  for (const key of extras) field(key).disabled = !field('use-' + key).checked;
  const valid = form.checkValidity();
  printButton.disabled = !valid;
  form.querySelector('[role=alert]').hidden = valid;
  const subtotal = ['tin','drum','fittings','labor','misc'].reduce((n,key)=>n+cents(key),0);
  const extra = extras.reduce((n,key)=>n+cents(key),0);
  const count = field('quantity').valueAsNumber;
  const show = (key,n) => field(key).value = valid ? '฿' + format.format(n / 100) : '—';
  show('base-price',subtotal);
  show('extra-price',extra);
  show('unit-price',subtotal+extra);
  show('group-price',(subtotal+extra)*count);
  show('local-wages',cents('labor')*count);
}
form.addEventListener('input',calculate);
form.addEventListener('reset',()=>setTimeout(calculate,0));
form.addEventListener('submit',event=>event.preventDefault());
printButton.onclick=()=>window.print();
window.addEventListener('pageshow',calculate);
calculate();
