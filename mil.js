/* Explorador: compone cada prompt al vuelo con la plantilla y el contexto. Nada que descargar dos veces */
(function(){'use strict';
var D=document,R=D.querySelector('[data-mil]');if(!R||!window.MIL)return;
var M=window.MIL,q=function(s){return R.querySelector(s)},esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})},nor=function(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()};
var g=0,c=0,k=0,x=0,quien=q('#mq'),que=q('#mx'),lis=q('.mli'),bus=q('#mb'),cta=q('.cta'),pes=q('.mge'),fr=q('.mfr'),sec=q('.mse'),mas=q('.mma');
function une(G,C,it,v,b){var f=it[3].split('{x}').join(v).replace(/([?!])\./g,'$1');return C[3]+(C[3].indexOf('\n')>0?'\n':' ')+f+'\n\n'+b+'\n\n'+C[4]}
function marca(t){return esc(t).replace(/\[[^\]]+\]/g,'<mark>$&</mark>')}
function ancho(s){var o=s.options[s.selectedIndex],m=D.createElement('span');m.className='mmi';m.textContent=o?o.text:'';s.parentNode.appendChild(m);s.style.width=Math.ceil(m.getBoundingClientRect().width)+'px';m.remove()}
function fila(G,C,it,v,t,b,sub){return '<details class="px"><summary><b>'+esc(t)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':'')+'</summary><div class="mcu"><pre class="tx" tabindex="0">'+marca(une(G,C,it,v,b))+'</pre><div class="acc"><button class="b a" type="button" data-cop>Copiar prompt</button></div></div></details>'}
function grupos(){pes.innerHTML=M.map(function(G,i){return '<button class="fi" type="button" data-g="'+i+'" aria-pressed="'+(i===g)+'">'+esc(G[1])+'</button>'}).join('')}
var ORD=window.MIL_SEC||[];
function llena(){var G=M[g],L=G[3].map(function(C,i){return[C[1],i,C[0]]}),o=function(a){return '<option value="'+a[1]+'">'+esc(a[0])+'</option>'},al=function(a,b){return a[0].localeCompare(b[0],'es')};
 quien.innerHTML=g===0&&ORD.length?ORD.map(function(S){return '<optgroup label="'+esc(S[0])+'">'+L.filter(function(a){return S[1].indexOf(a[2])>=0}).sort(al).map(o).join('')+'</optgroup>'}).join(''):L.sort(al).map(o).join('');quien.value=c}
function llena2(){var C=M[g][3][c],n=C[5].length;que.innerHTML=C[5].map(function(it,i){var o=it[1].map(function(v,j){return '<option value="'+i+'.'+j+'">'+esc(v)+'</option>'}).join('');return n>1?'<optgroup label="'+esc(it[0])+'">'+o+'</optgroup>':o}).join('');que.value=k+'.'+x;q('.msobre').hidden=n===1&&C[5][0][1].length===1}
function cuantos(){var C=M[g][3][c],n=0;M[g][4][C[5][k][2]].forEach(function(S){S[1].forEach(function(p){if(C[6].indexOf(p[0])<0)n++})});return n}
function pinta(){var G=M[g],C=G[3][c],it=C[5][k],v=it[1][x],T=G[4][it[2]],h='';
 grupos();ancho(quien);ancho(que);sec.innerHTML=T.length>1?T.map(function(S,i){return '<a class="fi" href="#m'+i+'">'+esc(S[0])+'</a>'}).join(''):'';
 T.forEach(function(S,i){var P=S[1].filter(function(p){return C[6].indexOf(p[0])<0});if(P.length)h+='<section class="col" id="m'+i+'"><h2>'+esc(S[0])+'</h2>'+P.map(function(p){return fila(G,C,it,v,p[0],p[1])}).join('')+'</section>'});
 lis.innerHTML=h;mas.hidden=true;cta.textContent=cuantos()+' prompts para esto';try{history.replaceState(null,'','?g='+G[0]+'&q='+C[0]+'&s='+k+'.'+x)}catch(e){}}
function elige(a,b,d,e){g=a;c=b;k=d;x=e;llena();llena2();pinta()}
/* buscar: cruza lo que escribes con el contexto y con la plantilla, y enseña primero lo que acierta en los dos */
var IX=null,RE=[],ve=0;function indice(){IX=M.map(function(G,i){return{c:G[3].map(function(C){return nor(C[1]+' '+C[2]+' '+C[0])}),i:G[3].map(function(C){return C[5].map(function(t){return t[1].map(nor)})}),p:G[4].map(function(T){return T.map(function(S){return S[1].map(function(p){return nor(S[0]+' '+p[0]+' '+p[1])})})}),t:G[4].map(function(T){return T.map(function(S){return S[1].map(function(p){return nor(p[0])})})})}})}
var VAC=' de la el los las un una para con mi mis que por en al del y o a quiero necesito como prompt prompts hacer '.split(' ');
/* palabras que la gente usa y las plantillas dicen de otra forma */
var SIN={queja:'malentendido|error|critica|enfad|reclam',enfad:'malentendido|critica|enfad',presupues:'presupuesto|propuesta|precio',caro:'precio|pienso|pequeno',oferta:'bono|pequeno|precio',cobr:'factura|precio|coste',anuncio:'cartel|folleto|titulo',publicida:'cartel|folleto|historia',resumen:'resum|chuleta|cinco frases',resum:'resum|chuleta',curricu:'curriculum',currículum:'curriculum',sueld:'sueldo|mejora',itinerar:'reparte los dias',maleta:'maleta',whatsapp:'whatsapp|mensaje',correo:'correo|mensaje',logo:'imagen'};
function tiene(t,w){if(t.indexOf(w)>=0)return true;for(var k in SIN)if(w.indexOf(k)===0||k.indexOf(w)===0&&w.length>3)return SIN[k].split('|').some(function(z){return t.indexOf(z)>=0});return false}
function busca(t){var P=nor(t).split(/[^a-z0-9ñ]+/).filter(function(w){return w.length>2&&VAC.indexOf(w)<0}).map(function(w){return w.length>5?w.slice(0,-2):w});if(!P.length)return null;if(!IX)indice();var o=[];
 M.forEach(function(G,a){var I=IX[a];G[3].forEach(function(C,b){var mc=P.map(function(w){return I.c[b].indexOf(w)>=0});C[5].forEach(function(it,d){it[1].forEach(function(v,e){var mi=P.map(function(w,n){return mc[n]||I.i[b][d][e].indexOf(w)>=0}),ni=mi.filter(Boolean).length;if(!ni&&b)return;
   G[4][it[2]].forEach(function(S,s){S[1].forEach(function(p,r){if(C[6].indexOf(p[0])>=0)return;var n=0,tt=0;P.forEach(function(w,z){var pp=tiene(I.p[it[2]][s][r],w);if(mi[z]||pp)n++;if(tiene(I.t[it[2]][s][r],w))tt++});if(n===P.length||n>=2&&n>=P.length-1)o.push([n*10+tt*3+ni,a,b,d,e,s,r])})})})})})});
 o.sort(function(m,n){return n[0]-m[0]});return o}
function muestra(){var h='';RE.slice(0,ve).forEach(function(r){var G=M[r[1]],C=G[3][r[2]],it=C[5][r[3]],v=it[1][r[4]],p=G[4][it[2]][r[5]][1][r[6]];h+=fila(G,C,it,v,p[0],p[1],C[1]+', '+v)});lis.innerHTML=h?'<section class="col">'+h+'</section>':'<div class="vac"><h3>No hay ninguno con esas palabras</h3><p>Prueba con menos palabras, rellena la frase de arriba o <a href="biblioteca.html">mira en la biblioteca</a>.</p></div>';mas.hidden=RE.length<=ve}
var ti=0;bus.addEventListener('input',function(){clearTimeout(ti);ti=setTimeout(function(){var r=busca(bus.value);R.classList.toggle('bsc2',!!r);if(!r)return pinta();RE=r;ve=40;sec.innerHTML='';cta.textContent=r.length.toLocaleString('es-ES')+(r.length===1?' resultado':' resultados');muestra()},160)});
mas.onclick=function(){ve+=40;muestra()};
pes.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(b){bus.value='';R.classList.remove('bsc2');elige(+b.getAttribute('data-g'),0,0,0)}});
quien.onchange=function(){elige(g,+quien.value,0,0)};que.onchange=function(){var v=que.value.split('.');k=+v[0];x=+v[1];pinta()};
q('.mal').onclick=function(){var a=Math.random()*M.length|0,b=Math.random()*M[a][3].length|0,d=Math.random()*M[a][3][b][5].length|0;bus.value='';R.classList.remove('bsc2');elige(a,b,d,Math.random()*M[a][3][b][5][d][1].length|0)};
R.addEventListener('click',function(e){var b=e.target.closest('[data-cop]');if(!b)return;var t=b.closest('.mcu').querySelector('pre').textContent,ok=function(){b.textContent='Copiado';D.getElementById('voz').textContent='Prompt copiado';setTimeout(function(){b.textContent='Copiar prompt'},1800)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,sel);else sel();function sel(){var s=getSelection(),r=D.createRange();r.selectNodeContents(b.closest('.mcu').querySelector('pre'));s.removeAllRanges();s.addRange(r);b.textContent='Seleccionado: cópialo'}});
var U=new URLSearchParams(location.search),a0=Math.max(0,M.findIndex(function(G){return G[0]===U.get('g')})),b0=Math.max(0,M[a0][3].findIndex(function(C){return C[0]===U.get('q')})),s0=(U.get('s')||'0.0').split('.').map(Number),i0=M[a0][3][b0][5];if(!i0[s0[0]]||!i0[s0[0]][1][s0[1]])s0=[0,0];elige(a0,b0,s0[0],s0[1]);
var t0=U.get('b');if(t0){bus.value=t0;bus.dispatchEvent(new Event('input'))}
(D.fonts&&D.fonts.ready||Promise.resolve()).then(function(){ancho(quien);ancho(que)});addEventListener('resize',function(){ancho(quien);ancho(que)});
})();
