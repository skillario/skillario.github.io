(()=>{'use strict';
const R=[...document.querySelectorAll('.rx')];if(!R.length)return;
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
R.forEach(rk=>{
  const cs=[...rk.querySelectorAll('.rx-c,.rx-l li')];cs.forEach((c,i)=>c.style.setProperty('--i',i));
  if(!quieto&&'IntersectionObserver' in window){rk.setAttribute('data-anim','');
    const io=new IntersectionObserver(e=>{e.forEach(x=>{if(x.isIntersecting){rk.classList.add('on');io.disconnect()}})},{rootMargin:'0px 0px -8% 0px'});io.observe(rk)}
  rk.querySelectorAll('.rx-c').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true}));
  const bs=[...rk.querySelectorAll('.rx-f button')],voz=rk.querySelector('.rx-voz');
  bs.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.c||'';let n=0;
    bs.forEach(x=>x.setAttribute('aria-pressed',x===b));
    rk.querySelectorAll('.rx-c').forEach(c=>{const si=!f||(c.dataset.c||'').split(' ').includes(f);c.classList.toggle('off',!si);if(si)n++});
    if(voz)voz.textContent=f?n+' de 10 destacan en '+b.textContent.toLowerCase():'Las 10';}));
});
})();
