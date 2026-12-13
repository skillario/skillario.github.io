/* ProSkillKit · Comparador de ofertas: motor de cálculo.
   Funciones puras: los mismos datos dan siempre el mismo resultado. Sin IA ni llamadas externas.
   Todos los importes de resultado van SIN IVA (es lo que de verdad le queda a la tienda). */
(function (root) {
  "use strict";

  // Convierte "17,95", "1.234,5", "17.95" o "" en número. Vacío o texto no válido -> null.
  function num(v) {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return isFinite(v) ? v : null;
    var s = String(v).trim().replace(/\s|€|%/g, "");
    if (!s) return null;
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); // "1.234" = mil doscientos treinta y cuatro
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function z(v, def) { var n = num(v); return n === null ? (def === undefined ? 0 : def) : n; }

  /* g = ajustes globales:
       iva (21), incluyeIva (true: precios y envío cobrado ya llevan IVA),
       margenDeseado (% sobre lo vendido sin IVA), cpa (CPA estimado, €, opcional),
       comisionPct, comisionFija, devolPct, recuperaPct (% del coste del producto que se recupera),
       retornoEnvio (€ que paga la tienda por la vuelta), reembolsaEnvio (true: se devuelve el envío cobrado)
     o = oferta: nombre, unidades, precio, descuentoPct, costeUnidad, envioTienda, envioCliente,
       conversion (% opcional, compras por cada 100 visitas) */
  function calcOferta(o, g) {
    var iva = z(g.iva) / 100;
    var q = Math.max(0, z(o.unidades, 1));
    var precioLista = num(o.precio);
    var faltan = [];
    if (precioLista === null) faltan.push("precio");
    if (num(o.costeUnidad) === null) faltan.push("coste del proveedor");
    var desc = Math.min(100, Math.max(0, z(o.descuentoPct))) / 100;
    var precio = z(precioLista) * (1 - desc);           // lo que paga por los productos
    var envioCli = z(o.envioCliente);
    var factor = g.incluyeIva ? 1 : 1 + iva;
    var cobrado = (precio + envioCli) * factor;          // total cobrado con IVA
    var ingreso = cobrado / (1 + iva);                   // ingreso sin IVA
    var ingresoProd = precio * factor / (1 + iva);
    var costeProd = q * z(o.costeUnidad);
    var envioTienda = z(o.envioTienda);
    var comision = cobrado * z(g.comisionPct) / 100 + z(g.comisionFija);
    var r = Math.min(100, Math.max(0, z(g.devolPct))) / 100;
    var reembolso = g.reembolsaEnvio ? ingreso : ingresoProd;   // sin IVA: el IVA del reembolso se recupera
    var recupera = costeProd * Math.min(100, Math.max(0, z(g.recuperaPct))) / 100;
    var costeDevolucion = reembolso - recupera + z(g.retornoEnvio); // coste de UNA devolución
    var devol = r * costeDevolucion;                      // coste esperado por pedido
    var margen = ingreso - costeProd - envioTienda - comision - devol;  // contribución antes de publicidad
    var objetivo = z(g.margenDeseado) / 100;
    var cpaEq = margen;                                   // CPA de equilibrio
    var cpaObj = margen - objetivo * ingreso;             // CPA objetivo
    var cpa = num(g.cpa);
    var tras = cpa === null ? null : margen - cpa;        // contribución después de publicidad
    var conv = num(o.conversion);
    return {
      nombre: o.nombre || "", unidades: q, faltan: faltan, ok: faltan.length === 0,
      precioFinal: precio, cobrado: cobrado, ingreso: ingreso, costeProd: costeProd,
      envioTienda: envioTienda, comision: comision, devol: devol, costeDevolucion: costeDevolucion,
      margen: margen, margenPct: ingreso ? margen / ingreso : 0,
      cpaEq: cpaEq, cpaObj: cpaObj, tras: tras, trasPct: tras === null || !ingreso ? null : tras / ingreso,
      alcanza: tras === null ? cpaObj > 0 : tras >= objetivo * ingreso - 1e-9,
      conversion: conv
    };
  }

  // Cuánto puede convertir B respecto a A para dejar lo mismo con el mismo tráfico.
  // Mismo coste de tráfico => gana la que deja más margen (antes de publicidad) por visita: conv × margen.
  function cruce(a, b) {
    if (!(a.margen > 0) || !(b.margen > 0)) return null;
    var ratio = a.margen / b.margen;                     // convB / convA necesario para empatar
    var res = { ratio: ratio, diffPct: (1 - ratio) * 100 };
    if (a.conversion !== null && a.conversion > 0) res.convNecesariaB = a.conversion * ratio;
    if (b.conversion !== null && b.conversion > 0) res.convNecesariaA = b.conversion / ratio;
    return res;
  }

  // Beneficio con el mismo coste de tráfico (por cada 100 visitas), si hay conversión y coste por visita.
  function por100(o, coste100) {
    if (o.conversion === null || coste100 === null) return null;
    return o.conversion * o.margen - coste100;
  }

  // Busca cuánto hay que mover una variable para que la oferta alcance el margen deseado con el CPA estimado.
  // Si no hay CPA, el objetivo es que el CPA objetivo llegue a 0.
  function hueco(o, g) {
    var base = calcOferta(o, g);
    var cpa = num(g.cpa);
    var meta = function (c) { return cpa === null ? c.cpaObj : c.cpaObj - cpa; };
    if (meta(base) >= 0) return null;
    var falta = -meta(base);
    var out = { falta: falta };
    if (cpa !== null) out.cpaMax = Math.max(0, base.cpaObj);
    out.precio = buscar(function (d) {
      var c = Object.assign({}, o, { precio: z(o.precio) + d });
      return meta(calcOferta(c, g));
    }, 0, 1e4);
    out.coste = buscar(function (d) {
      var c = Object.assign({}, o, { costeUnidad: z(o.costeUnidad) - d });
      return meta(calcOferta(c, g));
    }, 0, z(o.costeUnidad));
    return out;
  }
  // Bisección: menor d >= lo tal que f(d) >= 0. null si no se alcanza en el rango.
  function buscar(f, lo, hi) {
    if (f(hi) < 0) return null;
    for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (f(m) >= 0) hi = m; else lo = m; }
    return hi;
  }

  function comparar(ofertas, g) {
    var rs = ofertas.map(function (o) { return calcOferta(o, g); });
    var val = rs.filter(function (r) { return r.ok; });
    var mejor = val.slice().sort(function (a, b) { return b.margen - a.margen; })[0] || null;
    return { ofertas: rs, mejor: mejor };
  }

  // Qué pasa si sube el CPA o las devoluciones.
  function sensibilidad(ofertas, g, subeCpaPct, subeDevolPts) {
    var g1 = Object.assign({}, g, { cpa: num(g.cpa) === null ? null : num(g.cpa) * (1 + subeCpaPct / 100) });
    var g2 = Object.assign({}, g, { devolPct: z(g.devolPct) + subeDevolPts });
    return { cpa: comparar(ofertas, g1), devol: comparar(ofertas, g2) };
  }

  var api = { num: num, calcOferta: calcOferta, cruce: cruce, por100: por100, hueco: hueco, comparar: comparar, sensibilidad: sensibilidad };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PSKCalc = api;
})(this);
