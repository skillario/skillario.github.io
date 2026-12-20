/* ProSkillKit · Siguiente paso tras copiar un prompt */
(()=>{'use strict';
const ficha=document.querySelector('[data-ficha]');if(!ficha)return;
const css=`.sg{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;width:min(560px,calc(100vw - 20px));transform:translate(-50%,130%);transition:transform .55s cubic-bezier(.2,1.3,.4,1);background:#fff;color:#32121f;border:1px solid #f6dccf;border-radius:26px;box-shadow:0 30px 60px -20px rgba(50,18,31,.35);padding:18px 18px 16px;font-family:inherit}
.sg.ver{transform:translate(-50%,0)}
.sg h2{margin:0;padding-right:40px;font-size:19px;line-height:1.2;letter-spacing:-.015em;display:flex;align-items:center;gap:9px}
.sg h2 i{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#32121f;color:#8ff5e4;font-style:normal;font-size:14px}
.sg p{margin:8px 0 0;font-size:15px;line-height:1.4;color:#75505a}
.sg .ias{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:12px}
.sg .ias a{display:grid;place-items:center;min-height:46px;border-radius:99px;background:#32121f;color:#fff;font-weight:600;font-size:15px;text-decoration:none}
.sg .ias a:active{transform:scale(.97)}
.sg .ot{margin-top:14px;padding-top:12px;border-top:1px solid #f6dccf}
.sg .ot b{display:block;font:600 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#75505a}
.sg .ot a{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px;padding:11px 14px;border-radius:16px;background:#fff1e9;color:#32121f;text-decoration:none;font-weight:600;font-size:15.5px;line-height:1.25}
.sg .ot a::after{content:"→";flex:none}
.sg .x{position:absolute;right:12px;top:12px;width:36px;height:36px;border-radius:50%;border:0;background:#fff1e9;color:#32121f;font-size:20px;line-height:1;cursor:pointer}
.sg a:focus-visible,.sg .x:focus-visible{outline:2px solid #d2320f;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.sg{transition:none}}`;
let caja=null,visto=false;
function crear(){
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const rel=[...document.querySelectorAll('.rej a.fc')].slice(0,2).map(a=>{const h=a.querySelector('h3');return `<a href="${a.getAttribute('href')}">${h?h.textContent:a.textContent}</a>`}).join('');
  caja=document.createElement('section');caja.className='sg';caja.setAttribute('role','dialog');caja.setAttribute('aria-labelledby','sg-t');
  caja.innerHTML=`<button class="x" type="button" aria-label="Cerrar">×</button><h2 id="sg-t"><i aria-hidden="true">✓</i>Copiado. Ahora pégalo en tu IA</h2><p>Abre una y pega el texto. Si queda algo entre [corchetes], cámbialo por tus datos.</p>
<div class="ias"><a href="https://chatgpt.com/" target="_blank" rel="noopener" data-ia="chatgpt">ChatGPT</a><a href="https://claude.ai/new" target="_blank" rel="noopener" data-ia="claude">Claude</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener" data-ia="gemini">Gemini</a></div>
${rel?`<div class="ot"><b>Y después, prueba</b>${rel}</div>`:''}`;
  document.body.appendChild(caja);
  caja.querySelector('.x').addEventListener('click',cerrar);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});
  caja.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&window.gtag)try{gtag('event','siguiente_paso',{destino:a.dataset.ia||a.getAttribute('href')})}catch(_){}});
}
function abrir(){if(!caja)crear();requestAnimationFrame(()=>requestAnimationFrame(()=>caja.classList.add('ver')));}
function cerrar(){if(caja)caja.classList.remove('ver');}
document.addEventListener('click',e=>{if(e.target.closest('[data-copiar]')&&!visto){visto=true;setTimeout(abrir,1800)}},true);
})();
