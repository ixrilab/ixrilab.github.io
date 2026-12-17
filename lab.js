const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
function expand(open){
  menu.setAttribute('aria-expanded',open);
  menu.textContent=open?'Close':'Menu';
  nav.classList.toggle('open',open);
}
menu.onclick=()=>expand(!nav.classList.contains('open'));
nav.onclick=()=>expand(false);
document.addEventListener('keydown',event=>{if(event.key==='Escape')expand(false)});
const dialog=document.querySelector('dialog'),player=dialog.querySelector('video');
const demos=[...document.querySelectorAll('[data-demo]')];
function play(index,reel){
 const btn=demos[index];
 document.querySelector('#demo-title').textContent=(reel?(index+1)+' / '+demos.length+'   ·   ':'')+btn.closest('article').querySelector('h3').textContent;
 player.src='media/'+btn.dataset.demo+(reel?'-home':'-research')+'.mp4';
 if(!dialog.open)dialog.showModal();
 player.onended=()=>{if(reel && index+1<demos.length)play(index+1,true)};
 player.play().catch(()=>{});
}
document.querySelector('[data-reel]')?.addEventListener('click',()=>play(0,true));
demos.forEach((btn,i)=>btn.onclick=()=>play(i,false));
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{player.pause();player.removeAttribute('src');player.load()};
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
   for(const option of fields.project.options){
     option.hidden=!!(area && option.value && option.dataset.area!==area);
     if(option.hidden && option.selected)fields.project.value='';
   }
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
