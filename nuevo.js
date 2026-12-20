(function(){'use strict';var D=document,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* escáner de la portada: el haz enciende las palabras; las inventadas, en naranja */
var z=D.querySelector('[data-esn]');if(z){var C=JSON.parse(D.getElementById('casos').textContent),tx=z.querySelector('.tx2'),hz=z.querySelector('.haz'),ve=z.querySelector('.ver2'),qe=z.querySelector('.qe'),pu=[].slice.call(z.querySelectorAll('.pun button')),n=0,p=0,W=[],t0=0,mano=false,vis=true,esp=0;
 var NL=1,LH=1;
 function mide(){var r=tx.getBoundingClientRect(),Y=[];W.forEach(function(w){var b=w.e.getBoundingClientRect();w.y=Math.round(b.top-r.top);if(!Y.some(function(y){return Math.abs(y-w.y)<8}))Y.push(w.y);LH=b.height;w.c=(b.left+b.width/2-r.left)/r.width});Y.sort(function(a,b){return a-b});NL=Y.length;W.forEach(function(w){w.l=Y.findIndex(function(y){return Math.abs(y-w.y)<8});w.x=(w.l+w.c)/NL});tx.Y=Y}
 function pon(i){n=(i+C.length)%C.length;var c=C[n];tx.textContent='';W=[];c.t.forEach(function(q){q[0].split(/\s+/).forEach(function(s){var e=D.createElement('span');e.textContent=s;if(q[1])e.className='m';tx.append(e,' ');W.push({e:e})})});qe.textContent=c.q;ve.querySelector('[data-f]').textContent=c.f;ve.querySelector('[data-a]').textContent=c.a;ve.querySelector('a').href=c.u;ve.classList.remove('on');pu.forEach(function(b,j){b.setAttribute('aria-pressed',j===n)});mide();p=0;esp=0;pinta()}
 function pinta(){var q=Math.min(p,.9999)*NL,l=Math.floor(q),ult=W[W.length-1];hz.style.transform='translate('+((q-l)*tx.clientWidth)+'px,'+(tx.Y[l]||0)+'px)';hz.style.height=LH+'px';W.forEach(function(w){w.e.classList.toggle('l',w.x<=p)});var todo=ult.x<=p;hz.style.opacity=todo&&!mano?0:1;if(todo){ve.classList.add('on');if(!mano)p=1}}
 function paso(t){var d=Math.min(50,t-t0);t0=t;if(vis&&!mano){if(p<1){p=Math.min(1,p+d/(1250*NL));pinta()}else{esp+=d;if(esp>5600&&!z.matches(':focus-within'))pon(n+1)}}requestAnimationFrame(paso)}
 pu.forEach(function(b,i){b.onclick=function(){pon(i);if(quieto){p=1;pinta()}}});
 pon(0);if(quieto){p=1;pinta()}else{z.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!e.target.closest('.tx2'))return;mano=true;var r=tx.getBoundingClientRect();var l=0;tx.Y.forEach(function(y,i){if(e.clientY-r.top>=y)l=i});p=(l+Math.max(0,Math.min(.9999,(e.clientX-r.left)/r.width)))/NL;esp=0;pinta()});z.addEventListener('pointerleave',function(){mano=false});new IntersectionObserver(function(x){vis=x[0].isIntersecting}).observe(z);requestAnimationFrame(paso)}
 addEventListener('resize',function(){mide();pinta()});if(D.fonts)D.fonts.ready.then(function(){mide();pinta()})}
/* copiar en páginas de actualidad */
D.addEventListener('click',function(e){var b=e.target.closest('[data-cop]');if(!b)return;var s=b.closest('.pmt').querySelector('pre').textContent;navigator.clipboard.writeText(s).then(function(){var a=b.textContent;b.textContent='Copiado';setTimeout(function(){b.textContent=a},1800)},function(){var r=D.createRange();r.selectNodeContents(b.closest('.pmt').querySelector('pre'));getSelection().removeAllRanges();getSelection().addRange(r)})});
/* del cierre de la portada a «Arregla mi prompt», sin mandar el texto a ningún servidor */
var fo=D.querySelector('[data-cierre]');if(fo)fo.addEventListener('submit',function(){try{sessionStorage.setItem('psk_pega',fo.querySelector('textarea').value)}catch(e){}});
var di=/\/arregla-mi-prompt(\.html)?$/.test(location.pathname)&&D.querySelector('main textarea');if(di){try{var v=sessionStorage.getItem('psk_pega');if(v){sessionStorage.removeItem('psk_pega');di.value=v;di.dispatchEvent(new Event('input',{bubbles:true}));di.scrollIntoView({block:'center'})}}catch(e){}}
/* filtro de la biblioteca */
var bu=D.querySelector('[data-bib]');if(bu){var L=[].slice.call(D.querySelectorAll('.bib li')),so=D.querySelector('[data-solo]'),ct=D.querySelector('[data-n]'),nm=function(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};
 var f=function(){var q=nm(bu.value).split(/\s+/).filter(Boolean),s=so.getAttribute('aria-pressed')==='true',k=0;L.forEach(function(l){var o=nm(l.textContent+' '+l.dataset.x),v=q.every(function(w){return o.indexOf(w)>=0})&&(!s||l.dataset.p);l.hidden=!v;if(v)k++});D.querySelectorAll('.gr2').forEach(function(g){g.hidden=!g.querySelector('li:not([hidden])')});ct.textContent=k?k+(k===1?' prompt':' prompts'):'Nada con esas palabras. Prueba con otra.'};
 bu.oninput=f;so.onclick=function(){so.setAttribute('aria-pressed',so.getAttribute('aria-pressed')!=='true');f()};var q0=new URLSearchParams(location.search);if(q0.get('q'))bu.value=q0.get('q');if(q0.has('probados'))so.setAttribute('aria-pressed','true');f()}
})();

/* pestañas del ranking */
(function(){var B=[].slice.call(document.querySelectorAll('[data-rk]'));B.forEach(function(b){b.onclick=function(){B.forEach(function(x){x.setAttribute('aria-pressed',x===b)});document.querySelectorAll('[data-rl]').forEach(function(l){l.hidden=l.dataset.rl!==b.dataset.rk});b.scrollIntoView({block:'nearest',inline:'nearest'})}})})();

/* abrir el prompt o la skill que pide la dirección */
(function(){function a(){var e=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1))),d=e&&e.querySelector('details.dsp');if(d){d.open=true;e.scrollIntoView()}}a();addEventListener('hashchange',a)})();
