import {initNavigation,translate as t} from './i18n.js';
import {priceKeys,money,budget,readEstimate,saveEstimate,initialPrices} from './budget.js';
initNavigation('impact');
const $=id=>document.getElementById(id);
const form=$('cost-sheet'),group=$('impact-form');
const extras=['grill_cost','pot_cost'];
const saved=readEstimate();
for(const [i,key] of priceKeys.entries())$(key).value=saved.input[i]/100;
extras.forEach((key,i)=>$('use-'+key).checked=saved.optional[i]);
$('households').value=$('quantity').value=saved.count;
const cents=id=>Math.round($(id).valueAsNumber*100);
function update(){
  const optional=extras.map(k=>$('use-'+k).checked);
  extras.forEach((key,i)=>$(key).disabled=!optional[i]);
  const valid=form.checkValidity();
  $('print-cost').disabled=!valid;
  form.querySelector('[role=alert]').hidden=valid;
  const count=$('quantity').valueAsNumber;
  const input=priceKeys.map(cents);
  input.forEach((n,i)=>{if($(priceKeys[i]).disabled&&(!Number.isInteger(n)||n<0||n>9999900))input[i]=initialPrices[i]*100});
  const b={input,count,optional};
  saveEstimate(valid?b:null);
  const {base,extra,unit,total,wages}=budget(b);
  const show=(key,n,ok=valid)=>$(key).value=ok?money(n):'—';
  show('base-price',base);show('extra-price',extra);show('unit-price',unit);
  show('group-price',total);show('local-wages',wages);
  show('community-investment',total);show('community-wages',wages);
  const ready=valid&&group.checkValidity();
  const before=cents('before-fuel')*count,after=cents('after-fuel')*count;
  const difference=12*(before-after);
  show('annual-difference',difference,ready);show('year-one',difference-total,ready);
  for(const [id,n] of [['before',before],['after',after]]){
    show('monthly-'+id,n,ready);
    $(id+'-bar').style.width=(ready?100*n/Math.max(1,before,after):0)+'%';
  }
  $('estimate-status').textContent=t(!valid?'check_cost':!ready?'check_fuel':difference<0?'negative_gain':difference===0?'equal_gain':'impact_rule');
}
for(const f of [form,group]){
  f.addEventListener('submit',e=>e.preventDefault());
  f.addEventListener('input',e=>{
    if(e.target.id==='quantity')$('households').value=e.target.value;
    if(e.target.id==='households')$('quantity').value=e.target.value;
    update();
  });
}
form.addEventListener('reset',()=>setTimeout(()=>{group.reset();update()},0));
$('print-cost').onclick=()=>window.print();
window.addEventListener('biobox:langchange',update);
window.addEventListener('pageshow',update);
update();
