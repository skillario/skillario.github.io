/* Medición anónima: sin cookies, sin guardar nada y sin datos de la persona. Solo suma en el recuento agregado de Cloudflare. */
(function(){var D=document,ya={},t=0;
function m(n){if(ya[n]||!D.body)return;ya[n]=1;var f=D.createElement('iframe');f.src='/m-'+n+'.html';f.title='Recuento';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:-9px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';D.body.appendChild(f)}
window.__m=m;if(window.top!==window)return;
setInterval(function(){if(D.visibilityState!=='visible')return;t++;if(t===30)m('30s');if(t===120)m('2min')},1000);
})();
/* Aviso de cookies + Google Analytics 4 (solo tras aceptar) + eventos de conversión */
(function(){
  var GA='G-F0674QJ61M', KEY='ck_consent', d=document, ok=null;
  try{ ok=localStorage.getItem(KEY); }catch(e){}
  var loaded=false;
  function load(){
    if(loaded) return; loaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){dataLayer.push(arguments);};
    gtag('js',new Date());
    gtag('config',GA,{anonymize_ip:true});
    var s=d.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+GA; d.head.appendChild(s);
  }
  function ev(name,params){ if(loaded&&window.gtag) gtag('event',name,params||{}); if(window.__m) __m(/^copiar|descarga/.test(name)?'copia':/payhip/.test(name)?'compra':'uso'); }
  window.__ev=ev;
  function save(v){ try{localStorage.setItem(KEY,v);}catch(e){} ok=v; if(v==='1') load(); hide(); }
  var bar;
  function hide(){ if(bar) bar.remove(); bar=null; }
  function show(){
    if(bar) return;
    bar=d.createElement('div');
    bar.setAttribute('role','dialog'); bar.setAttribute('aria-label','Cookies');
    bar.style.cssText='position:fixed;left:12px;right:12px;bottom:calc('+(16)+'px + env(safe-area-inset-bottom));z-index:9999;max-width:520px;margin:0 auto;background:#fff;color:#32121f;padding:14px 16px;border-radius:24px;font:400 16px/1.4 Outfit,-apple-system,system-ui,sans-serif;box-shadow:0 20px 50px -14px rgba(120,30,15,.5);display:flex;flex-wrap:wrap;gap:10px;align-items:center';
    bar.innerHTML='<p style="margin:0;flex:1 1 260px">Usamos cookies de análisis (Google Analytics) para saber qué páginas y herramientas te sirven. Solo si aceptas. <a href="legal.html" style="color:inherit">Más información</a></p>'+
      '<span style="display:flex;gap:8px"><button type="button" data-ck="0" style="font:inherit;padding:8px 14px;border-radius:24px;border:0;background:#ffe3d5;color:inherit;cursor:pointer">Rechazar</button>'+
      '<button type="button" data-ck="1" style="font:inherit;padding:8px 14px;border-radius:24px;border:0;background:#32121f;color:#fff;cursor:pointer">Aceptar</button></span>';
    bar.addEventListener('click',function(e){var b=e.target.closest('[data-ck]'); if(b) save(b.getAttribute('data-ck'));});
    d.body.appendChild(bar);
  }
  function init(){
    if(ok==='1') load(); else if(ok!=='0') show();
    /* enlace para cambiar la elección en el pie */
    var base=(d.querySelector('footer .base')||d.querySelector('footer'));
    if(base){ var a=d.createElement('a'); a.href='#'; a.textContent='Cookies'; a.style.cursor='pointer';
      a.addEventListener('click',function(e){e.preventDefault(); try{localStorage.removeItem(KEY);}catch(_){} ok=null; show();});
      base.appendChild(a); }
    /* eventos */
    d.addEventListener('click',function(e){
      var a=e.target.closest('a[href]'); if(!a) return; var h=a.getAttribute('href')||'';
      if(/payhip\.com/.test(h)) ev('clic_payhip',{producto:(h.match(/\/b\/(\w+)/)||[])[1]||'tienda',pagina:location.pathname,texto:(a.textContent||'').trim().slice(0,60)});
      else if(/\.(pdf|zip)(\?|$)/i.test(h)) ev('descarga_gratis',{archivo:h.split('/').pop(),pagina:location.pathname});
      else if(/^mailto:/.test(h)) ev('clic_correo',{pagina:location.pathname});
    },true);
    var used=false, form=d.querySelector('#herramienta');
    if(form){ form.addEventListener('input',function(){ if(used) return; used=true; ev('uso_comparador',{pagina:location.pathname}); },true); }
  }
  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',init); else init();
})();
