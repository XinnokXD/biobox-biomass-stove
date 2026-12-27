import { icon } from './icons.js';
import { translate } from './i18n.js';

// The moving cover is a clip, never a resize of the underlying geometry.
export function initSection() {
  const frame = document.getElementById('stove-section');
  const home = document.getElementById('section-home');
  const dialog = document.getElementById('xray-dialog');
  const open = document.getElementById('xray');
  const slider = document.getElementById('cut-slider');
  const split = frame.querySelector('.comparison');
  const clip = frame.querySelector('#cover-width');
  const measures = frame.querySelector('.measure-switch');
  const expand = frame.querySelector('.full-switch');
  const buttons = [...frame.querySelectorAll('[data-reveal]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let animation = 0;
  let previous;
  const paint = value => {
    const percent = Math.round(value);
    slider.value = percent;
    split.style.setProperty('--reveal', value + '%');
    clip.setAttribute('width',value * 4.8);
    split.classList.toggle('at-end',percent === 0 || percent === 100);
    split.classList.toggle('closed',percent > 71);
    const mode = percent === 0 ? 0 : percent === 100 ? 100 : 36;
    for(const item of buttons) item.setAttribute('aria-pressed', +item.dataset.reveal === mode);
    slider.setAttribute('aria-valuetext',translate('exterior_pct')+' '+percent+'%, '+translate('section_pct')+' '+(100-percent)+'%');
  };
  function choose(value) {
    cancelAnimationFrame(animation);
    const from=+slider.value;
    if (motion.matches || from === value) return paint(value);
    const start=performance.now();
    function next(now) {
      const t = Math.max(0, Math.min(1, (now-start)/480));
      paint(from+(value-from)*(1-(1-t)**3));
      if(t<1) animation=requestAnimationFrame(next);
    }
    animation=requestAnimationFrame(next);
  }
  for(const item of buttons) item.onclick=()=>choose(+item.dataset.reveal);
  slider.oninput=()=>{cancelAnimationFrame(animation);paint(+slider.value)};
  slider.onpointerdown=()=>{cancelAnimationFrame(animation);split.classList.add('scrubbing')};
  for(const event of ['pointerup','pointercancel','blur','lostpointercapture']) {
    slider.addEventListener(event,()=>split.classList.remove('scrubbing'));
  }
  measures.onclick=()=>{
    const off=frame.classList.toggle('no-dims');
    measures.setAttribute('aria-pressed',String(!off));
  };
  function setExpandIcon(isOpen) {
    expand.innerHTML=icon(isOpen?'close':'expand');
    expand.dataset.label=isOpen?'close':'enlarge_section';
    expand.setAttribute('aria-label',translate(expand.dataset.label));
  }
  function show(fullCut) {
    previous = {value:+slider.value, dims:frame.classList.contains('no-dims'), fullCut};
    // Keep the inline slot unchanged so closing the modal won't shift the scroll position.
    home.style.minHeight=home.offsetHeight+'px';
    dialog.querySelector('.dialog-stage').append(frame);
    setExpandIcon(true);
    dialog.showModal();
    expand.focus({preventScroll:true});
    if(fullCut) choose(0);
  }
  open.onclick=()=>show(true);
  expand.onclick=()=>dialog.open ? dialog.close() : show(false);
  dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
  dialog.onclose=()=>{
    cancelAnimationFrame(animation);
    home.prepend(frame);
    home.style.minHeight='';
    setExpandIcon(false);
    if (previous.fullCut) {
      paint(previous.value);
      frame.classList.toggle('no-dims',previous.dims);
      measures.setAttribute('aria-pressed',String(!previous.dims));
    }
    (previous.fullCut ? open : expand).focus({preventScroll:true});
  };
  window.addEventListener('biobox:langchange',()=>paint(+slider.value));
  paint(+slider.value);
  if (new URLSearchParams(location.search).get('view') === 'xray') show(true);
}
