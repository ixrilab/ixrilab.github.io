const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function expand(open){
  menu.setAttribute('aria-expanded',open);
  menu.textContent=open?'Close':'Menu';
  nav.classList.toggle('open',open);
}
menu.onclick=()=>expand(!nav.classList.contains('open'));
nav.onclick=()=>expand(false);
document.addEventListener('keydown',event=>{if(event.key==='Escape')expand(false)});
const demos=[...document.querySelectorAll('[data-demo]')];
const reelButton=document.querySelector('[data-reel]');
const reelPanel=document.querySelector('.reel-panel');
let active=null;
function stopPlayback(restoreFocus=false){
 if(!active)return;
 const {video,button}=active;
 active=null;
 video.pause();
 video.removeAttribute('src');
 video.load();
 video.remove();
 if(button===reelButton){
   reelPanel.hidden=true;
   document.querySelector('.intro').hidden=false;
 }else{
   button.style.visibility='';
   updateCaption(button,false);
 }
 if(restoreFocus)button.focus({preventScroll:true});
}
function updateCaption(button,playing){
 const caption=button.closest('.film')?.querySelector('.filmtext');
 if(!caption)return;
 caption.querySelector('.watch').textContent=playing?'Pause demo':'Watch demo';
 caption.classList.toggle('playing',playing);
}
function startPlayback(button,index){
 stopPlayback();
 const reel=button===reelButton;
 const video=document.createElement('video');
 video.controls=true;
 video.playsInline=true;
 video.muted=true;
 video.tabIndex=0;
 const frame=reel?reelPanel:button.parentElement;
 if(reel){
   document.querySelector('.intro').hidden=true;
   reelPanel.hidden=false;
   video.dataset.showreel='true';
 }else{
   button.style.visibility='hidden';
   video.poster=button.querySelector('img').src;
 }
 frame.append(video);
 active={video,button};
 function loadClip(){
   const demo=demos[index];
   const title=demo.dataset.title;
   if(reel)reelPanel.querySelector('strong').textContent=(index+1)+' / '+demos.length+' · '+title;
   video.setAttribute('aria-label',title+' demo');
   video.src='media/'+demo.dataset.demo+(reel?'-home':'-research')+'.mp4';
   video.play().catch(error=>{
     if(active?.video===video && error.name!=='AbortError')updateCaption(button,false);
   });
 }
 video.onplay=()=>updateCaption(button,true);
 video.onpause=()=>updateCaption(button,false);
 video.onended=()=>{
   if(active?.video!==video)return;
   if(reel && index+1<demos.length){index++;loadClip()}
   else stopPlayback(document.activeElement===video);
 };
 loadClip();
 video.focus({preventScroll:true});
}
demos.forEach((button,index)=>{
 button.onclick=()=>startPlayback(button,index);
 const caption=button.closest('.film')?.querySelector('.filmtext');
 if(caption)caption.onclick=()=>{
   if(active?.button!==button)return startPlayback(button,index);
   const v=active.video;
   if(v.paused)v.play().catch(()=>{});else v.pause();
 };
});
reelButton?.addEventListener('click',()=>startPlayback(reelButton,0));
reelPanel?.querySelector('button').addEventListener('click',()=>stopPlayback(true));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && !document.fullscreenElement && active)stopPlayback(true);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.video.pause()});
window.addEventListener('pagehide',()=>stopPlayback());
const form=document.querySelector('#filters');
if(form){
 const records=[...document.querySelectorAll('.record')];
 const fields=form.elements;
 const params=new URLSearchParams(location.search);
 for(const input of form.querySelectorAll('[name]')){
   if(input.type==='radio')continue;
   if(input.type==='checkbox')input.checked=params.has(input.name);
   else input.value=params.get(input.name)||'';
 }
 const area=params.get('area');
 if(area)fields.area.value=area;
 function filter(){
   const area=fields.area.value;
   const terms=fields.q.value.trim().toLowerCase().split(/\s+/);
   let count=0;
   for(const r of records){
     const d=r.dataset;
     r.hidden=!!((area&&!d.areas.split(' ').includes(area))||
       (fields.year.value&&d.year!==fields.year.value)||
       (fields.project.value&&!d.projects.split(' ').includes(fields.project.value))||
       (fields.scope.value&&d.scope!==fields.scope.value)||
       (fields.award.checked&&d.award!=='true')||
       !terms.every(t=>r.textContent.toLowerCase().includes(t)));
     if(!r.hidden)count++;
   }
   document.querySelector('#count').textContent=count?count+(count===1?' paper':' papers'):'No matches. Try a different search or reset the filters.';
   if(location.protocol!=='file:'){
     const query=new URLSearchParams([...new FormData(form)].filter(([,v])=>v));
     history.replaceState(null,'',location.pathname+(query.size?'?'+query:'')+location.hash);
   }
 }
 form.oninput=filter;
 form.onsubmit=e=>e.preventDefault();
 form.onreset=()=>setTimeout(filter,0);
 filter();
}
