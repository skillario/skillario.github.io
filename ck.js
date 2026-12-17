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
  function ev(name,params){ if(loaded&&window.gtag) gtag('event',name,params||{}); }
  window.__ev=ev;
  function save(v){ try{localStorage.setItem(KEY,v);}catch(e){} ok=v; if(v==='1') load(); hide(); }
  var bar;
  function hide(){ if(bar) bar.remove(); bar=null; }
  function show(){
    if(bar) return;
    bar=d.createElement('div');
    bar.setAttribute('role','dialog'); bar.setAttribute('aria-label','Cookies');
    bar.style.cssText='position:fixed;left:12px;right:12px;bottom:calc('+(innerWidth<861?76:16)+'px + env(safe-area-inset-bottom));z-index:9999;max-width:520px;margin:0 auto;background:rgba(255,255,255,.94);backdrop-filter:blur(20px);color:#1d1d1f;padding:14px 16px;border-radius:20px;font:400 14px/1.4 -apple-system,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.18);display:flex;flex-wrap:wrap;gap:10px;align-items:center';
    bar.innerHTML='<p style="margin:0;flex:1 1 260px">Usamos cookies de análisis (Google Analytics) para saber qué páginas y herramientas te sirven. Solo si aceptas. <a href="legal.html" style="color:inherit">Más información</a></p>'+
      '<span style="display:flex;gap:8px"><button type="button" data-ck="0" style="font:inherit;padding:8px 14px;border-radius:999px;border:0;background:#e8e8ed;color:inherit;cursor:pointer">Rechazar</button>'+
      '<button type="button" data-ck="1" style="font:inherit;padding:8px 14px;border-radius:999px;border:0;background:#1d1d1f;color:#fff;cursor:pointer">Aceptar</button></span>';
    bar.addEventListener('click',function(e){var b=e.target.closest('[data-ck]'); if(b) save(b.getAttribute('data-ck'));});
    d.body.appendChild(bar);
  }
  function init(){
    if(ok==='1') load(); else if(ok!=='0') show();
    /* enlace para cambiar la elección en el pie */
    var base=d.querySelector('.foot .base, footer .base, footer');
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
