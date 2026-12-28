import {translate as t} from './i18n.js';

export const dishes=['corn','beef','chicken'];
const param=new URLSearchParams(location.search).get('food');
let choice=dishes.includes(param)?param:'corn';

export const currentDish=()=>choice;
export function chooseDish(next){
  if(!dishes.includes(next)||next===choice)return;
  choice=next;
  window.dispatchEvent(new CustomEvent('biobox:food',{detail:choice}));
}
export function studioUrl(top){
  return './exploded.html?top='+top+(top==='grill'?'&food='+choice:'');
}

// The deck may preview other dishes without changing the user's selection.
export function grillMenu(selector,pick=chooseDish){
  const el=document.querySelector(selector);
  el.setAttribute('role','group');
  const buttons=dishes.map(food=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.food=food;
    b.innerHTML='<i aria-hidden="true"></i><span></span>';
    b.onclick=()=>pick(food);
    el.append(b);return b;
  });
  function language(){
    el.setAttribute('aria-label',t('grill_food'));
    for(const b of buttons)b.lastElementChild.textContent=t('food_'+b.dataset.food);
  }
  language();window.addEventListener('biobox:langchange',language);
  return (visible,dish=choice)=>{
    el.hidden=!visible;
    for(const b of buttons)b.setAttribute('aria-pressed',dish===b.dataset.food);
  };
}
