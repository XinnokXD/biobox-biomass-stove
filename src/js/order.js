import {initNavigation, translate as t, getLang} from './i18n.js';
initNavigation('order');
const $=id=>document.getElementById(id);
const form=$('entry-form'),editor=$('record-editor'),zoom=$('record-photo'),list=$('record-list');
const kind=$('entry-type'),note=$('entry-note'),photo=$('entry-photo'),day=$('entry-date');
const tabs=Array.from(document.querySelectorAll('[data-log]'));
const measures=['water','fuel','time'];
let active='build',local=[],published=[],db,message='';

function readDB(){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('biobox-notebook',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('records',{keyPath:'id',autoIncrement:true});
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
    open.onblocked=()=>reject(new Error('Notebook is open elsewhere'));
  });
}
async function store(method='getAll',value){
  db??=await readDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('records',method==='getAll'?'readonly':'readwrite');
    const records=tx.objectStore('records');
    const request=method==='getAll'?records.getAll():records[method](value);
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  });
}
function dataURL(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=reject;
    reader.readAsDataURL(file);
  });
}
const node=(tag,text)=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  return el;
};
const compare=$('compare-record'),concept=$('concept-photo'),saved=$('saved-photo');
function toggleComparison(show){
  if(show)concept.querySelector('img').src='./photos/biobox.webp';
  concept.hidden=!show;
  compare.setAttribute('aria-expanded',String(show));
  compare.dataset.i18n=show?'record_only':'record_compare';
  compare.textContent=t(compare.dataset.i18n);
}
compare.onclick=()=>toggleComparison(concept.hidden);
zoom.onclose=()=>{saved.removeAttribute('src');toggleComparison(false)};
function card(record){
  const article=node('article');
  if(record.photo){
    const thumb=node('button'),img=node('img');
    img.alt=record.note;img.loading='lazy';img.src=record.photo;
    thumb.append(img);thumb.setAttribute('aria-label',t('record_view'));
    thumb.onclick=()=>{
      saved.src=record.photo;saved.alt=record.note;
      compare.hidden=record.kind==='build';
      zoom.showModal();
    };
    article.append(thumb);
  }
  const date=new Intl.DateTimeFormat(getLang()==='th'?'th-TH':'en-GB',{dateStyle:'medium'}).format(new Date(record.date+'T12:00'));
  article.append(node('small',date+' · '+t(record.published?'published_record':'local_record')),node('p',record.note));
  for(const key of measures){
    if(record[key]!=null&&record[key]!==''){
      const line=node('div');line.append(node('span',t('record_'+key)),node('b',record[key]));article.append(line);
    }
  }
  if(!record.published){
    const remove=node('button',t('remove_record'));remove.className='remove-entry';
    remove.onclick=async()=>{
      if(!confirm(t('confirm_record')))return;
      try{await store('delete',record.id);local=local.filter(v=>v.id!==record.id);render()}
      catch{$('record-status').textContent=t('record_fail')}
    };
    article.append(remove);
  }
  return article;
}
function render(){
  const all=[...local,...published];
  const records=all.filter(r=>r.kind===active).sort((a,b)=>b.date.localeCompare(a.date));
  for(const b of tabs)b.setAttribute('aria-pressed',b.dataset.log===active);
  list.replaceChildren(...records.map(card));
  if(!records.length){
    const empty=node('div');empty.className='empty-record';
    empty.append(node('b',t('empty_record')),node('p',t(active+'_hint')));list.append(empty);
  }
  $('record-status').textContent=message?t(message):!published.length?t('no_record'):'';
  $('record-export').hidden=!local.length;
}
for(const b of tabs)b.onclick=()=>{active=b.dataset.log;render()};
function fields(){
  const test=kind.value==='test';
  $('measurements').hidden=$('measurements').disabled=!test;
  note.placeholder=t(kind.value+'_hint');
  photo.required=!test;
}
kind.onchange=fields;
$('record-new').onclick=()=>{
  form.reset();kind.value=active;fields();
  const now=new Date();
  day.max=day.value=new Date(now.getTime()-60000*now.getTimezoneOffset()).toISOString().slice(0,10);
  $('entry-error').textContent='';
  editor.showModal();
};
for(const d of [editor,zoom])d.querySelector('button').onclick=()=>d.close();
note.oninput=()=>note.setCustomValidity('');
form.onsubmit=async e=>{
  e.preventDefault();
  if(!note.value.trim()){note.setCustomValidity(t('record_note'));note.reportValidity();return}
  const file=photo.files[0],record={kind:kind.value,date:day.value,note:note.value.trim()};
  $('entry-save').disabled=true;
  try{
    if(file){
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('file');
      record.photo=await dataURL(file);
      const probe=new Image();probe.src=record.photo;await probe.decode();
    }
    if(record.kind==='test')for(const key of measures){
      const input=form.elements.namedItem(key);
      if(input.value)record[key]=input.valueAsNumber;
    }
    record.id=await store('add',record);
    local.unshift(record);active=record.kind;render();editor.close();
  }catch(error){$('entry-error').textContent=t(error.message==='file'||error.name==='EncodingError'?'record_bad':'record_fail')}
  finally{$('entry-save').disabled=false}
};
$('record-export').onclick=()=>{
  const file=new Blob([JSON.stringify(local.map(({id,...fields})=>fields),null,2)],{type:'application/json'});
  const link=node('a');link.href=URL.createObjectURL(file);link.download='BIOBOX-records.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
window.addEventListener('biobox:langchange',()=>{render();fields()});
render();
async function load(){
  try{
    const result=await fetch('./records.json');
    if(!result.ok)throw Error('unavailable');
    published=(await result.json()).filter(r=>r&&typeof r.note==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&Number.isFinite(Date.parse(r.date))&&
      tabs.some(t=>t.dataset.log===r.kind)&&(!r.photo||/^(?:data:image\/(?:png|jpeg|webp);base64,|\.\/photos\/)/.test(r.photo))).map(r=>({...r,published:true}));
  }catch{message='record_error'}
  try{local=await store()}catch{message='record_fail'}
  if(!local.length&&published.length)active=published[0].kind;
  render();
}
load();
