/* ProSkillKit Rescue · diagnóstico por reglas, se ejecuta solo en el navegador */
(function (root) {
  'use strict';

  var SYMPTOMS = {
    medias: { t: 'Se queda a medias', slug: 'terminar-tareas' },
    ignora: { t: 'Ignora mis instrucciones', slug: 'seguir-instrucciones' },
    limite: { t: 'Gasta el límite enseguida', slug: 'ahorrar-consumo' },
    generico: { t: 'Responde genérico', slug: 'respuestas-concretas' }
  };

  var PAIRS = [
    { a: /\b(breve|corto|corta|conciso|concisa|resumido|resumida|pocas palabras|al grano)\b/i,
      b: /\b(detallad[oa]s?|extens[oa]|exhaustiv[oa]|muy complet[oa]|larg[oa]|con todo detalle|en profundidad)\b/i,
      t: 'Pides que sea breve y detallado a la vez' },
    { a: /\b(formal|de usted|trata de usted|serio|seria)\b/i,
      b: /\b(informal|cercan[oa]|de tú|tutea|tutéame|desenfadad[oa]|colegueo)\b/i,
      t: 'Pides un tono formal y cercano a la vez' },
    { a: /\b(en (una )?lista|en viñetas|con viñetas|puntos clave|en puntos)\b/i,
      b: /\b(sin listas|sin viñetas|en prosa|en párrafos|texto corrido)\b/i,
      t: 'Pides lista y texto corrido a la vez' },
    { a: /\bcon emojis?\b|\busa emojis?\b|\bpon emojis?\b/i,
      b: /\bsin emojis?\b|\bno (uses|pongas) emojis?\b|\bnada de emojis?\b/i,
      t: 'Pides emojis y que no los uses' },
    { a: /\b(rápido|rápida|ya mismo|cuanto antes|sin pensar mucho)\b/i,
      b: /\b(revisa(lo)? (todo|bien)|comprueba cada|con cuidado|sin errores|perfect[oa])\b/i,
      t: 'Pides rapidez y revisión minuciosa a la vez' }
  ];

  var VAGUE = /\b(mejor(alo|ar)?|más bonit[oa]|bonit[oa]|profesional|que quede bien|algo así|lo que sea|cosas|etc\.?|y tal|lo típico|optimiza(lo)?|arréglalo|potente|impactante|atractiv[oa])\b/gi;
  var FORMAT = /\b(formato|tabla|lista|viñetas|párrafos?|palabras|caracteres|líneas|columnas|markdown|json|csv|excel|pdf|asunto|título|apartados|secciones|plantilla|ejemplo|máximo|mínimo|\d+\s*(palabras|líneas|puntos|frases))\b/i;
  var DONE = /\b(cuando termines|al terminar|al final|termina(do)? cuando|entrega|entregable|resultado final|debe incluir|tiene que incluir|comprueba que|checklist|lista de comprobación|antes de dar(lo)? por)\b/i;
  var AUDIENCE = /\b(para (mis|un|una|el|la|los|las) (clientes?|jefe|equipo|lectores|usuarios|alumnos|seguidores|público|proveedor)|dirigido a|público objetivo|audiencia|quien lo lea)\b/i;
  var FILLER = /\b(por favor|porfa|si no es mucha molestia|si puedes|te lo agradecería|muchas gracias|gracias de antemano|como te dije antes|te lo repito|otra vez te digo|ya te lo he dicho)\b/gi;
  var NEG = /\b(no|nunca|jamás)\s+(hagas|pongas|uses|escribas|digas|inventes|añadas|incluyas|cambies|toques|borres)\b/gi;
  var SHOUT = /\b[A-ZÁÉÍÓÚÑ]{3,}(\s+[A-ZÁÉÍÓÚÑ]{2,})*\b/g;
  var RETRY = /\b(sigue|continúa|continua|te has cortado|se ha cortado|no has terminado|te has dejado|faltan?|otra vez|vuelve a|repite|no es lo que te ped[íi]|no me haces caso|ya te dije|límite|has alcanzado)\b/gi;
  var TASKVERB = /\b(haz|escribe|crea|redacta|busca|resume|traduce|revisa|analiza|calcula|prepara|genera|diseña|envía|manda|organiza|compara|corrige|añade|publica|sube|programa|actualiza|investiga|monta|configura|escríbeme|hazme|prepárame|redáctame|créame|búscame|resúmeme|tradúceme|revísame|mándame|envíame|dame|hazlo|escríbelo|prepáralo)\b/gi;
  var TASK1 = new RegExp(TASKVERB.source, 'i');
  var DONE1 = new RegExp(DONE.source, 'i');

  var NEEDS = [
    { re: /\b(gmail|correo|bandeja de entrada|emails?|e-mails?)\b/i, t: 'Conector de correo (Gmail u Outlook)', why: 'para que Claude lea o prepare correos sin que los copies' },
    { re: /\b(calendario|agenda|reuniones? de (mañana|hoy|la semana)|google calendar)\b/i, t: 'Conector de calendario', why: 'para consultar o crear citas' },
    { re: /\b(drive|google docs?|documento de google|carpeta compartida|onedrive|sharepoint)\b/i, t: 'Conector de Google Drive u OneDrive', why: 'para leer tus documentos directamente' },
    { re: /\b(excel|hoja de cálculo|google sheets|csv)\b/i, t: 'Adjuntar el archivo o conectar tu hoja de cálculo', why: 'Claude no puede leer un archivo que no le has dado' },
    { re: /\b(busca en internet|en internet|en la web|precios actuales|noticias|hoy en día|última versión)\b/i, t: 'Búsqueda web activada', why: 'sin ella responde con lo que sabía, que puede estar desactualizado' },
    { re: /\b(shopify|woocommerce|tienda online|pedidos de mi tienda)\b/i, t: 'Conector de tu tienda (por ejemplo, Shopify)', why: 'para leer productos y pedidos reales' },
    { re: /\b(notion|slack|trello|asana|hubspot|salesforce|jira)\b/i, t: 'Conector de la herramienta que mencionas', why: 'sin él, Claude solo ve lo que pegas' },
    { re: /\b(pdf|factura|contrato|escaneado|captura)\b/i, t: 'Adjuntar el documento', why: 'si no lo adjuntas, Claude trabaja a ciegas' }
  ];

  function tokens(s) { return Math.round((s || '').length / 3.6); }
  function norm(s) { return s.toLowerCase().replace(/[^a-záéíóúñü0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function sentences(text) {
    var out = [], re = /[^.!?¿¡\n]+[.!?]*|\n/g, m;
    while ((m = re.exec(text))) {
      var raw = m[0]; if (!raw.trim()) continue;
      var lead = raw.length - raw.replace(/^\s+/, '').length;
      out.push({ s: m.index + lead, e: m.index + raw.replace(/\s+$/, '').length, t: raw.trim() });
    }
    return out;
  }
  function find(re, text) {
    var r = new RegExp(re.source, re.flags.indexOf('g') > -1 ? re.flags : re.flags + 'g'), m, out = [];
    while ((m = r.exec(text))) { out.push([m.index, m.index + m[0].length]); if (!m[0].length) r.lastIndex++; }
    return out;
  }
  function quote(text, rg) { return text.slice(rg[0], rg[1]); }

  function analyze(text, symptom) {
    text = text || '';
    var issues = [], sents = sentences(text), words = (text.match(/\S+/g) || []).length;
    function add(o) { issues.push(o); }

    /* 1. contradicciones */
    PAIRS.forEach(function (p) {
      var ra = find(p.a, text), rb = find(p.b, text);
      if (ra.length && rb.length) {
        add({ id: 'contra', sev: 3, title: p.t,
          why: '«' + quote(text, ra[0]) + '» y «' + quote(text, rb[0]) + '» se anulan. Claude elige una al azar o intenta las dos y no cumple ninguna.',
          fix: 'Quédate con una de las dos y bórrala de la otra frase.', ranges: [ra[0], rb[0]] });
      }
    });
    var always = find(/\bsiempre\s+(\w+)/i, text), never = find(/\bnunca\s+(\w+)/i, text);
    always.forEach(function (a) {
      var w = quote(text, a).split(/\s+/)[1].toLowerCase();
      never.forEach(function (n) {
        if (quote(text, n).split(/\s+/)[1].toLowerCase() === w)
          add({ id: 'contra', sev: 3, title: 'Una regla dice «siempre» y otra «nunca» sobre lo mismo',
            why: '«' + quote(text, a) + '» choca con «' + quote(text, n) + '».', fix: 'Deja solo la que quieres de verdad o di en qué caso aplica cada una.', ranges: [a, n] });
      });
    });

    /* 2. duplicados: gastan contexto */
    var seen = {}, dupChars = 0, dupR = [];
    sents.forEach(function (s) {
      var k = norm(s.t); if (k.length < 18) return;
      if (seen[k] || Object.keys(seen).some(function (x) { return x.indexOf(k) > -1; })) { dupChars += s.t.length; dupR.push([s.s, s.e]); } else seen[k] = 1;
    });
    if (dupR.length) add({ id: 'dup', sev: 2, title: dupR.length === 1 ? 'Hay una frase repetida' : 'Hay ' + dupR.length + ' frases repetidas',
      why: 'Cada repetición vuelve a leerse en cada mensaje de la conversación y gasta tu límite sin aportar nada.',
      fix: 'Dilo una vez, en el apartado de reglas.', ranges: dupR, save: dupChars });

    /* 3. relleno */
    var fil = find(FILLER, text);
    if (fil.length >= 2) add({ id: 'fill', sev: 1, title: 'Fórmulas de cortesía y recordatorios que no cambian el resultado',
      why: 'No molestan a Claude, pero ocupan contexto. En instrucciones que se repiten en cada conversación, suman.',
      fix: 'Quítalas de las instrucciones fijas; en una conversación normal, como prefieras.', ranges: fil,
      save: fil.reduce(function (a, r) { return a + r[1] - r[0] + 1; }, 0) });

    /* 4. vaguedad */
    var vg = find(VAGUE, text);
    if (vg.length) add({ id: 'vague', sev: vg.length > 2 ? 2 : 1, title: vg.length === 1 ? 'Una palabra que no dice qué quieres' : vg.length + ' palabras que no dicen qué quieres',
      why: '«' + quote(text, vg[0]) + '» significa algo distinto para cada persona. Sin criterio, Claude rellena con lo más genérico.',
      fix: 'Cámbialas por algo medible: «máximo 120 palabras», «tono de tú», «que incluya el precio».', ranges: vg });

    /* 5. formato de entrega */
    if (words > 6 && !FORMAT.test(text)) add({ id: 'format', sev: 2, title: 'No dices cómo quieres el resultado',
      why: 'Sin formato ni longitud, Claude decide por ti y luego hay que pedir cambios: más mensajes, más consumo.',
      fix: 'Añade una línea de entrega: formato, longitud y para dónde es (correo, web, WhatsApp).', ranges: [] });

    /* 6. criterio de terminado */
    var tv = find(TASKVERB, text);
    if (words > 15 && !DONE.test(text)) add({ id: 'done', sev: symptom === 'medias' ? 3 : 2, title: 'No dices cuándo está terminado',
      why: 'Sin una lista de lo que debe entregar, Claude da la tarea por hecha cuando le parece, a menudo a medias.',
      fix: 'Termina con «Está terminado cuando…» y enumera lo que tiene que entregar.', ranges: [] });

    /* 7. muchas tareas juntas */
    var verbs = {}; tv.forEach(function (r) { verbs[quote(text, r).toLowerCase()] = 1; });
    var nv = Object.keys(verbs).length;
    if (nv >= 4) add({ id: 'multi', sev: symptom === 'medias' ? 3 : 2, title: nv + ' tareas distintas en un solo encargo',
      why: 'Cuantas más tareas juntas, más fácil que se corte o se salte alguna. Es la causa más común de trabajos a medias.',
      fix: 'Pide primero un plan numerado, apruébalo y que haga un paso cada vez, marcando lo terminado.', ranges: tv.slice(0, 8) });

    /* 8. solo prohibiciones */
    var ng = find(NEG, text);
    if (ng.length >= 3) add({ id: 'neg', sev: 1, title: ng.length + ' prohibiciones sin alternativa',
      why: 'Una lista de «no hagas» dice lo que no quieres, pero no lo que sí. Claude acierta más con instrucciones en positivo.',
      fix: 'Por cada «no hagas X», di qué hacer en su lugar.', ranges: ng });

    /* 9. mayúsculas */
    var sh = find(SHOUT, text).filter(function (r) { return !/^(IVA|PDF|CSV|SEO|URL|API|SKU|IRPF|NIF|CIF|USA|PYME|HTML|JSON|ONG|DNI)$/.test(quote(text, r)); });
    if (sh.length >= 2) add({ id: 'shout', sev: 1, title: 'Demasiadas cosas marcadas como importantes',
      why: 'Si todo va en mayúsculas, nada destaca. Claude no sabe qué regla manda cuando chocan.',
      fix: 'Ordena las reglas por prioridad y escribe en normal; deja la importante la primera.', ranges: sh });

    /* 10. señales de conversación que se repite */
    var rt = find(RETRY, text);
    if (rt.length >= 2) add({ id: 'retry', sev: 2, title: 'La conversación da vueltas',
      why: 'Hay ' + rt.length + ' señales de reintento («' + quote(text, rt[0]) + '»…). Cada vuelta relee todo el historial y gasta el límite.',
      fix: 'Abre una conversación nueva con las instrucciones corregidas en lugar de insistir en la misma.', ranges: rt });

    /* 11. público */
    if (words > 20 && !AUDIENCE.test(text) && (symptom === 'generico' || issues.length < 3)) add({ id: 'aud', sev: 1, title: 'No dices para quién es',
      why: 'El mismo texto cambia mucho si es para un cliente, tu jefe o redes. Sin saberlo, Claude escribe para nadie.',
      fix: 'Añade «Es para…» con quién lo va a leer.', ranges: [] });

    /* 12. demasiado largo */
    var tk = tokens(text);
    if (tk > 1800) add({ id: 'long', sev: 2, title: 'Instrucciones muy largas (≈ ' + tk.toLocaleString('es-ES') + ' tokens)',
      why: 'Todo esto se relee en cada mensaje. Lo largo y mezclado se sigue peor y gasta más.',
      fix: 'Pasa lo que es fijo a una skill: Claude la carga solo cuando hace falta.', ranges: [] });

    /* corto */
    if (words < 6) add({ id: 'short', sev: 2, title: 'Muy poco contexto', why: 'Con tan pocas palabras, Claude tiene que adivinar casi todo.', fix: 'Di qué quieres, para quién y cómo lo quieres recibir.', ranges: [] });

    var needs = NEEDS.filter(function (n) { return n.re.test(text); }).map(function (n) { return { t: n.t, why: n.why }; });

    issues.sort(function (a, b) { return b.sev - a.sev; });
    var pen = issues.reduce(function (a, i) { return a + [0, 4, 8, 13][i.sev]; }, 0);
    var score = Math.max(5, Math.min(100, 100 - pen));
    if (words < 6) score = Math.min(score, 45);

    var fixed = rewrite(text, sents, issues, symptom);
    var save = issues.reduce(function (a, i) { return a + (i.save || 0); }, 0);
    return { score: score, issues: issues, needs: needs, tokens: tk, saved: Math.round(save / 3.6), fixed: fixed,
      skill: skill(fixed, symptom), words: words };
  }

  function rewrite(text, sents, issues, symptom) {
    var seen = {}, obj = [], rules = [], ctx = [], done = [];
    var contra = issues.filter(function (i) { return i.id === 'contra'; });
    sents.forEach(function (s) {
      var t = s.t.replace(FILLER, '').replace(/^(hola|buenas|buenos días|oye|vale)[,!.]?\s*/i, '').replace(/^(además|también|y)\s*,?\s*/i, '').replace(/\s{2,}/g, ' ').replace(/^[\s,;:]+/, '').trim();
      if (t.length < 3) return;
      var k = norm(t); if (seen[k] || Object.keys(seen).some(function (x) { return x.indexOf(k) > -1; })) return; seen[k] = 1;
      t = t.replace(SHOUT, function (m) { return /^(IVA|PDF|CSV|SEO|URL|API|SKU|IRPF|NIF|CIF|PYME|HTML|JSON|DNI)$/.test(m) ? m : m.toLowerCase(); });
      t = t.charAt(0).toUpperCase() + t.slice(1);
      if (DONE1.test(t)) done.push(t);
      else if (!obj.length && TASK1.test(t)) obj.push(t);
      else if (/\b(siempre|nunca|no |usa|utiliza|evita|tono|trata|formato|máximo|mínimo|que sea|que quede)\b/i.test(t)) rules.push(t);
      else if (TASK1.test(t)) obj.push(t);
      else ctx.push(t);
    });
    var has = function (id) { return issues.some(function (i) { return i.id === id; }); };
    var out = [];
    out.push('## Objetivo\n' + (obj.length ? obj.map(function (o, i) { return obj.length > 1 ? (i + 1) + '. ' + o : o; }).join('\n') : '[Qué quieres conseguir, en una frase]'));
    if (has('aud')) out.push('## Para quién\n[Quién va a leerlo]');
    if (ctx.length) out.push('## Contexto\n' + ctx.map(function (c) { return '- ' + c; }).join('\n'));
    var r = rules.map(function (x) { return '- ' + x; });
    contra.forEach(function (c) { r.push('- [Elige una: ' + c.why.split(' se anulan')[0] + ']'); });
    if (r.length) out.push('## Reglas (por orden de prioridad)\n' + r.join('\n'));
    if (has('format')) out.push('## Entrega\n- Formato: [correo / lista / tabla / texto para web]\n- Longitud: [máximo N palabras]');
    if (has('multi') || symptom === 'medias') out.push('## Cómo trabajar\n1. Antes de empezar, escribe un plan numerado y espera mi visto bueno.\n2. Haz un paso cada vez y marca cada uno como terminado.\n3. Si te cortas, retoma desde el último paso marcado.');
    out.push('## Está terminado cuando\n' + done.map(function (d) { return '- ' + d; }).join('\n') + (done.length ? '\n' : '') + (has('done') ? '- [Lo que tiene que entregar, punto por punto]\n' : '') + '- Has repasado cada regla de arriba y dices cuál no has podido cumplir y por qué.');
    return out.join('\n\n');
  }

  function skill(fixed, symptom) {
    var s = SYMPTOMS[symptom] || SYMPTOMS.ignora;
    var extra = {
      medias: '\n\n## Tareas largas\n- Divide el trabajo en pasos numerados y guarda el progreso en un archivo progreso.md si puedes crear archivos.\n- No digas que has terminado hasta completar todos los pasos; si no cabe, para y di exactamente cuál es el siguiente.',
      ignora: '\n\n## Antes de entregar\n- Repasa cada regla y confirma que la cumples. Si dos reglas chocan, pregunta en lugar de elegir.',
      limite: '\n\n## Ahorro de consumo\n- No repitas el contexto que ya tienes ni copies textos largos en la respuesta.\n- Si la conversación se alarga, ofrece un resumen para continuar en una conversación nueva.',
      generico: '\n\n## Respuestas concretas\n- Usa los datos que te he dado (nombres, cifras, plazos) en lugar de frases generales.\n- Si te falta un dato, pregúntalo en una línea antes de inventarlo.'
    }[symptom] || '';
    return '---\nname: ' + s.slug + '\ndescription: Instrucciones de trabajo para este encargo. Úsala cuando te pida esta tarea o una parecida. Evita este problema: ' + s.t.toLowerCase() + '.\n---\n\n# ' + s.t + ': cómo trabajar\n\n' + fixed + extra + '\n';
  }

  root.PSKRescue = { analyze: analyze, SYMPTOMS: SYMPTOMS, tokens: tokens };
  if (typeof module !== 'undefined') module.exports = root.PSKRescue;
})(typeof window !== 'undefined' ? window : globalThis);
