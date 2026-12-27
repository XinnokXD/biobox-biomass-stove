// Amounts shared with the presenter are integer satang. Keep them in this
// tab only, so a demo on a shared computer does not change the public site.
const key='biobox.estimate.1';
export const priceKeys=['tin','drum','fittings','labor','misc','grill_cost','pot_cost'];
export const initialPrices=[0,60,25,60,0,40,25];
const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
export const money=cents=>(cents<0?'−':'')+'฿'+number.format(Math.abs(cents)/100);
export function readEstimate(){
  try{
    const b=JSON.parse(sessionStorage.getItem(key));
    if(b&&b.input.length===priceKeys.length&&b.input.every(x=>Number.isInteger(x)&&x>=0&&x<=9999900)&&
      Number.isInteger(b.count)&&b.count>0&&b.count<=500&&Array.isArray(b.optional)&&b.optional.length===2)return b;
  }catch{}
  return {input:initialPrices.map(x=>x*100),count:1,optional:[false,false]};
}
export function saveEstimate(b){
  try{if(b)sessionStorage.setItem(key,JSON.stringify(b));else sessionStorage.removeItem(key)}catch{}
}
export function budget({input,count,optional}){
  const base=input.slice(0,5).reduce((sum,c)=>sum+c,0);
  const extra=optional.reduce((sum,on,i)=>sum+(on?input[i+5]:0),0);
  return {base,extra,unit:base+extra,total:(base+extra)*count,wages:input[3]*count};
}
