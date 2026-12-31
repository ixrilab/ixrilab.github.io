(() => {
 const controls = [...document.querySelectorAll('.choose')];
 const count=controls.length;
 function select(active) {
   controls.forEach(button => {
     const selected=button===active;
     if(!selected && button.closest('article').querySelector('video'))stopPlayback();
     button.setAttribute('aria-expanded',String(selected));
     button.setAttribute('aria-disabled',String(selected));
     button.querySelector('.sign path').setAttribute('d',selected?'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0':'M4 12h16M12 4v16');
   });
 }
 controls.forEach((button,i) => {
   button.addEventListener('click', () => select(button));
   button.addEventListener('keydown', event => {
     const next = {ArrowDown:(i+1)%count,ArrowUp:(i+count-1)%count,Home:0,End:count-1}[event.key];
     if (next === undefined) return;
     event.preventDefault();
     select(controls[next]);
     controls[next].focus();
   });
 });
 function followHash(){
   const target = controls.find(b=>b.closest('article').id===location.hash.slice(1));
   if(target)select(target);
 }
 select(controls[0]);
 followHash();
 window.addEventListener('hashchange',followHash);
})();
