/* ProSkillKit Rescue · interfaz del diagnóstico */
(function () {
  'use strict';
  var R = window.PSKRescue; if (!R) return;
  var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return n.toLocaleString('es-ES'); };

  /* ZIP sin compresión: una carpeta con SKILL.md, lista para subir a Claude */
  var CRC = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    var csize = central.reduce(function (a, b) { return a + b.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
  }
  function save(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function track(n, p) { if (window.__ev) window.__ev(n, p); }

  function verdict(s) { return s >= 85 ? 'Bien planteado' : s >= 60 ? 'Mejorable' : s >= 35 ? 'Va a fallar a menudo' : 'Casi seguro que falla'; }

  function mount(el) {
    var sym = el.getAttribute('data-symptom') || 'medias';
    var ex = el.querySelector('template') ? el.querySelector('template').innerHTML.trim().replace(/&amp;/g, '&') : '';
    var uid = 'rx' + Math.random().toString(36).slice(2, 7);
    el.innerHTML =
      '<fieldset class="rx-sym"><legend>¿Qué te pasa con la IA?</legend>' +
      Object.keys(R.SYMPTOMS).map(function (k) { return '<label><input type="radio" name="' + uid + '" value="' + k + '"' + (k === sym ? ' checked' : '') + '><span>' + R.SYMPTOMS[k].t + '</span></label>'; }).join('') +
      '</fieldset>' +
      '<div class="rx-grid"><div class="rx-in">' +
      '<label class="rx-lab" for="' + uid + 't">Pega lo que le pediste: instrucciones, prompt o un trozo de la conversación</label>' +
      '<div class="rx-ed"><div class="rx-bd" aria-hidden="true"></div><textarea id="' + uid + 't" spellcheck="false"></textarea></div>' +
      '<div class="rx-bar"><span class="rx-tk"></span><button type="button" class="rx-clear">Vaciar</button><button type="button" class="rx-go">Diagnosticar gratis</button></div>' +
      '<p class="rx-priv">El análisis se hace en tu navegador. El texto no se envía a ningún sitio.</p>' +
      '</div><div class="rx-out" aria-live="polite"></div></div>';

    var ta = el.querySelector('textarea'), bd = el.querySelector('.rx-bd'), out = el.querySelector('.rx-out'), tk = el.querySelector('.rx-tk');
    var last = null, focus = -1, ran = false;
    ta.value = ex;

    function backdrop() {
      var text = ta.value, marks = [];
      if (last) last.issues.forEach(function (is, n) { is.ranges.forEach(function (r) { marks.push({ s: r[0], e: r[1], sev: is.sev, n: n }); }); });
      marks.sort(function (a, b) { return a.s - b.s || b.e - a.e; });
      var html = '', pos = 0;
      marks.forEach(function (m) {
        if (m.s < pos) return;
        html += esc(text.slice(pos, m.s)) + '<mark class="s' + m.sev + (m.n === focus ? ' on' : '') + '">' + esc(text.slice(m.s, m.e)) + '</mark>';
        pos = m.e;
      });
      bd.innerHTML = html + esc(text.slice(pos)) + '\n';
      bd.scrollTop = ta.scrollTop;
    }
    function render() {
      var r = last;
      if (!r || !ta.value.trim()) { out.innerHTML = '<div class="rx-empty"><p>Pega un texto o deja el ejemplo y pulsa <b>Diagnosticar gratis</b>.</p></div>'; return; }
      var list = r.issues.map(function (is, n) {
        return '<li class="s' + is.sev + (n === focus ? ' on' : '') + '" data-n="' + n + '"><button type="button" aria-expanded="' + (n === focus) + '"><i></i><span>' + esc(is.title) + '</span></button>' +
          '<div class="rx-d"><p>' + esc(is.why) + '</p><p class="rx-fix">' + esc(is.fix) + '</p></div></li>';
      }).join('');
      var needs = r.needs.length ? '<div class="rx-needs"><h4>Para hacerlo bien, Claude necesita</h4><ul>' + r.needs.map(function (n) { return '<li><b>' + esc(n.t) + '</b>: ' + esc(n.why) + '</li>'; }).join('') + '</ul></div>' : '';
      var fixedTk = R.tokens(r.fixed);
      out.innerHTML =
        '<div class="rx-score" style="--v:' + r.score + '"><b>' + r.score + '</b><span>de 100</span><em>' + verdict(r.score) + '</em></div>' +
        (r.issues.length ? '<p class="rx-n">' + (r.issues.length === 1 ? 'Un problema' : r.issues.length + ' problemas') + ', del más grave al más leve. Toca uno para verlo en tu texto.</p><ol class="rx-list">' + list + '</ol>'
          : '<p class="rx-n">No vemos fallos en las reglas que comprobamos. Si aun así falla, el problema puede estar en lo que no aparece en el texto: archivos, conectores o la longitud de la conversación.</p>') +
        needs +
        '<div class="rx-act"><button type="button" class="rx-show">Ver versión corregida</button><button type="button" class="rx-zip">Descargar como skill (.zip)</button></div>' +
        '<div class="rx-fixd" hidden><div class="rx-fh"><span>Versión corregida · ≈ ' + fmt(fixedTk) + ' tokens. Rellena lo que va entre corchetes.</span><button type="button" class="rx-copy">Copiar</button></div><pre>' + esc(r.fixed) + '</pre></div>' +
        '<p class="rx-small">Tokens estimados con ≈ 3,6 caracteres por token; la cifra real depende del modelo.' + (r.saved ? ' Quitando repeticiones y relleno ahorras ≈ ' + fmt(r.saved) + ' tokens cada vez que se relee.' : '') + '</p>';
    }
    function run(user) {
      last = R.analyze(ta.value, sym); focus = -1;
      tk.textContent = ta.value.trim() ? '≈ ' + fmt(R.tokens(ta.value)) + ' tokens' : '';
      backdrop(); render();
      if (user) { ran = true; track('diagnostico', { sintoma: sym, nota: last.score }); }
    }
    var tmr;
    ta.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(function () { run(false); }, 260); });
    ta.addEventListener('scroll', function () { bd.scrollTop = ta.scrollTop; });
    el.querySelector('.rx-go').addEventListener('click', function () {
      run(true); out.classList.remove('pop'); void out.offsetWidth; out.classList.add('pop');
      if (innerWidth < 900) out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    el.querySelector('.rx-clear').addEventListener('click', function () { ta.value = ''; run(false); ta.focus(); });
    el.querySelectorAll('.rx-sym input').forEach(function (i) { i.addEventListener('change', function () { sym = i.value; run(false); }); });
    out.addEventListener('click', function (e) {
      var li = e.target.closest('.rx-list li');
      if (li && e.target.closest('button')) { var n = +li.getAttribute('data-n'); focus = focus === n ? -1 : n; backdrop(); render(); var m = bd.querySelector('mark.on'); if (m) ta.scrollTop = Math.max(0, m.offsetTop - 40); return; }
      if (e.target.closest('.rx-show')) { var f = out.querySelector('.rx-fixd'); f.hidden = !f.hidden; e.target.textContent = f.hidden ? 'Ver versión corregida' : 'Ocultar versión corregida'; return; }
      if (e.target.closest('.rx-copy')) { navigator.clipboard && navigator.clipboard.writeText(last.fixed).then(function () { e.target.textContent = 'Copiado'; setTimeout(function () { e.target.textContent = 'Copiar'; }, 1600); }); return; }
      if (e.target.closest('.rx-zip')) { var slug = R.SYMPTOMS[sym].slug; save(zip([{ name: slug + '/SKILL.md', text: last.skill }]), slug + '.zip'); track('descarga_skill', { sintoma: sym }); }
    });
    run(false);
    el.rescue = { setText: function (t) { ta.value = t; run(true); } };
  }
  document.querySelectorAll('[data-rescue]').forEach(mount);
})();
