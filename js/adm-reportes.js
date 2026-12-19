// Distribuidora Belle · panel admin · PANTALLAS DE REPORTES (2026-12-13)
// Este archivo NO se carga al entrar: belle.html lo baja la primera vez que se abre Reportes, las estadísticas de un
// producto o el armado de una liquidación (window._repArchivo). Es el mismo código que estaba en belle.html, movido.
// En belle.html quedó el "núcleo" (_repCaja, _repCostoFactory, _repResumenRangos, gráficos, tramos de precio…), que
// también usan el dashboard, Cobranzas, las estadísticas de campaña y js/reportes-pro.js.
// OJO: lo que se defina acá no existe hasta que el archivo se baja. Si otra pantalla necesita una función de acá,
// o se la pasa al núcleo (belle.html) o se la llama con _repArchivo(function(){ … }).

// 2026-12-05 (auditoría): un combo vendido se graba como UNA venta sin producto_id (segmento 'combo', combo_id).
// Rotación, cobertura, "qué comprar" y productos parados miraban solo producto_id → lo que salía dentro de combos no
// contaba como venta del producto (en 90 días: 419 unidades de 9 productos). Esto agrega, a las ventas que se le pasan,
// una fila por cada componente del combo (cantidad = combos × unidades del componente, total $0 para no tocar la plata).
// SOLO para contar unidades por producto: NO usar en pantallas de plata (ahí el combo ya está como su propia venta).
var _repCombosC = null;
function _repCombosItems(){
  if(_repCombosC && (Date.now() - _repCombosC.t) < 300000) return Promise.resolve(_repCombosC.d);
  return apiGet("combos","select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000").then(function(d){
    d = Array.isArray(d) ? d : []; _repCombosC = { t: Date.now(), d: d }; return d;
  }).catch(function(){ return []; });
}
function _repVentasConCombos(promVentas){
  return Promise.all([promVentas, _repCombosItems()]).then(function(r){
    var ventas = Array.isArray(r[0]) ? r[0] : [], porId = {};
    (r[1]||[]).forEach(function(c){ porId[c.id] = c.combo_items || []; });
    var extra = [];
    ventas.forEach(function(v){
      if(v.producto_id || v.combo_id == null) return;
      var items = porId[v.combo_id]; if(!items || !items.length) return;
      var q = parseFloat(v.cantidad) || 1;
      items.forEach(function(ci){
        if(!ci || !ci.producto_id) return;
        extra.push({ producto_id: ci.producto_id, producto_nombre: null, cantidad: q * (parseInt(ci.cantidad) || 1), total: 0, costo_unit: null,
                     segmento: ci.es_decan ? "decan" : "combo_parte", created_at: v.created_at, _deCombo: true });
      });
    });
    return extra.length ? ventas.concat(extra) : ventas;
  });
}
function _repMesKey(dateStr){ var d=new Date(dateStr); if(isNaN(d)) return String(dateStr||"").slice(0,7); return d.getFullYear()+"-"+_repPad(d.getMonth()+1); }

// ── Compatibilidad: las pestañas siguen llamando a estas tres ──
function _repChartLineas(labels, series){
  return _repChartXY(labels, series.map(function(s,i){ return Object.assign({tipo: series.length<=2 ? "area" : "line"}, s); }), { fmtIzq: (series[0]&&series[0].fmt)||"money" });
}
function _repChartMulti(labels, seriesIzq, seriesDer){
  var ss = (seriesIzq||[]).map(function(s){ return Object.assign({eje:"izq"}, s); }).concat((seriesDer||[]).map(function(s){ return Object.assign({eje:"der", dash: s.fmt==="pct"}, s); }));
  var hayPct = (seriesDer||[]).some(function(s){ return s.fmt==="pct"; }), hayDerMoney = (seriesDer||[]).some(function(s){ return s.fmt!=="pct"; });
  var nota = (hayPct||hayDerMoney) ? ("Eje izquierdo = $"+(hayPct?" · eje derecho = %":"")+(hayDerMoney?" · el ticket promedio usa escala propia (pasá el mouse para ver su valor)":"")) : "";
  return _repChartXY(labels, ss, { tabla:true, nota:nota, h:340 });
}
function _repChartProyeccion(labels, real, proy, meta){
  var ss = [ {nombre:"Real acumulado", color:"#c9963a", datos:real, tipo:"area", acumulado:true},
             {nombre:"Proyección", color:"#c9963a", datos:proy, dash:true, opacidad:.8, acumulado:true, sinPuntos:true} ];
  var lineas = meta>0 ? [{v:meta, label:"Período anterior", color:"#5a9fd4"}] : [];
  return _repChartXY(labels, ss, { lineasH:lineas, h:300, valorFinal:true });
}

function _repFmtRangoCorto(rr){ var f=function(d){return _repPad(d.getDate())+"/"+_repPad(d.getMonth()+1);}; var h=new Date(rr.hasta); h.setDate(h.getDate()-1); if(h<rr.desde) h=new Date(rr.desde); return f(rr.desde)===f(h) ? f(rr.desde) : f(rr.desde)+" → "+f(h); }
function _repInit(){
  // Setear default si entra primera vez
  if(!window._repPeriodo) window._repPeriodo = "mes";
  if(!window._repTab) window._repTab = "resumen";
  // la pestaña Resumen vive en js/reportes-pro.js: si ese archivo no cargó, se abre Financiero como siempre
  if(window._repTab === "resumen" && !(window.RP && typeof RP.resumen === "function")) window._repTab = "financiero";
  // Actualizar UI de botones
  setTimeout(function(){
    document.querySelectorAll("._repBtnPer").forEach(function(b){
      var act = b.dataset.per === window._repPeriodo;
      b.classList.toggle("btn-a", act);
      b.classList.toggle("btn-g", !act);
    });
    document.querySelectorAll("._repTab").forEach(function(b){
      var act = b.dataset.tab === window._repTab;
      b.classList.toggle("btn-a", act);
      b.classList.toggle("btn-g", !act);
    });
    var lbl = document.getElementById("_repPeriodoLabel");
    if(lbl) lbl.textContent = "📊 Mostrando: "+_repFmtRango(window._repPeriodo);
    var custom = document.getElementById("_repCustomDates");
    if(custom) custom.style.display = window._repPeriodo === "custom" ? "flex" : "none";
    var selMas = document.getElementById("_repPeriodoMas");
    if(selMas){ var enSel = ["ayer","semanaPasada","ult7","ult30","ult90","trimestre","anio","anioPasado"].indexOf(window._repPeriodo) >= 0; selMas.value = enSel ? window._repPeriodo : ""; }
  }, 50);
  // Limpiar caches y cargar
  _repCacheCobros = null; _repCacheVendedores = null; _repCacheApps = null;
  _repCacheClientes = null; _repCacheProductos = null;
  window._repRentabilidadData = null;
  _repRenderTab();
}

function _repCambiarPeriodo(per){
  window._repPeriodo = per;
  // Si es custom y no hay fechas, setear default últimos 30 días
  if(per === "custom"){
    var _fLoc = function(x){ return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); };
    if(!window._repFechaDesde){
      var _h = new Date(); var _d = new Date(_h); _d.setDate(_d.getDate()-30);
      window._repFechaDesde = _fLoc(_d);
      window._repFechaHasta = _fLoc(_h);
    }
    var fd = document.getElementById("_repFechaDesde"); if(fd) fd.value = window._repFechaDesde;
    var fh = document.getElementById("_repFechaHasta"); if(fh) fh.value = window._repFechaHasta;
  }
  _repInit();
}

function _repAplicarCustom(){
  var fd = document.getElementById("_repFechaDesde");
  var fh = document.getElementById("_repFechaHasta");
  var vd = fd ? fd.value : "";
  var vh = fh ? fh.value : "";
  if(!vd || !vh){ return; }              // esperar a que estén las dos fechas
  if(vd > vh){ var t = vd; vd = vh; vh = t; if(fd) fd.value = vd; if(fh) fh.value = vh; } // corregir si están al revés
  window._repFechaDesde = vd;
  window._repFechaHasta = vh;
  window._repPeriodo = "custom";
  // marcar visualmente que estamos en Personalizado
  document.querySelectorAll("._repBtnPer").forEach(function(b){ var act = b.dataset.per === "custom"; b.classList.toggle("btn-a", act); b.classList.toggle("btn-g", !act); });
  var selMas = document.getElementById("_repPeriodoMas"); if(selMas) selMas.value = "";
  _repInit();
}
function _repNotaAparte(T){
  var p = [];
  if(T && T.devol > 0) p.push("↩️ <b>"+fmt(T.devol)+"</b> devueltos a clientes ("+T.nDev+") ya están restados de lo cobrado"+(T.devolCosto>0 ? ", y "+fmt(T.devolCosto)+" de costo de la mercadería que volvió al stock" : ""));
  if(T && T.retiros > 0) p.push("👥 <b>"+fmt(T.retiros)+"</b> de capital de socios ("+T.nRet+" retiros): es el sueldo del equipo, va en su propio renglón pero <b>también resta</b> de la ganancia neta");
  if(!p.length) return "";
  return "<div style='font-size:.7rem;color:var(--tx3);margin:-.4rem 0 1rem;padding:.45rem .7rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;line-height:1.5'>"+p.join("<br>")+"</div>";
}
function _repCambiarTab(tab){
  window._repTab = tab;
  document.querySelectorAll("._repTab").forEach(function(b){
    var act = b.dataset.tab === tab;
    b.classList.toggle("btn-a", act);
    b.classList.toggle("btn-g", !act);
  });
  _repRenderTab();
}

function _repRenderTab(){
  var el = document.getElementById("_repContenido"); if(!el) return;
  try{ var _gw=document.getElementById('_repGxWrap'); if(_gw&&!_gw.innerHTML) _gw.innerHTML=_repGxChkHTML('_repRenderTab()'); }catch(e){}
  el.innerHTML = "<div class='loading'><div class='spin'></div>Cargando datos del período...</div>";
  var tab = window._repTab;
  if(tab === "resumen"){
    if(window.RP && typeof RP.resumen === "function"){ RP.resumen(); return; }
    tab = window._repTab = "financiero";
    document.querySelectorAll("._repTab").forEach(function(b){ var act = b.dataset.tab === tab; b.classList.toggle("btn-a", act); b.classList.toggle("btn-g", !act); });
  }
  if(tab === "panorama") _repCargarPanorama();
  else if(tab === "financiero") _repCargarFinanciero();
  else if(tab === "rentabilidad") _repCargarRentabilidad();
  else if(tab === "margenes") _repCargarMargenes();
  else if(tab === "compra") _repCargarCompra();
  else if(tab === "bajorend") _repCargarBajoRend();
  else if(tab === "muertos") _repCargarMuertos();
  else if(tab === "proyeccion") _repCargarProyeccion();
  else if(tab === "flujo"){ if(typeof _repCargarFlujo === "function") _repCargarFlujo(); else el.innerHTML = "<div style='padding:2rem;text-align:center;color:var(--tx3)'>Esta pestaña todavía se está cargando. Probá de nuevo en un momento.</div>"; }
  else if(tab === "vendedores") _repCargarVendedores();
  else if(tab === "clientes") _repCargarClientes();
  else if(tab === "productos") _repCargarProductos();
  else if(tab === "stock") _repCargarStock();
  else if(tab === "operativa") _repCargarOperativa();
}

// ── Helper: obtener todos los cobros del período ──
function _repObtenerCobrosPeriodo(){
  if(_repCacheCobros) return Promise.resolve(_repCacheCobros);
  var r = _repCalcRango(window._repPeriodo);
  var desdeISO = r.desde.toISOString().slice(0,10);
  var hastaISO = r.hasta.toISOString().slice(0,10);
  // cc_pagos: pagos formales a CC (con su fecha de cobro)
  // ventas: cobros DIRECTOS solamente — excluye 'pendiente' (esas ya cuentan como cc_pagos)
  // FIX: filtrar forma_cobro != 'pendiente' para evitar double counting de ventas a crédito
  return Promise.all([
    apiGetAll("cc_pagos", "select=*&fecha=gte."+desdeISO+"&fecha=lt."+hastaISO+"&order=fecha.desc,id.desc&limit=5000").catch(function(){return [];}),
    // incluye las ventas archivadas al cerrar período: son cobros reales igual (antes los meses cerrados daban $0)
    apiGetAll("ventas", "select=*&"+_REP_ESTADOS_V+"&forma_cobro=neq.pendiente&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&order=created_at.desc,id.desc&limit=5000").catch(function(){return [];})
  ]).then(function(res){
    var cc = res[0]||[];
    var ids = cc.map(function(p){ return p.id; }).filter(Boolean);
    // 💵 2026-09-22: a qué pedido fue cada pago y si lo saldó (para distinguir "a cuenta" de "saldó el pedido").
    // Además, las ventas de pedidos cobrados por partes entran netas: lo que ya entró por cc_pagos no se cuenta de nuevo.
    return _repObtenerAplicaciones().then(function(todasApps){
      var apps = (todasApps||[]).filter(function(a){ return ids.indexOf(a.pago_id)>=0; });
      var caja = _repCaja(todasApps, res[1]||[], null, null);
      var _fact=0; (res[1]||[]).forEach(function(v){ _fact+=parseFloat(v.total)||0; });
      _repCacheCobros = { ccPagos: cc, ventas: caja.ventasNeto(), apps: apps, facturado: _fact, ventasBruto: res[1]||[] };
      return _repCacheCobros;
    });
  });
}
window._repPanoVars = window._repPanoVars || { ingresos:true, ganBruta:true, ganNeta:false, costos:false, gastos:false, ticket:false, rentab:false };
window._repPanoTop = window._repPanoTop || "fact";
function _repBloqueEvol(titulo, sub, labels, series){
  var tiene = series && series.length && labels && labels.length && series.some(function(s){return s.datos.some(function(d){return d>0;});});
  var chart = tiene ? _repChartLineas(labels, series) : "<div style='text-align:center;color:var(--tx3);padding:1.5rem;font-size:.78rem;font-style:italic'>Sin datos para graficar en este período</div>";
  return "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>"+
    "<div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.2rem'>"+titulo+"</div>"+
    (sub?"<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.8rem'>"+sub+"</div>":"")+
    chart+"</div>";
}
var _REP_PANO_VARS = [
  {k:"ingresos", lbl:"Ingresos",       color:"#c9963a", eje:"izq", fmt:"money"},
  {k:"ganBruta", lbl:"Ganancia bruta", color:"#4caf82", eje:"izq", fmt:"money"},
  {k:"ganNeta",  lbl:"Ganancia neta",  color:"#2f8f6a", eje:"izq", fmt:"money"},
  {k:"costos",   lbl:"Costos",         color:"#e0655a", eje:"izq", fmt:"money"},
  {k:"gastos",   lbl:"Gastos",         color:"#d4589a", eje:"izq", fmt:"money"},
  {k:"ticket",   lbl:"Ticket prom. (por pedido)", color:"#9a8fd4", eje:"der", fmt:"money"},
  {k:"rentab",   lbl:"Rentabilidad %", color:"#5a9fd4", eje:"der", fmt:"pct"}
];

function _repCargarPanorama(){
  var r = _repCalcRango(window._repPeriodo);
  var estadosV = "estado=in.(confirmada,archivada_periodo)";
  Promise.all([
    apiGetAll("ventas", "select=id,vendedor_id,producto_id,producto_nombre,cantidad,total,costo_unit,segmento,created_at,origen,nro_orden,combo_id&"+estadosV+"&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=8000").catch(function(){return [];}),
    _repProdsCosto(),
    apiGet("combos", "select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000").catch(function(){return [];}),
    _repGastos("&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()).catch(function(){return [];}),
    _repObtenerAplicaciones()
  ]).then(function(data){
    var ventas = data[0]||[], productos = data[1]||[], combos = data[2]||[], gastos = data[3]||[], apps = data[4]||[];
    // costo unificado (misma fórmula que Stock y precios; resuelve decants sin producto_id por nombre)
    var cf = _repCostoFactory(productos, combos);
    var mapMarca={}; productos.forEach(function(p){ mapMarca[p.id]=(p.empresa||"").trim(); });
    // 💵 caja: la plata cuenta el día que entra (pagos a cuenta incluidos, sin contar dos veces al saldar)
    // 2026-09-25: criterio de CAJA (pedido del dueño): la plata cuenta el día que entra, como un cierre de caja.
    // Cada pago de cuenta corriente entra con el costo proporcional del pedido; la venta final solo por lo que faltaba.
    var caja = _repCaja(apps, ventas, r, cf);
    window._repPanoRaw = { ventas:ventas, caja:caja, costoUnit:cf.costoUnit, prodDe:cf.producto, gastos:gastos, rango:r, mapMarca:mapMarca, cotiz:cf.cotiz };
    _repPanoRender();
  }).catch(function(e){
    console.error("[belle] _repCargarPanorama error:", e);
    var el=document.getElementById("_repContenido");
    if(el) el.innerHTML="<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar el panorama</div>";
  });
}
var _STK_TIPOS={perf:'🌸 Perfumes',mist:'🫧 Body mist',acc:'🧰 Accesorios',pack:'🎁 Packaging',cosm:'🧴 Cosméticos'};
var _STK_COLORES={perf:'#e4b96c',mist:'#6b9cf5',acc:'#4cc9dc',pack:'#b48cf2',cosm:'#4fc38a'};
// Movimiento físico: entra o sale mercadería de verdad (reservas sólo mueven entre disponible y apartado)
function _stkMovFisico(m){
  var t=String(m.tipo||''), c=Math.abs(parseInt(m.cantidad)||0), d=(parseInt(m.stock_despues)||0)-(parseInt(m.stock_antes)||0);
  if(t==='proveedor'||t==='entrada'||t==='devolucion'||t==='ingreso_faltante') return {ing:c,sal:0,int:0};
  if(t==='venta'||t==='salida') return {ing:0,sal:c,int:0};
  if(t==='costo_producto') return {ing:0,sal:0,int:c};          // muestras / consumo interno
  if(t==='ajuste') return d>=0?{ing:d,sal:0,int:0}:{ing:0,sal:-d,int:0};
  return null;                                                   // reserva, reserva_cancelada, liberacion, ajuste_reserva, deposito_ajuste
}
function _stkFisico(p){ return (parseInt(p.stock_actual)||0)+(parseInt(p.reserva)||0); }
function _stkKpi(l,v,s,c){ return "<div class='v2-kpi' style='--kc:"+(c||'rgba(228,185,108,.14)')+"'><div class='l'>"+l+"</div><div class='v'>"+v+"</div>"+(s?"<div class='s'>"+s+"</div>":"")+"</div>"; }
function _stkCard(t,sub,body,extra){ return "<div class='tbl-wrap v2-card' "+(extra||'')+"><div class='hd'><b>"+t+"</b>"+(sub?"<small>"+sub+"</small>":"")+"</div>"+body+"</div>"; }
function _stkFila(nombre,sub,valor,valSub,pct,cls){ return "<div class='v2-row'><span class='n'>"+_v2Esc(nombre)+(sub?"<small>"+sub+"</small>":"")+"</span>"+(pct!=null?"<span class='bar'><i style='width:"+Math.max(2,Math.min(100,pct))+"%'></i></span>":"")+"<span class='m"+(cls?' '+cls:'')+"'>"+valor+(valSub?"<small>"+valSub+"</small>":"")+"</span></div>"; }
function _stkDias(n){ if(!isFinite(n)) return '∞'; if(n>=365) return '+1 año'; return Math.round(n)+' d'; }
// Barras semanales: ingresos (verde) vs salidas (rojo) + línea del físico estimado
function _stkBarras(sem){
  var W=820,H=200,pl=44,pr=44,pt=12,pb=24,n=sem.length; if(!n) return "<div class='empty'>Sin movimientos en 90 días</div>";
  var max=1,fmax=1,fmin=Infinity; sem.forEach(function(s){ max=Math.max(max,s.ing,s.sal); fmax=Math.max(fmax,s.fis); fmin=Math.min(fmin,s.fis); }); if(!isFinite(fmin)) fmin=0; var pad=Math.max(5,(fmax-fmin)*0.25); var fLo=Math.max(0,fmin-pad), fHi=fmax+pad;
  var cw=(W-pl-pr)/n, bw=Math.max(3,cw*0.3), y=function(v){ return pt+(H-pt-pb)*(1-v/max); }, yf=function(v){ return pt+(H-pt-pb)*(1-(v-fLo)/(fHi-fLo)); };
  var h="<svg viewBox='0 0 "+W+" "+H+"' width='100%' height='"+H+"' style='display:block;overflow:visible'>";
  for(var g=0;g<=3;g++){ var gv=max*g/3, gy=y(gv); h+="<line x1='"+pl+"' x2='"+(W-pr)+"' y1='"+gy+"' y2='"+gy+"' stroke='var(--w06)'/><text x='"+(pl-6)+"' y='"+(gy+3)+"' font-size='9' fill='var(--tx3)' text-anchor='end'>"+Math.round(gv)+"</text>"; var fv=fLo+(fHi-fLo)*g/3; h+="<text x='"+(W-pr+6)+"' y='"+(yf(fv)+3)+"' font-size='9' fill='#4cc9dc' text-anchor='start'>"+_repMiles(fv)+"</text>"; }
  var pts=[];
  sem.forEach(function(s,i){
    var x0=pl+i*cw+(cw-bw*2-2)/2;
    if(s.ing>0) h+="<rect x='"+x0+"' y='"+y(s.ing)+"' width='"+bw+"' height='"+(H-pb-y(s.ing))+"' rx='2' fill='#4fc38a' opacity='.9'><title>"+s.lbl+": entraron "+s.ing+" u.</title></rect>";
    if(s.sal>0) h+="<rect x='"+(x0+bw+2)+"' y='"+y(s.sal)+"' width='"+bw+"' height='"+(H-pb-y(s.sal))+"' rx='2' fill='#ef6b7b' opacity='.9'><title>"+s.lbl+": salieron "+s.sal+" u.</title></rect>";
    pts.push((pl+i*cw+cw/2)+','+yf(s.fis));
    h+="<text x='"+(pl+i*cw+cw/2)+"' y='"+(H-7)+"' font-size='9' fill='var(--tx3)' text-anchor='middle'>"+s.lbl+"</text>";
  });
  h+="<polyline points='"+pts.join(' ')+"' fill='none' stroke='#4cc9dc' stroke-width='2' stroke-linejoin='round' opacity='.95'/>";
  pts.forEach(function(p,i){ var xy=p.split(','); h+="<circle cx='"+xy[0]+"' cy='"+xy[1]+"' r='2.6' fill='#4cc9dc'><title>"+sem[i].lbl+": físico estimado "+sem[i].fis+" u.</title></circle>"; });
  h+="</svg><div style='display:flex;gap:1rem;font-size:.64rem;color:var(--tx3);margin-top:.3rem;flex-wrap:wrap'><span><i style='display:inline-block;width:9px;height:9px;border-radius:2px;background:#4fc38a;margin-right:.3rem'></i>Entraron (proveedor, devoluciones, ajustes +)</span><span><i style='display:inline-block;width:9px;height:9px;border-radius:2px;background:#ef6b7b;margin-right:.3rem'></i>Salieron (ventas, salidas, ajustes −)</span><span><i style='display:inline-block;width:14px;height:2px;background:#4cc9dc;margin-right:.3rem;vertical-align:middle'></i>Físico estimado al cierre de la semana (eje derecho)</span></div>";
  if(window._stkExactoDesde){ var _fx=window._stkExactoDesde; h+="<div style='font-size:.62rem;color:var(--tx3);margin-top:.35rem'>✅ Desde el "+_repPad(_fx.getDate())+"/"+_repPad(_fx.getMonth()+1)+"/"+_fx.getFullYear()+" los movimientos son exactos (los registra el sistema en cada cambio de stock). Lo anterior es estimado con las anotaciones de la app.</div>"; }
  return h;
}
function _repCargarStock(){
  var el=document.getElementById("_repContenido"); if(el) el.innerHTML="<div class='loading'><div class='spin'></div>Calculando estadísticas de stock...</div>";
  var hoy=new Date(); var d90=new Date(hoy.getTime()-90*864e5), d30=new Date(hoy.getTime()-30*864e5), d7=new Date(hoy.getTime()-7*864e5);
  Promise.all([
    apiGetAll("productos","select=id,nombre,empresa,tipo,cat_catalogo,stock_actual,reserva,en_viaje,deposito_m,costo_ind,costo_log,costo_ars,precio_may_ars,precio_med_ars,precio_min_ars,ml,activo,oculto,created_at,ultimo_ingreso_at,reingreso_at&activo=is.true&limit=5000").catch(function(){return [];}),
    _repVentasConCombos(apiGetAll("ventas","select=producto_id,producto_nombre,cantidad,total,costo_unit,segmento,created_at,combo_id&"+_REP_ESTADOS_V+"&created_at=gte."+d90.toISOString()+"&limit=20000")).catch(function(){return [];}),
    apiGetAll("movimientos_stock","select=producto_id,tipo,cantidad,stock_antes,stock_despues,created_at&created_at=gte."+d90.toISOString()+"&limit=20000").catch(function(){return [];}),
    apiGet("combos","select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=1000").catch(function(){return [];}),
    // 2026-11-21: historial exacto (lo escribe la base). Desde su primer registro reemplaza a las anotaciones de la app.
    apiGetAll("stock_historial","select=d_fisico,clase,tipo_app,created_at&d_fisico=neq.0&created_at=gte."+d90.toISOString()).catch(function(){return [];}),
    apiGet("stock_historial","select=created_at&order=created_at.asc&limit=1").catch(function(){return [];})
  ]).then(function(r){
    var PR=r[0]||[], VE=r[1]||[], MV=r[2]||[], CO=r[3]||[], SH=r[4]||[];
    var shDesde=(r[5]&&r[5][0]&&r[5][0].created_at)?new Date(r[5][0].created_at):null;
    window._stkExactoDesde=shDesde;
    var cf=_repCostoFactory(PR,CO), idx=_repIndiceProductos(PR);
    // ── por producto ──
    var byId={}; PR.forEach(function(p){ p._t=_stkTipoDe(p); p._fis=_stkFisico(p); p._disp=parseInt(p.stock_actual)||0; p._res=parseInt(p.reserva)||0; p._viaje=parseInt(p.en_viaje)||0;
      p._cu=cf.costoFrasco(p); p._x10=parseFloat(p.precio_may_ars)||0; p._x3=parseFloat(p.precio_med_ars)||0; p._x1=parseFloat(p.precio_min_ars)||0;
      p._vc=p._cu*p._fis; p._v10=p._x10*p._fis; p._v3=p._x3*p._fis; p._v1=p._x1*p._fis; p._v30=0; p._v90=0; p._m90=0; p._v7=0; byId[p.id]=p; });
    VE.forEach(function(v){ var seg=String(v.segmento||'').toLowerCase(); if(seg==='combo'||seg==='financiacion'||seg==='decan'||seg==='envio') return; var p=idx.de(v); if(!p) return; var q=parseInt(v.cantidad)||0, t=new Date(v.created_at); p._v90+=q; p._m90+=parseFloat(v.total)||0; if(t>=d30) p._v30+=q; if(t>=d7) p._v7+=q; });
    var conStock=PR.filter(function(p){ return p._fis>0; });
    PR.forEach(function(p){ p._vd=p._v90/90; p._cob=p._vd>0?p._fis/p._vd:(p._fis>0?Infinity:0); });
    // ── KPIs unidades ──
    var fis=_v2Sum(PR,function(p){return p._fis;}), disp=_v2Sum(PR,function(p){return p._disp;}), res=_v2Sum(PR,function(p){return p._res;}), viaje=_v2Sum(PR,function(p){return p._viaje;});
    var nCon=PR.filter(function(p){return p._disp>0;}).length, nSin=PR.filter(function(p){return p._disp<=0;}).length, nCrit=PR.filter(function(p){return p._disp>0&&p._disp<=3;}).length;
    // 2026-12-05 (auditoría): acá se contaba "por debajo del mínimo" comparando contra deposito_m, que NO es un mínimo
    // (son las unidades en el depósito de Marcela). Ahora: críticos que además se están vendiendo (los que conviene reponer ya).
    var nMin=PR.filter(function(p){ return p._disp>0&&p._disp<=3&&p._v30>0; }).length;
    var nSinCosto=PR.filter(function(p){ return p._fis>0&&!(p._cu>0); }).length;
    // ── KPIs valor ──
    var vc=_v2Sum(PR,function(p){return p._vc;}), v10=_v2Sum(PR,function(p){return p._v10;}), v3=_v2Sum(PR,function(p){return p._v3;}), v1=_v2Sum(PR,function(p){return p._v1;});
    var vcRes=_v2Sum(PR,function(p){return p._cu*p._res;}), vcViaje=_v2Sum(PR,function(p){return p._cu*p._viaje;}), v10Viaje=_v2Sum(PR,function(p){return p._x10*p._viaje;});
    var gan10=v10-vc, mg10=v10>0?gan10/v10*100:0, gan1=v1-vc, mg1=v1>0?gan1/v1*100:0;
    // ── rotación ──
    var v30=_v2Sum(PR,function(p){return p._v30;}), v90=_v2Sum(PR,function(p){return p._v90;}), v7=_v2Sum(PR,function(p){return p._v7;});
    var velDia=v90/90, cobGlobal=velDia>0?fis/velDia:Infinity;
    var velDia30=v30/30, cobGlobal30=velDia30>0?fis/velDia30:Infinity;
    var agotan=PR.filter(function(p){ return p._fis>0&&p._vd>0&&p._cob<14; }).sort(function(a,b){ return a._cob-b._cob; });
    // sobrestock = se vende, pero hay para más de 180 días. Lo que no vendió nada en 90 d va en "dormidos" (antes figuraba en los dos)
    var sobre=PR.filter(function(p){ return p._fis>=3&&p._v90>0&&p._cob>180; }).sort(function(a,b){ return b._vc-a._vc; });
    var dormidos=PR.filter(function(p){ return p._fis>0&&p._v90===0; }).sort(function(a,b){ return b._vc-a._vc; });
    var vcDorm=_v2Sum(dormidos,function(p){return p._vc;}), vcSobre=_v2Sum(sobre,function(p){return p._vc;});
    var rotando=PR.filter(function(p){ return p._v90>0; }).length;
    // ── evolución 90 días (semanas) ──
    var ing90=0,sal90=0,int90=0, sem=[]; var lunes=new Date(hoy); lunes.setHours(0,0,0,0); lunes.setDate(lunes.getDate()-((lunes.getDay()+6)%7));
    for(var i=12;i>=0;i--){ var a=new Date(lunes); a.setDate(a.getDate()-7*i); var b=new Date(a); b.setDate(b.getDate()+7); sem.push({a:a,b:b,ing:0,sal:0,int:0,lbl:_repPad(a.getDate())+'/'+_repPad(a.getMonth()+1)}); }
    var _acumMov=function(f,t){ ing90+=f.ing; sal90+=f.sal; int90+=f.int; for(var k=0;k<sem.length;k++){ if(t>=sem[k].a&&t<sem[k].b){ sem[k].ing+=f.ing; sem[k].sal+=f.sal+f.int; sem[k].int+=f.int; break; } } };
    // antes del historial exacto: anotaciones de la app (estimado) · desde entonces: cambios reales de mercadería física
    MV.forEach(function(m){ var t=new Date(m.created_at); if(shDesde && t>=shDesde) return; var f=_stkMovFisico(m); if(!f) return; _acumMov(f,t); });
    SH.forEach(function(s){ var d=parseInt(s.d_fisico)||0; if(!d||s.clase==='producto_eliminado') return;
      _acumMov(d>0?{ing:d,sal:0,int:0}:(s.tipo_app==='costo_producto'?{ing:0,sal:0,int:-d}:{ing:0,sal:-d,int:0}), new Date(s.created_at)); });
    var acum=fis; for(var k=sem.length-1;k>=0;k--){ sem[k].fis=Math.max(0,Math.round(acum)); acum-= (sem[k].ing-sem[k].sal); }
    var fisHace90=sem[0].fis-(sem[0].ing-sem[0].sal), varFis=fis-fisHace90;
    // ── edad del stock (días desde el último ingreso) ──
    var edad={a:0,b:0,c:0,d:0,x:0}, edadV={a:0,b:0,c:0,d:0,x:0};
    conStock.forEach(function(p){ var u=p.ultimo_ingreso_at||p.reingreso_at||p.created_at; var k='x'; if(u){ var dd=(hoy-new Date(u))/864e5; k=dd<=30?'a':dd<=90?'b':dd<=180?'c':'d'; } edad[k]+=p._fis; edadV[k]+=p._vc; });
    var ingresados30=PR.filter(function(p){ var u=p.ultimo_ingreso_at||p.reingreso_at; return u&&(hoy-new Date(u))<=30*864e5; }).length;
    // ── por tipo ──
    var tipos=Object.keys(_STK_TIPOS).map(function(k){ var L=PR.filter(function(p){return p._t===k;}); if(!L.length) return null; return {k:k,n:L.length,fis:_v2Sum(L,function(p){return p._fis;}),disp:_v2Sum(L,function(p){return p._disp;}),res:_v2Sum(L,function(p){return p._res;}),viaje:_v2Sum(L,function(p){return p._viaje;}),sin:L.filter(function(p){return p._disp<=0;}).length,crit:L.filter(function(p){return p._disp>0&&p._disp<=3;}).length,vc:_v2Sum(L,function(p){return p._vc;}),v10:_v2Sum(L,function(p){return p._v10;}),v90:_v2Sum(L,function(p){return p._v90;}),v30:_v2Sum(L,function(p){return p._v30;})}; }).filter(Boolean);
    // ── por marca ──
    var marcas={}; PR.forEach(function(p){ if(p._t!=='perf'&&p._t!=='mist') return; var m=String(p.empresa||'Sin marca').trim()||'Sin marca'; var o=marcas[m]||(marcas[m]={m:m,n:0,fis:0,vc:0,v10:0,v90:0,sin:0}); o.n++; o.fis+=p._fis; o.vc+=p._vc; o.v10+=p._v10; o.v90+=p._v90; if(p._disp<=0) o.sin++; });
    var marcasL=Object.values(marcas).sort(function(a,b){ return b.vc-a.vc; });
    // ── catálogo (árabes / internacionales) ──
    var cat={}; PR.forEach(function(p){ if(p._t!=='perf') return; var c=p.cat_catalogo||'otros'; var o=cat[c]||(cat[c]={c:c,n:0,fis:0,vc:0,v90:0}); o.n++; o.fis+=p._fis; o.vc+=p._vc; o.v90+=p._v90; });
    var catL=Object.values(cat).sort(function(a,b){ return b.fis-a.fis; });
    // ── tops ──
    var topValor=PR.slice().sort(function(a,b){ return b._vc-a._vc; }).slice(0,15), topUnid=PR.slice().sort(function(a,b){ return b._fis-a._fis; }).slice(0,15), topVend=PR.slice().sort(function(a,b){ return b._v90-a._v90; }).slice(0,15);
    var enViaje=PR.filter(function(p){ return p._viaje>0; }).sort(function(a,b){ return b._viaje-a._viaje; });
    var maxVc=topValor.length?topValor[0]._vc:1, maxU=topUnid.length?topUnid[0]._fis:1, maxV90=topVend.length?topVend[0]._v90:1, maxMvc=marcasL.length?marcasL[0].vc:1;
    var nomCorto=function(p){ return p.nombre||('#'+p.id); };
    // ════════ RENDER ════════
    var h="";
    h+="<div style='display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:1rem;gap:.6rem;flex-wrap:wrap'><div><div style='font-size:1.1rem;font-weight:700;color:var(--tx)'>🏷️ Estadísticas de stock</div><div style='font-size:.7rem;color:var(--tx3);margin-top:.15rem'>Foto de hoy "+_repPad(hoy.getDate())+"/"+_repPad(hoy.getMonth()+1)+" · rotación y evolución de los últimos 90 días · "+PR.length+" productos activos · cotización "+_v2Fmt(cf.cotiz)+"</div></div>"+
       "<div style='display:flex;gap:.35rem;flex-wrap:wrap'><button class='btn btn-g' style='font-size:.72rem' onclick=\"navTo('stock',null)\">📦 Ir a Stock y precios</button><button class='btn btn-g' style='font-size:.72rem' onclick='_repCargarStock()'>🔄 Recalcular</button></div></div>";
    // 1) unidades
    h+="<div style='font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);font-weight:700;margin:.2rem 0 .45rem'>Unidades</div><div class='v2-kpis' style='grid-template-columns:repeat(auto-fit,minmax(165px,1fr))'>";
    h+=_stkKpi('📦 Físico en Belle',_repMiles(fis)+' u.','<b>'+_repMiles(disp)+'</b> disponibles + <b>'+_repMiles(res)+'</b> apartadas');
    h+=_stkKpi('✅ Disponibles para vender',_repMiles(disp)+' u.','en <b>'+nCon+'</b> productos con stock','rgba(79,195,138,.16)');
    h+=_stkKpi('🔒 Apartadas (pedidos)',_repMiles(res)+' u.',_v2Fmt(vcRes)+' al costo','rgba(107,156,245,.16)');
    h+=_stkKpi('✈️ En viaje',_repMiles(viaje)+' u.',enViaje.length+' productos · '+_v2Fmt(vcViaje)+' al costo','rgba(242,185,74,.16)');
    h+=_stkKpi('🔴 Sin stock',nSin+' prod.',Math.round(nSin/Math.max(1,PR.length)*100)+'% del catálogo activo','rgba(239,107,123,.16)');
    h+=_stkKpi('🟠 Críticos (1 a 3 u.)',nCrit+' prod.',nMin+' con ventas en los últimos 30 días','rgba(242,185,74,.16)');
    h+="</div>";
    // 2) valor
    h+="<div style='font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);font-weight:700;margin:.5rem 0 .45rem'>Valor de la mercadería (físico: disponible + apartado)</div><div class='v2-kpis' style='grid-template-columns:repeat(auto-fit,minmax(165px,1fr))'>";
    h+=_stkKpi('💰 Valor al costo',_v2Fmt(vc),(nSinCosto?'<span style="color:var(--yel)">'+nSinCosto+' productos con stock sin costo cargado</span>':'todos los productos con stock tienen costo'));
    h+=_stkKpi('🏷️ Valor a precio x10',_v2Fmt(v10),'ganancia potencial <b>'+_v2Fmt(gan10)+'</b> · margen '+mg10.toFixed(0)+'%','rgba(79,195,138,.16)');
    h+=_stkKpi('🏷️ Valor a precio x3',_v2Fmt(v3),'ganancia potencial '+_v2Fmt(v3-vc),'rgba(107,156,245,.16)');
    h+=_stkKpi('🏷️ Valor a precio de lista',_v2Fmt(v1),'ganancia potencial <b>'+_v2Fmt(gan1)+'</b> · margen '+mg1.toFixed(0)+'%','rgba(180,140,242,.16)');
    h+=_stkKpi('✈️ En viaje (a sumar)',_v2Fmt(vcViaje),'vale '+_v2Fmt(v10Viaje)+' a x10 cuando llegue','rgba(242,185,74,.16)');
    h+=_stkKpi('💤 Inmovilizado (sin ventas 90 d)',_v2Fmt(vcDorm),dormidos.length+' productos · '+(vc>0?Math.round(vcDorm/vc*100):0)+'% del valor al costo','rgba(239,107,123,.16)');
    h+="</div>";
    // 3) por tipo + dona
    var filasT=tipos.map(function(t){ return "<tr><td style='font-weight:700'>"+_STK_TIPOS[t.k]+"</td><td>"+t.n+"</td><td><b>"+_repMiles(t.fis)+"</b></td><td>"+_repMiles(t.disp)+"</td><td>"+_repMiles(t.res)+"</td><td>"+_repMiles(t.viaje)+"</td><td style='color:var(--red)'>"+t.sin+"</td><td style='color:var(--yel)'>"+t.crit+"</td><td>"+_repMiles(t.v30)+" / "+_repMiles(t.v90)+"</td><td><b>"+_v2Fmt(t.vc)+"</b></td><td style='color:var(--green)'>"+_v2Fmt(t.v10)+"</td></tr>"; }).join('');
    h+="<div class='v2-grid' style='grid-template-columns:2fr 1fr'>";
    h+=_stkCard('🧩 Por tipo de producto','unidades · vendidas 30 / 90 días · valor',"<div style='overflow:auto'><table style='font-size:.72rem;width:100%;border-collapse:collapse'><thead><tr><th>Tipo</th><th>Prod.</th><th>Físico</th><th>Disp.</th><th>Apart.</th><th>Viaje</th><th>Sin</th><th>Crít.</th><th>Vend. 30/90</th><th>Al costo</th><th>A x10</th></tr></thead><tbody>"+filasT+"</tbody></table></div>");
    h+=_stkCard('🍩 Reparto del valor al costo','por tipo',_v2Dona(tipos.map(function(t){ return {l:_STK_TIPOS[t.k],v:t.vc,c:_STK_COLORES[t.k]}; }),{centro:_v2FmtK(vc),sub:'al costo'}));
    h+="</div>";
    // 4) evolución
    h+="<div class='v2-grid' style='grid-template-columns:2fr 1fr'>";
    h+=_stkCard('📈 Evolución del stock · últimas 13 semanas','entradas vs salidas por semana (lunes a domingo) y físico estimado',_stkBarras(sem));
    var neto=ing90-sal90-int90;
    h+=_stkCard('⚖️ Balance 90 días','movimientos físicos',
      "<div class='v2-mini' style='grid-template-columns:1fr 1fr;margin-top:0'>"+
      "<div><small>Entraron</small><b style='color:var(--green)'>"+_repMiles(ing90)+" u.</b></div><div><small>Salieron por ventas</small><b style='color:var(--red)'>"+_repMiles(sal90)+" u.</b></div>"+
      "<div><small>Consumo interno / muestras</small><b style='color:var(--yel)'>"+_repMiles(int90)+" u.</b></div><div><small>Variación neta</small><b style='color:"+(neto>=0?'var(--green)':'var(--red)')+"'>"+(neto>=0?'+':'')+_repMiles(neto)+" u.</b></div>"+
      "<div><small>Físico hace 90 días (est.)</small><b>"+_repMiles(Math.max(0,fisHace90))+" u.</b></div><div><small>Físico hoy</small><b>"+_repMiles(fis)+" u. <span style='font-size:.65rem;color:"+(varFis>=0?'var(--green)':'var(--red)')+"'>"+(varFis>=0?'▲ +':'▼ ')+_repMiles(varFis)+"</span></b></div>"+
      "<div><small>Productos ingresados (30 d)</small><b>"+ingresados30+"</b></div><div><small>Ritmo de reposición</small><b>"+(ing90/90*7).toFixed(0)+" u./sem.</b></div>"+
      "</div><div style='font-size:.6rem;color:var(--tx3);margin-top:.5rem'>El físico de semanas anteriores se reconstruye hacia atrás desde el stock de hoy con los movimientos registrados; es una estimación.</div>");
    h+="</div>";
    // 5) rotación
    h+="<div style='font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);font-weight:700;margin:.5rem 0 .45rem'>Rotación y cobertura</div><div class='v2-kpis' style='grid-template-columns:repeat(auto-fit,minmax(165px,1fr))'>";
    h+=_stkKpi('🛒 Vendidas (unid.)',_repMiles(v30)+' u. / 30 d','<b>'+_repMiles(v7)+'</b> últimos 7 d · <b>'+_repMiles(v90)+'</b> en 90 d · sin combos ni decants');
    h+=_stkKpi('⏱️ Cobertura global',_stkDias(cobGlobal30),'días de stock al ritmo de los últimos 30 d ('+velDia30.toFixed(1)+' u./día) · '+_stkDias(cobGlobal)+' al ritmo de 90 d','rgba(107,156,245,.16)');
    h+=_stkKpi('🔥 Se agotan en menos de 14 d',agotan.length+' prod.','reponer ya: '+_repMiles(_v2Sum(agotan,function(p){return p._fis;}))+' u. en total','rgba(239,107,123,.16)');
    h+=_stkKpi('🧊 Sobrestock (+180 d)',sobre.length+' prod.',_v2Fmt(vcSobre)+' al costo','rgba(242,185,74,.16)');
    h+=_stkKpi('🔁 Productos que rotan',rotando+' de '+PR.length,Math.round(rotando/Math.max(1,PR.length)*100)+'% tuvo ventas en 90 d','rgba(79,195,138,.16)');
    h+=_stkKpi('💤 Dormidos con stock',dormidos.length+' prod.',_repMiles(_v2Sum(dormidos,function(p){return p._fis;}))+' u. sin ventas en 90 d','rgba(239,107,123,.16)');
    h+="</div>";
    h+="<div class='v2-grid' style='grid-template-columns:1fr 1fr 1fr'>";
    h+=_stkCard('🔥 Se agotan pronto','cobertura < 14 días · reponer',agotan.length?agotan.slice(0,15).map(function(p){ return _stkFila(nomCorto(p),p._fis+' u. · vende '+p._v30+' u./30 d',_stkDias(p._cob),null,p._cob/14*100,'')+''; }).join(''):"<div class='empty'>Nada por agotarse</div>");
    h+=_stkCard('💤 Dormidos (sin ventas 90 d)','ordenados por plata inmovilizada',dormidos.length?dormidos.slice(0,15).map(function(p){ return _stkFila(nomCorto(p),p._fis+' u.',_v2Fmt(p._vc),null,p._vc/Math.max(1,dormidos[0]._vc)*100); }).join('')+(dormidos.length>15?"<div style='font-size:.62rem;color:var(--tx3);margin-top:.3rem'>+"+(dormidos.length-15)+" más</div>":''):"<div class='empty'>Todo rota 👏</div>");
    h+=_stkCard('🧊 Sobrestock','se vende, pero hay para más de 180 días',sobre.length?sobre.slice(0,15).map(function(p){ return _stkFila(nomCorto(p),p._fis+' u. · '+_stkDias(p._cob),_v2Fmt(p._vc),null,p._vc/Math.max(1,sobre[0]._vc)*100); }).join(''):"<div class='empty'>Sin sobrestock</div>");
    h+="</div>";
    // 6) edad + catálogo + marcas
    var edadT=edad.a+edad.b+edad.c+edad.d+edad.x;
    h+="<div class='v2-grid' style='grid-template-columns:1fr 1fr 1.4fr'>";
    h+=_stkCard('🕰️ Antigüedad del stock','unidades según su último ingreso',_v2Dona([{l:'Hasta 30 días',v:edad.a,c:'#4fc38a'},{l:'31 a 90 días',v:edad.b,c:'#6b9cf5'},{l:'91 a 180 días',v:edad.c,c:'#f2b94a'},{l:'Más de 180 días',v:edad.d,c:'#ef6b7b'},{l:'Sin fecha',v:edad.x,c:'#737c95'}],{centro:_repMiles(edadT),sub:'unidades',fmt:function(n){ return _repMiles(n)+' u.'; }})+
      "<div style='font-size:.62rem;color:var(--tx3);margin-top:.4rem'>Más de 180 días: <b style='color:var(--red)'>"+_v2Fmt(edadV.d)+"</b> al costo</div>");
    h+=_stkCard('📚 Perfumes por catálogo','físico · valor al costo · vendidas 90 d',catL.length?catL.map(function(c){ return _stkFila((c.c==='arabes'?'🕌 Árabes':c.c==='internacionales'?'🌍 Internacionales':'📁 '+c.c),c.n+' prod. · vend. '+_repMiles(c.v90)+' u.',_repMiles(c.fis)+' u.',_v2Fmt(c.vc),c.fis/Math.max(1,catL[0].fis)*100); }).join(''):"<div class='empty'>Sin datos</div>");
    h+=_stkCard('🏭 Por marca (perfumes y mists)','top 12 por valor al costo · cobertura',marcasL.slice(0,12).map(function(m){ var cob=m.v90>0?m.fis/(m.v90/90):Infinity; return _stkFila(m.m,m.n+' prod. · '+_repMiles(m.fis)+' u. · '+m.sin+' sin stock · vend. '+_repMiles(m.v90)+' u./90 d',_v2Fmt(m.vc),'cobertura '+_stkDias(cob),m.vc/Math.max(1,maxMvc)*100); }).join('')+(marcasL.length>12?"<div style='font-size:.62rem;color:var(--tx3);margin-top:.3rem'>+"+(marcasL.length-12)+" marcas más</div>":''));
    h+="</div>";
    // 7) tops
    h+="<div class='v2-grid' style='grid-template-columns:1fr 1fr 1fr'>";
    h+=_stkCard('💎 Más plata inmovilizada','top 15 por valor al costo',topValor.map(function(p){ return _stkFila(nomCorto(p),p._fis+' u. × '+_v2Fmt(p._cu),_v2Fmt(p._vc),null,p._vc/Math.max(1,maxVc)*100); }).join(''));
    h+=_stkCard('📦 Más unidades','top 15 por físico',topUnid.map(function(p){ return _stkFila(nomCorto(p),'vende '+p._v30+' u./30 d · '+_stkDias(p._cob),p._fis+' u.',null,p._fis/Math.max(1,maxU)*100); }).join(''));
    h+=_stkCard('🏆 Más vendidos (90 d)','unidades · quedan',topVend.filter(function(p){return p._v90>0;}).map(function(p){ return _stkFila(nomCorto(p),'quedan '+p._fis+' u. · '+_stkDias(p._cob),p._v90+' u.',_v2Fmt(p._m90),p._v90/Math.max(1,maxV90)*100); }).join('')||"<div class='empty'>Sin ventas en 90 días</div>");
    h+="</div>";
    // 8) en viaje
    if(enViaje.length) h+=_stkCard('✈️ En viaje · '+_repMiles(viaje)+' u. en '+enViaje.length+' productos','lo que falta llegar',"<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:0 1rem'>"+enViaje.map(function(p){ return _stkFila(nomCorto(p),'hoy '+p._disp+' disp.',p._viaje+' u.',_v2Fmt(p._cu*p._viaje)); }).join('')+"</div>");
    if(el) el.innerHTML=h;
  }).catch(function(e){ console.error('rep stock',e); if(el) el.innerHTML="<div class='empty'>No se pudieron calcular las estadísticas de stock: "+_v2Esc(e&&e.message||e)+"</div>"; });
}

function _repPanoRender(){
  var raw = window._repPanoRaw; if(!raw) return;
  var group = _repPanoGroupEff(raw.rango);
  var buckets = _repPanoBuckets(raw.rango, group);
  var idx = {}; buckets.forEach(function(b,i){ b.ing=0; b.cost=0; b.gan=0; b.unid=0; b.nv=0; b.gasto=0; b._ped={}; idx[b.key]=i; });

  var porProd = {}, porMarca = {};
  function _marcaDeVenta(v){
    var pr = raw.prodDe ? raw.prodDe(v) : null;
    var m=(pr && pr.empresa) || (raw.mapMarca && raw.mapMarca[v.producto_id]) || "";
    if(m) return m.trim();
    var nm=v.producto_nombre||"";
    if(nm.indexOf(" - ")>0) return nm.split(" - ")[0].trim();
    if(nm.indexOf("-")>0) return nm.split("-")[0].trim();
    return "Otras";
  }
  var caja = raw.caja;
  // 2026-10-10: los totales salen de _repTotales (la misma cuenta que usa el dashboard), acá solo se arman los tramos
  var _T=_repTotales(raw, function(v,t,cl,q,ex){
    var k=_repVentaKey(v.created_at, group);
    if(idx[k]!==undefined){ var b=buckets[idx[k]]; b.ing+=t; b.cost+=cl; b.gan+=(t-cl); b.unid+=q; if(!ex){ b.nv++; b._ped[v.nro_orden||("#"+v.id)]=1; } }
    if(ex) return;   // los pagos a cuenta no tienen producto/marca asignados
    var pn=v.producto_nombre||("ID "+(v.producto_id||"?"));
    // 2026-11-21: el ranking usa lo VENDIDO (total de la línea), no el criterio de caja: un producto de un pedido
    // pagado por cuenta corriente quedaba con unidades y $0 (su plata entra como "pago", sin producto asignado).
    var tb=parseFloat(v.total)||0;
    if(!porProd[pn]) porProd[pn]={nombre:pn, fact:0, unid:0};
    porProd[pn].fact+=tb; porProd[pn].unid+=q;
    var mk=_marcaDeVenta(v);
    if(!porMarca[mk]) porMarca[mk]={nombre:mk, fact:0, unid:0};
    porMarca[mk].fact+=tb; porMarca[mk].unid+=q;
  });
  // devoluciones: bajan el tramo en el que se devolvió la plata (para que los tramos sumen el total)
  (_T.devFilas||[]).forEach(function(dv){ var k=_repVentaKey(dv.created_at, group); if(idx[k]!==undefined){ var b=buckets[idx[k]]; b.ing-=dv.monto; b.cost-=dv.costo; b.gan-=(dv.monto-dv.costo); } });
  (raw.gastos||[]).forEach(function(g){ var m=parseFloat(g.monto)||0; var k=_repVentaKey(g.created_at, group); if(idx[k]!==undefined) buckets[idx[k]].gasto+=m; });
  (_T.retFilas||[]).forEach(function(g){ var k=_repVentaKey(g.created_at, group); if(idx[k]!==undefined) buckets[idx[k]].gasto+=g.monto; });   // capital de socios: también es gasto
  var totIng=_T.ing, totCost=_T.cost, totUnid=_T.unid, ventasCount=_T.nv, sinCostoN=_T.sinCostoN, sinCostoFact=_T.sinCostoFact, totGasto=_T.gasto;
  var totGan = _T.gan;
  var ganNeta = _T.neta;
  var margen = _T.margen;
  var tk = _repTicket(raw.ventas);

  // series por variable (los tramos futuros de un período en curso van en blanco)
  var futuro = _repBucketFuturoDesde(buckets, group, raw.rango);
  function serie(fn){ return buckets.map(function(b,i){ return (futuro>=0 && i>=futuro) ? null : fn(b); }); }
  var serieData = {
    ingresos: serie(function(b){return b.ing;}),
    ganBruta: serie(function(b){return b.gan;}),
    ganNeta:  serie(function(b){return b.gan - b.gasto;}),
    costos:   serie(function(b){return b.cost;}),
    gastos:   serie(function(b){return b.gasto;}),
    ticket:   serie(function(b){var np=Object.keys(b._ped).length; return np>0 ? b.ing/np : 0;}),
    rentab:   serie(function(b){return b.ing>0 ? b.gan/b.ing*100 : 0;})
  };

  var groupLbl = group==="dia"?"por día":group==="semana"?"por semana":group==="anio"?"por año":"por mes";
  var h="";
  h += _repHeaderSeccion("📈 Panorama", "panorama");
  h += _repGlosarioBases();

  // KPIs
  h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.6rem;margin-bottom:1rem'>";
  h += _repPanoKpi("💵 Cobrado (caja)", fmt(totIng), "var(--acc)", (caja && caja.extraMonto>0) ? "incluye "+fmt(caja.extraMonto)+" de "+caja.extraN+" pago"+(caja.extraN===1?"":"s")+" de cuenta corriente" : "plata que entró en el período");
  h += _repPanoKpi("💎 Ganancia bruta", fmt(totGan), "var(--green)", margen.toFixed(1)+"% margen");
  h += _repPanoKpi("🧾 Costo productos", fmt(totCost), "var(--red)");
  h += _repPanoKpi("💸 Gastos operativos", fmt(_T.gastoOp), "#d4589a", "envíos, comisiones, nafta, etc.");
  if(_T.retiros>0) h += _repPanoKpi("👥 Capital socios", fmt(_T.retiros), "#b48cf2", "sueldo del equipo · "+_T.nRet+" retiro"+(_T.nRet===1?"":"s"));
  h += _repPanoKpi("✅ Ganancia neta", fmt(ganNeta), ganNeta>=0?"var(--green)":"var(--red)", _T.retiros>0 ? "bruta − gastos − capital" : "");
  h += _repPanoKpi("📦 Unidades", totUnid.toLocaleString("es-AR"), "var(--tx)", tk.pedidos+" pedidos · "+ventasCount+" líneas");
  h += _repPanoKpi("🧾 Ticket promedio", fmt(tk.ticket), "#9a8fd4", "por pedido · "+fmt(tk.porUnidad)+" por unidad");
  h += "</div>";
  h += _repNotaAparte(_T);
  if(sinCostoN>0) h += "<div style='font-size:.7rem;color:var(--tx3);margin:-.4rem 0 1rem;padding:.45rem .7rem;background:rgba(230,180,60,.08);border:1px solid rgba(230,180,60,.25);border-radius:7px'>⚠️ "+sinCostoN+" venta"+(sinCostoN===1?"":"s")+" por "+fmt(sinCostoFact)+" no tienen costo cargado (el producto no tiene costo en la ficha o no se pudo identificar): su ganancia figura al 100%.</div>";

  // Controles
  h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h += "<div style='display:flex;flex-wrap:wrap;gap:.6rem;justify-content:space-between;align-items:center;margin-bottom:.8rem'>";
  h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx)'>Evolución <span style='color:var(--tx3);font-weight:500;font-size:.72rem'>("+groupLbl+")</span></div>";
  h += "<div style='display:flex;gap:.35rem;flex-wrap:wrap'>";
  ["auto","dia","semana","mes","anio"].forEach(function(g){
    var lbl={auto:"Auto",dia:"Día",semana:"Semana",mes:"Mes",anio:"Año"}[g];
    var on=window._repPanoGroup===g;
    h += "<button onclick=\"_repPanoSetGroup('"+g+"')\" class='btn "+(on?"btn-a":"btn-g")+"' style='font-size:.66rem;padding:.26rem .6rem'>"+lbl+"</button>";
  });
  h += "</div></div>";
  // Selector de variables
  h += "<div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.4rem'>Variables (tocá para mostrar/ocultar)</div>";
  h += "<div style='display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.9rem'>";
  _REP_PANO_VARS.forEach(function(v){ h += _repPanoChip(v.k, v.lbl, v.color); });
  h += "</div>";

  var seriesIzq=[], seriesDer=[];
  _REP_PANO_VARS.forEach(function(v){
    if(!window._repPanoVars[v.k]) return;
    var s={nombre:v.lbl, color:v.color, datos:serieData[v.k], fmt:v.fmt};
    if(v.k==="ticket") s.promedio=true;   // un ticket no se suma: en la leyenda y en la tabla va el promedio
    if(v.eje==="der") seriesDer.push(s); else seriesIzq.push(s);
  });
  var totalActivas = seriesIzq.length+seriesDer.length;
  if(!totalActivas) h += "<div style='text-align:center;color:var(--tx3);padding:2rem;font-size:.8rem;font-style:italic'>Activá al menos una variable arriba ↑</div>";
  else if(!raw.ventas.length && !buckets.some(function(b){ return (b.ing||0)!==0 || (b.gasto||0)!==0; })) h += "<div style='text-align:center;color:var(--tx3);padding:2rem;font-size:.8rem;font-style:italic'>No hay movimientos en este período</div>";
  else h += _repChartMulti(buckets.map(function(b){return b.label;}), seriesIzq, seriesDer);
  h += "</div>";

  // Top productos
  var arr = Object.keys(porProd).map(function(k){return porProd[k];});
  arr.sort(function(a,b){ return window._repPanoTop==="unid" ? (b.unid-a.unid) : (b.fact-a.fact); });
  var top = arr.slice(0,10);
  h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h += "<div style='display:flex;flex-wrap:wrap;gap:.6rem;justify-content:space-between;align-items:center;margin-bottom:.9rem'>";
  h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx)'>🏆 Top 10 productos más vendidos</div>";
  h += "<div style='display:flex;gap:.35rem'>";
  h += "<button onclick=\"_repPanoSetTop('fact')\" class='btn "+(window._repPanoTop==="fact"?"btn-a":"btn-g")+"' style='font-size:.66rem;padding:.26rem .6rem'>Por facturación</button>";
  h += "<button onclick=\"_repPanoSetTop('unid')\" class='btn "+(window._repPanoTop==="unid"?"btn-a":"btn-g")+"' style='font-size:.66rem;padding:.26rem .6rem'>Por unidades</button>";
  h += "</div></div>";
  if(!top.length) h += "<div style='text-align:center;color:var(--tx3);padding:1.5rem;font-size:.8rem;font-style:italic'>Sin datos</div>";
  else h += _repChartBarras(top.map(function(p){ return { label:_nomMl(p.nombre), valor: window._repPanoTop==="unid"?p.unid:p.fact, sub: window._repPanoTop==="unid"?(p.unid+" u"):fmt(p.fact) }; }), window._repPanoTop==="unid");
  h += "</div>";

  // Top marcas
  var arrM = Object.keys(porMarca).map(function(k){return porMarca[k];});
  arrM.sort(function(a,b){ return window._repPanoTop==="unid" ? (b.unid-a.unid) : (b.fact-a.fact); });
  var topM = arrM.slice(0,10);
  h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.9rem'>🏷️ Top 10 marcas más vendidas <span style='color:var(--tx3);font-weight:500;font-size:.72rem'>("+(window._repPanoTop==="unid"?"por unidades":"por facturación")+")</span></div>";
  if(!topM.length) h += "<div style='text-align:center;color:var(--tx3);padding:1.5rem;font-size:.8rem;font-style:italic'>Sin datos</div>";
  else h += _repChartBarras(topM.map(function(p){ return { label:p.nombre, valor: window._repPanoTop==="unid"?p.unid:p.fact, sub: window._repPanoTop==="unid"?(p.unid+" u"):fmt(p.fact) }; }), window._repPanoTop==="unid");
  h += "</div>";

  var el=document.getElementById("_repContenido"); if(el) el.innerHTML=h;
}
function _repPanoChip(key, label, color){
  var on=window._repPanoVars[key];
  return "<button onclick=\"_repPanoToggleVar('"+key+"')\" style='display:inline-flex;align-items:center;gap:.35rem;background:"+(on?color:"var(--sur2)")+";color:"+(on?"#fff":"var(--tx3)")+";border:1px solid "+(on?color:"var(--bd)")+";border-radius:20px;padding:.3rem .7rem;font-size:.68rem;font-weight:600;cursor:pointer;font-family:inherit;transition:all .2s'>"+
    "<span style='width:8px;height:8px;border-radius:50%;background:"+(on?"#fff":color)+";display:inline-block'></span>"+label+"</button>";
}
function _repPanoSetGroup(g){ window._repPanoGroup=g; _repPanoRender(); }
function _repPanoToggleVar(k){ window._repPanoVars[k]=!window._repPanoVars[k]; _repPanoRender(); }
function _repPanoSetTop(t){ window._repPanoTop=t; _repPanoRender(); }

// ════════════════════════════════════════════════════════════════════
// SECCIÓN 1: FINANCIERO
// ════════════════════════════════════════════════════════════════════
function _repCargarFinanciero(){
  var r = _repCalcRango(window._repPeriodo);
  var desdeISO = r.desde.toISOString().slice(0,10);
  var hastaISO = r.hasta.toISOString().slice(0,10);

  Promise.all([
    _repObtenerCobrosPeriodo(),
    // Cuentas por cobrar — pedidos no cobrados completos
    apiGetAll("pedidos_catalogo", "select=id,nro_orden,total,cobrado_total,cliente_id,created_at,es_cc,estado&estado=neq.cancelado&estado=neq.cobrado&limit=5000").catch(function(){return [];}),
    // Saldo a favor de clientes
    apiGetAll("clientes", "select=id,nombre,apellido,saldo_cc&saldo_cc=gt.0&order=saldo_cc.desc&limit=2000").catch(function(){return [];}),
    // Período anterior para comparar (mismo tramo si el período está en curso)
    _repObtenerPeriodoAnterior(),
    // devoluciones del período (se restan de lo cobrado, igual que en Panorama y Rentabilidad)
    _repGastos("&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()).catch(function(){return [];})
  ]).then(function(data){
    var cobros = data[0]; var pendientes = data[1]; var aFavor = data[2]; var anterior = data[3];
    var _apFin = _repAparte(r);
    var cmp = _repComparativa(window._repPeriodo);

    // Cálculos
    var totalCCPagos = (cobros.ccPagos||[]).reduce(function(s,p){return s+(parseFloat(p.monto)||0);}, 0);
    var totalVentas = (cobros.ventas||[]).reduce(function(s,v){return s+(parseFloat(v.total)||0);}, 0);
    var totalIngresos = totalCCPagos + totalVentas - (_apFin.devol||0);
    // cobros directos = pedidos distintos (una venta de 5 productos son 5 renglones, pero es UN cobro)
    var nDirectos = (function(){ var m={}; (cobros.ventas||[]).forEach(function(v){ m[v.nro_orden||("#"+v.id)]=1; }); return Object.keys(m).length; })();

    // Forma de pago: combinar formas de cc_pagos y ventas.forma_cobro
    var porForma = {efectivo:0, transferencia:0, tarjeta:0, otro:0};
    (cobros.ccPagos||[]).forEach(function(p){
      var f = (p.forma_pago||"otro").toLowerCase();
      if(porForma[f]===undefined) f = "otro";
      porForma[f] += parseFloat(p.monto)||0;
    });
    (cobros.ventas||[]).forEach(function(v){
      var f = (v.forma_cobro||"otro").toLowerCase();
      if(porForma[f]===undefined) f = "otro";
      porForma[f] += parseFloat(v.total)||0;
    });

    // Cuentas por cobrar: separamos lo que ya se entregó y falta cobrar (parciales / CC)
    // de los pedidos que todavía están en curso (reservados / pendientes), que no es deuda todavía.
    var totalPendiente = 0, pedPendientes = pendientes.length, parcialFalta = 0, parcialN = 0, enCursoTot = 0, enCursoN = 0;
    pendientes.forEach(function(p){
      var falta = (parseFloat(p.total)||0) - (parseFloat(p.cobrado_total)||0);
      totalPendiente += falta;
      if(p.estado === "cobrado_parcial" || p.es_cc){ parcialFalta += falta; parcialN++; } else { enCursoTot += falta; enCursoN++; }
    });

    // Saldo a favor
    var totalSaldoFavor = aFavor.reduce(function(s,c){return s+(parseFloat(c.saldo_cc)||0);}, 0);

    // 💵 Pagos a cuenta: parte de los pagos CC que fue a pedidos que siguen SIN saldar (todavía no son ventas)
    var appsPorPago = {}; (cobros.apps||[]).forEach(function(a){ (appsPorPago[a.pago_id] = appsPorPago[a.pago_id] || []).push(a); });
    var aCuentaTot = 0, aCuentaN = 0, aCuentaPed = {};
    (cobros.apps||[]).forEach(function(a){ if(a.cubrio_pedido_completo) return; if(a.pedidos_catalogo && a.pedidos_catalogo.estado==='cobrado') return; /* 2026-12-19: el pedido ya se saldó después */ aCuentaTot += parseFloat(a.monto_aplicado)||0; aCuentaN++; if(a.pedido_id) aCuentaPed[a.pedido_id]=1; });
    function _descPago(p){
      var as = appsPorPago[p.id]||[]; if(!as.length) return p.nota||"";
      return as.map(function(a){ var pd=a.pedidos_catalogo||{}; var nro=pd.nro_orden||("#"+a.pedido_id); if(a.cubrio_pedido_completo) return "saldó "+nro; var falta=Math.max(0,(parseFloat(pd.total)||0)-(parseFloat(pd.cobrado_total)||0)); return "a cuenta de "+nro+(falta>0?" · faltan "+fmt(falta):""); }).join(" · ")+(p.nota?" — "+p.nota:"");
    }

    // Comparativa
    var deltaIngresos = totalIngresos - anterior.totalIngresos;
    var deltaPct = anterior.totalIngresos > 0 ? (deltaIngresos / anterior.totalIngresos * 100) : 0;

    var h = "";
    h += _repHeaderSeccion("💰 Financiero", "financiero", { totalCobros: cobros.ccPagos.length + cobros.ventas.length });
    h += _repGlosarioBases();

    // ── KPIs principales ──
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.7rem;margin-bottom:1rem'>";

    h += _repKPI("💵 Cobrado en el período (caja)", fmt(totalIngresos), {
      sub: (cobros.ccPagos.length + nDirectos) + " cobros · contado + cuenta corriente, sin contar dos veces los pedidos saldados" + (_apFin.devol>0 ? " · ya restados "+fmt(_apFin.devol)+" devueltos a clientes ("+_apFin.nDev+")" : ""),
      delta: (anterior.totalIngresos>0 ? deltaPct : undefined),
      deltaSub: cmp.etiqueta + " · antes " + fmt(anterior.totalIngresos)
    });
    // (la tarjeta "Facturado" se quitó: todo Reportes usa criterio de caja)

    h += _repKPI("📋 Falta cobrar", fmt(parcialFalta), {
      sub: parcialN + " pedido"+(parcialN===1?"":"s")+" cobrado"+(parcialN===1?"":"s")+" parcial / CC · "+enCursoN+" en curso por "+fmt(enCursoTot),
      color: parcialFalta > 0 ? "var(--red)" : "var(--green)"
    });

    h += _repKPI("✅ Saldo a favor (debemos)", fmt(totalSaldoFavor), {
      sub: aFavor.length + " cliente"+(aFavor.length===1?"":"s"),
      color: "var(--yel)"
    });

    h += _repKPI("📊 Cobros del período", String(cobros.ccPagos.length + nDirectos), {
      sub: cobros.ccPagos.length + " de cuenta corriente + " + nDirectos + " pedidos cobrados en el momento"
    });

    h += _repKPI("💵 Pagos a cuenta", fmt(aCuentaTot), {
      sub: aCuentaN + " pago"+(aCuentaN===1?"":"s")+" a "+Object.keys(aCuentaPed).length+" pedido"+(Object.keys(aCuentaPed).length===1?"":"s")+" sin saldar · cuentan el día que entran (también en Panorama y Rentabilidad)",
      color: "var(--acc)"
    });

    h += "</div>";

    // ── Evolución de los cobros en el período ──
    h += (function(){
      var vs = (cobros.ventas||[]), cc = (cobros.ccPagos||[]).map(function(p){ return {created_at:(p.fecha||String(p.created_at||"").slice(0,10))+"T12:00:00", total:p.monto}; });
      var s1 = _repSerieTiempo(vs, r, function(v){ return parseFloat(v.total)||0; });
      var s2 = _repSerieTiempo(cc, r, function(p){ return parseFloat(p.total)||0; });
      var chart = _repChartXY(s1.labels, [
        {nombre:"Cobros directos", color:"#4caf82", datos:s1.datos, tipo:"bar"},
        {nombre:"Pagos a cuenta corriente", color:"#c9963a", datos:s2.datos, tipo:"bar"}
      ], {h:280});
      return "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'><div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.2rem'>📈 Cobros en el tiempo</div><div style='font-size:.66rem;color:var(--tx3);margin-bottom:.8rem'>Lo que entró cada día/semana: ventas cobradas en el momento y pagos de cuenta corriente.</div>"+chart+"</div>";
    })();

    // ── Por forma de pago ──
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.7rem'>💳 Ingresos por forma de pago</div>";
    h += "<div style='margin-bottom:1rem'>"+_repChartDona([{label:'Efectivo',valor:porForma.efectivo,color:'#4caf82'},{label:'Transferencia',valor:porForma.transferencia,color:'#c9963a'},{label:'Tarjeta',valor:porForma.tarjeta,color:'#5a9fd4'},{label:'Otro',valor:porForma.otro,color:'#9a8fb5'}])+"</div>";
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.6rem'>";
    var iconos = {efectivo:"💵", transferencia:"🏦", tarjeta:"💳", otro:"📌"};
    var nombresForma = {efectivo:"Efectivo", transferencia:"Transferencia", tarjeta:"Tarjeta", otro:"Otro"};
    Object.keys(porForma).forEach(function(k){
      var _totForma = Object.keys(porForma).reduce(function(t,x){ return t+(porForma[x]||0); },0);   // 2026-12-19: sobre lo cobrado por forma (antes sobre el total con devoluciones restadas: sumaban más de 100 %)
      var pct = _totForma > 0 ? (porForma[k]/_totForma*100) : 0;
      h += "<div style='background:var(--sur2);border-radius:8px;padding:.6rem .8rem'>";
      h += "<div style='display:flex;justify-content:space-between;align-items:center'>";
      h += "<span style='font-size:.78rem;color:var(--tx2)'>"+iconos[k]+" "+nombresForma[k]+"</span>";
      h += "<span style='font-size:.62rem;color:var(--tx3);font-weight:600'>"+pct.toFixed(1)+"%</span>";
      h += "</div>";
      h += "<div style='font-size:1.1rem;font-weight:700;color:var(--tx);margin-top:.2rem'>"+fmt(porForma[k])+"</div>";
      h += "</div>";
    });
    h += "</div></div>";

    // ── Listado de cobros del período ──
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.7rem'>";
    h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx)'>📜 Detalle de cobros</div>";
    h += "<button class='btn btn-g' onclick='_repExportFinanciero()' style='font-size:.72rem'>⬇ Exportar Excel</button>";
    h += "</div>";

    var todosCobros = [];
    (cobros.ccPagos||[]).forEach(function(p){
      var _as=appsPorPago[p.id]||[], _parcial=_as.length&&_as.every(function(a){return !a.cubrio_pedido_completo;});
      todosCobros.push({tipo:_parcial?"A cuenta":"CC", fecha:p.fecha||p.created_at, monto:p.monto, forma:p.forma_pago, vendedor:p.vendedor_id, registrado:p.registrado_por, nota:_descPago(p)});
    });
    (cobros.ventas||[]).forEach(function(v){
      todosCobros.push({tipo:"Venta", fecha:v.created_at, monto:v.total, forma:v.forma_cobro, vendedor:v.vendedor_id, registrado:"", nota:(v.nro_orden||"")+" — "+_nomMl(v.producto_nombre,v.producto_id)+(v._neto_caja?" · neto de pagos a cuenta ya registrados (de "+fmt(v.total_bruto)+")":"")});
    });
    todosCobros.sort(function(a,b){return new Date(b.fecha) - new Date(a.fecha);});

    if(!todosCobros.length){
      h += "<div style='text-align:center;padding:1.5rem;color:var(--tx3);font-style:italic;font-size:.78rem'>No hay cobros en este período</div>";
    } else {
      h += "<div style='overflow-x:auto'>";
      h += "<table style='width:100%;font-size:.76rem;border-collapse:collapse'>";
      h += "<thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.66rem;text-transform:uppercase'>";
      h += "<th style='padding:.5rem'>Fecha</th><th>Tipo</th><th>Monto</th><th>Forma</th><th>Vendedor</th><th>Detalle</th>";
      h += "</tr></thead><tbody>";
      todosCobros.slice(0, 100).forEach(function(c){
        h += "<tr style='border-bottom:1px solid var(--bd)'>";
        h += "<td style='padding:.45rem .5rem'>"+_admFmtFechaCorta(c.fecha)+"</td>";
        h += "<td><span style='background:"+(c.tipo==="Venta"?"rgba(76,175,130,.15)":c.tipo==="A cuenta"?"rgba(230,180,60,.15)":"rgba(196,150,90,.15)")+";color:"+(c.tipo==="Venta"?"var(--green)":c.tipo==="A cuenta"?"var(--yel)":"var(--acc)")+";padding:.1rem .4rem;border-radius:4px;font-size:.66rem;font-weight:600'>"+c.tipo+"</span></td>";
        h += "<td style='font-weight:700;color:var(--green)'>"+fmt(c.monto)+"</td>";
        h += "<td>"+(c.forma||"—")+"</td>";
        h += "<td>"+_repNombreVendedor(c.vendedor)+"</td>";
        h += "<td style='color:var(--tx3);font-size:.7rem'>"+_admEsc(c.nota||"")+"</td>";
        h += "</tr>";
      });
      h += "</tbody></table>";
      if(todosCobros.length > 100) h += "<div style='text-align:center;padding:.6rem;color:var(--tx3);font-size:.7rem'>Mostrando 100 de "+todosCobros.length+" cobros. Exportá a Excel para ver todos.</div>";
      h += "</div>";
    }
    h += "</div>";

    // Guardar para exportar
    window._repFinancieroData = { totalIngresos, porForma, totalPendiente, totalSaldoFavor, todosCobros };

    var el = document.getElementById("_repContenido"); if(el) el.innerHTML = h;
  }).catch(function(e){
    console.error("[belle] _repCargarFinanciero error:", e);
    var el = document.getElementById("_repContenido");
    if(el) el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar reportes financieros</div>";
  });
}

function _repAlerta(color, icono, titulo, texto){
  var bg={red:"rgba(224,101,90,.10)",yel:"rgba(230,180,60,.10)",green:"rgba(76,175,130,.10)",blue:"rgba(90,159,212,.10)"}[color];
  var bd={red:"rgba(224,101,90,.35)",yel:"rgba(230,180,60,.35)",green:"rgba(76,175,130,.35)",blue:"rgba(90,159,212,.35)"}[color];
  var cl={red:"#e0655a",yel:"#e0b43c",green:"#4caf82",blue:"#5a9fd4"}[color];
  return "<div style='background:"+bg+";border:1px solid "+bd+";border-radius:10px;padding:.8rem .9rem;display:flex;gap:.7rem;align-items:flex-start'>"+
    "<div style='font-size:1.3rem;line-height:1'>"+icono+"</div>"+
    "<div style='flex:1'><div style='font-size:.82rem;font-weight:700;color:"+cl+";margin-bottom:.15rem'>"+titulo+"</div><div style='font-size:.74rem;color:var(--tx2);line-height:1.5'>"+texto+"</div></div>"+
  "</div>";
}

// Helper: panel de alerta detallado (header + cuerpo expandido)
function _repAlertaBig(color, icono, titulo, resumen, cuerpo){
  var map={red:["rgba(224,101,90,.09)","rgba(224,101,90,.35)","#e0655a"],yel:["rgba(230,180,60,.09)","rgba(230,180,60,.35)","#e0b43c"],green:["rgba(76,175,130,.09)","rgba(76,175,130,.35)","#4caf82"],blue:["rgba(90,159,212,.09)","rgba(90,159,212,.35)","#5a9fd4"]};
  var c=map[color]||map.blue;
  return "<div style='background:"+c[0]+";border:1px solid "+c[1]+";border-radius:12px;padding:1rem;margin-bottom:.8rem'>"+
    "<div style='display:flex;gap:.7rem;align-items:flex-start;margin-bottom:"+(cuerpo?".85rem":"0")+"'>"+
      "<div style='font-size:1.5rem;line-height:1;flex-shrink:0'>"+icono+"</div>"+
      "<div style='flex:1;min-width:0'><div style='font-size:.9rem;font-weight:700;color:"+c[2]+"'>"+titulo+"</div><div style='font-size:.76rem;color:var(--tx2);line-height:1.5;margin-top:.15rem'>"+resumen+"</div></div>"+
    "</div>"+(cuerpo||"")+"</div>";
}
function _repMiniStat(label, valor, color){
  return "<div style='background:var(--sur2);border-radius:8px;padding:.5rem .65rem'><div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em;margin-bottom:.15rem'>"+label+"</div><div style='font-size:.92rem;font-weight:700;color:"+(color||"var(--tx)")+"'>"+valor+"</div></div>";
}
function _repWaLink(tel, nombre){
  var t=String(tel||"").replace(/[^\d]/g,"");
  if(t.length<8) return "";
  if(t.slice(0,2)!=="54"){ t=t.replace(/^0/,"").replace(/^15/,""); t="549"+t; }
  var msg="Hola "+(nombre||"").split(" ")[0]+"! Te extrañamos en Belle 💛 Llegaron novedades y tenemos ofertas pensadas para vos. ¿Te paso el catálogo?";
  return "https://wa.me/"+t+"?text="+encodeURIComponent(msg);
}

function _repCargarProyeccion(){
  var r = _repCalcRango(window._repPeriodo);
  var dur = r.hasta - r.desde;
  var rAnt = _repRangoAnterior(window._repPeriodo, r); // período anterior de calendario (agosto entero contra septiembre)
  var hace60 = new Date(Date.now() - 60*86400000);
  Promise.all([
    apiGetAll("ventas", "select=id,vendedor_id,producto_id,producto_nombre,cantidad,total,costo_unit,segmento,created_at,origen,nro_orden,combo_id&estado=in.(confirmada,archivada_periodo)&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=8000").catch(function(){return [];}),
    apiGetAll("ventas", "select=id,total,created_at,nro_orden&estado=in.(confirmada,archivada_periodo)&created_at=gte."+rAnt.desde.toISOString()+"&created_at=lt."+rAnt.hasta.toISOString()+"&limit=8000").catch(function(){return [];}),
    _repGastos("&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()).catch(function(){return [];}),
    _repGastos("&created_at=gte."+rAnt.desde.toISOString()+"&created_at=lt."+rAnt.hasta.toISOString()).catch(function(){return [];}),
    apiGetAll("productos", "select=id,nombre,empresa,ml,activo,oculto,costo_ind,costo_log,costo_ars,stock_actual,created_at,ultimo_ingreso_at,reingreso_at&limit=6000").catch(function(){return [];}),
    apiGet("combos", "select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000").catch(function(){return [];}),
    apiGetAll("pedidos_catalogo", "select=cliente_id,total,created_at&estado=neq.cancelado&limit=20000").catch(function(){return [];}),
    apiGetAll("clientes", "select=id,nombre,apellido,telefono_principal,vendedor_asignado_id&limit=6000").catch(function(){return [];}),
    _repVentasConCombos(apiGetAll("ventas", "select=producto_id,cantidad,created_at,combo_id&estado=in.(confirmada,archivada_periodo)&created_at=gte."+hace60.toISOString())).catch(function(){return [];}),
    _repObtenerAplicaciones()
  ]).then(function(data){
    var vAct=data[0]||[], vAnt=data[1]||[], gAct=data[2]||[], gAnt=data[3]||[], productos=data[4]||[], combos=data[5]||[], pedidos=data[6]||[], clientes=data[7]||[], ventas60=data[8]||[], apps=data[9]||[];
    var cf=_repCostoFactory(productos, combos), cotiz=cf.cotiz;
    function costoU(v){ return cf.costoUnit(v); }
    // 2026-10-10: mismo criterio de caja que el Panorama y el dashboard (pagos a cuenta el día que entran, con su costo)
    var cajaAct=_repCaja(apps, vAct, r, cf), cajaAnt=_repCaja(apps, vAnt, rAnt, cf);
    vAct=cajaAct.todo.map(function(v){ var ex=!!v._extra, cu=ex?0:_repPanoSafeCosto(cf.costoUnit,v); var o={}; for(var k in v) o[k]=v[k]; o.total=cajaAct.fact(v); o._costo=cajaAct.costo(v,cu); return o; });
    vAnt=cajaAnt.todo.map(function(v){ var o={}; for(var k in v) o[k]=v[k]; o.total=cajaAnt.fact(v); return o; });

    var group="dia";
    var diasTot=Math.max(1, Math.round(dur/86400000));
    if(diasTot>92){ group="mes"; } else if(diasTot>45){ group="semana"; }
    var buckets=_repPanoBuckets(r, group), idx={}; buckets.forEach(function(b,i){ b.ing=0; idx[b.key]=i; });
    var ingReal=0, ganReal=0;
    vAct.forEach(function(v){ var t=parseFloat(v.total)||0; ingReal+=t; ganReal+=(t-(v._costo!=null?v._costo:costoU(v)*(parseInt(v.cantidad)||0))); var k=_repVentaKey(v.created_at,group); if(idx[k]!==undefined) buckets[idx[k]].ing+=t; });
    var ingAnt=vAnt.reduce(function(s,v){return s+(parseFloat(v.total)||0);},0);
    // 2026-11-21: devoluciones netas (igual que Panorama)
    var _apP=_repAparte(r, cf.costoUnit), _apPA=_repAparte(rAnt, null);
    ingReal-=_apP.devol; ganReal-=(_apP.devol-_apP.devolCosto); ingAnt-=_apPA.devol;
    var gastoAct=gAct.reduce(function(s,g){return s+(parseFloat(g.monto)||0);},0)+_apP.retiros;      // operativos + capital de socios
    var gastoAnt=gAnt.reduce(function(s,g){return s+(parseFloat(g.monto)||0);},0)+_apPA.retiros;

    var ahora=Date.now();
    var enCurso = (r.desde.getTime()<=ahora && ahora<r.hasta.getTime());
    var diasTrans = enCurso ? Math.max(0.5,(ahora-r.desde.getTime())/86400000) : diasTot;
    var frac = Math.min(1, diasTrans/diasTot);
    var proyIng = enCurso&&frac>0 ? ingReal/frac : ingReal;
    var proyGan = enCurso&&frac>0 ? ganReal/frac : ganReal;

    var real=[], proy=[], accum=0;
    var hoyIdx=_repBucketHoyIdx(buckets, group);
    buckets.forEach(function(b,i){ accum+=b.ing; real.push(i<=hoyIdx?accum:null); });
    var realHoy = real[hoyIdx]!=null?real[hoyIdx]:accum;
    buckets.forEach(function(b,i){ if(i<hoyIdx){ proy.push(null); } else if(i===hoyIdx){ proy.push(realHoy); } else { var t=(i-hoyIdx)/(buckets.length-1-hoyIdx||1); proy.push(realHoy+(proyIng-realHoy)*t); } });
    if(!enCurso){ proy=buckets.map(function(){return null;}); }

    var margenAct = ingReal>0?(ganReal/ingReal*100):0;
    var deltaProy = ingAnt>0 ? (proyIng-ingAnt)/ingAnt*100 : 0;

    // Stock dormido con detalle
    var vendidos60={}; ventas60.forEach(function(v){ if(v.producto_id) vendidos60[v.producto_id]=true; });
    var dormN=0, dormPlata=0, dormLista=[];
    productos.forEach(function(p){ if(!p.activo||p.oculto) return; var st=parseInt(p.stock_actual)||0; if(st<=0) return;
      if(vendidos60[p.id]) return; // vendió en los últimos 60 días: rota
      var ingreso=Math.max(p.ultimo_ingreso_at?new Date(p.ultimo_ingreso_at).getTime():0, p.reingreso_at?new Date(p.reingreso_at).getTime():0, p.created_at?new Date(p.created_at).getTime():0);
      var diasIng = ingreso>0 ? (Date.now()-ingreso)/86400000 : 999;
      if(diasIng<=60) return; // recién ingresó: período de gracia, no es problema
      var cu=cf.costoFrasco(p); var pl=st*cu;
      dormN++; dormPlata+=pl; dormLista.push({nombre:_prodMl(p), marca:p.empresa||"—", stock:st, plata:pl});
    });
    dormLista.sort(function(a,b){return b.plata-a.plata;});

    // Gastos por categoría
    var gastoPorCat={}; gAct.forEach(function(g){ var c=_repGastoCat(g); gastoPorCat[c]=(gastoPorCat[c]||0)+(parseFloat(g.monto)||0); });
    if(_apP.retiros>0) gastoPorCat["CAPITAL SOCIOS (SUELDOS)"]=_apP.retiros;
    var gastoCatArr=Object.keys(gastoPorCat).map(function(k){return {cat:k,monto:gastoPorCat[k]};}).sort(function(a,b){return b.monto-a.monto;});

    // Clientes enfriados con teléfono
    var mapCli={}, mapTel={}; clientes.forEach(function(c){ mapCli[c.id]=((c.nombre||"")+" "+(c.apellido||"")).trim()||("Cliente "+c.id); mapTel[c.id]=c.telefono_principal||""; });
    var aggC={}; pedidos.forEach(function(p){ if(!p.cliente_id)return; if(!aggC[p.cliente_id])aggC[p.cliente_id]={compras:0,ultima:null,gastado:0}; var a=aggC[p.cliente_id]; a.compras++; a.gastado+=parseFloat(p.total)||0; if(!a.ultima||p.created_at>a.ultima)a.ultima=p.created_at; });
    var enfriados=[]; Object.keys(aggC).forEach(function(cid){ var a=aggC[cid]; var dias=_repDiasDesde(a.ultima); if(a.compras>=2 && dias>=30){ enfriados.push({id:cid, nombre:mapCli[cid]||("Cliente "+cid), tel:mapTel[cid]||"", compras:a.compras, dias:dias, gastado:a.gastado}); } });
    enfriados.sort(function(a,b){return b.gastado-a.gastado;});
    var enfriadosPlata=enfriados.reduce(function(s,c){return s+c.gastado;},0);

    var h="";
    h+=_repHeaderSeccion("🔮 Proyección & Alertas", "proyeccion");

    h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.6rem;margin-bottom:1rem'>";
    h+=_repPanoKpi(enCurso?"📈 Proyección de ingresos":"📈 Ingresos del período", fmt(proyIng), "var(--acc)", enCurso?("van "+fmt(ingReal)+" ("+(frac*100).toFixed(0)+"% del período)"):null);
    h+=_repPanoKpi(enCurso?"💎 Proyección de ganancia":"💎 Ganancia del período", fmt(proyGan), "var(--green)", margenAct.toFixed(1)+"% margen");
    h+=_repPanoKpi("↔️ vs período anterior", (deltaProy>=0?"+":"")+deltaProy.toFixed(1)+"%", deltaProy>=0?"var(--green)":"var(--red)", "anterior completo ("+_repFmtRangoCorto(rAnt)+"): "+fmt(ingAnt));
    h+="</div>";

    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.2rem'>"+(enCurso?"Hacia dónde va el período":"Evolución acumulada")+"</div>";
    h+="<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.8rem'>"+(enCurso?"La línea llena es lo real hasta hoy; la punteada, la proyección si seguís a este ritmo.":"Acumulado del período (ya cerrado).")+"</div>";
    if(!vAct.length) h+="<div style='text-align:center;color:var(--tx3);padding:2rem;font-size:.8rem;font-style:italic'>No hay ventas en este período</div>";
    else h+=_repChartProyeccion(buckets.map(function(b){return b.label;}), real, proy, ingAnt);
    h+="</div>";

    h+="<div style='font-size:.9rem;font-weight:700;color:var(--tx);margin-bottom:.7rem'>🚨 Alertas y acciones</div>";

    // ── ALERTA: Ritmo (detallada) ──
    if(enCurso){
      var diasRest=Math.max(0, Math.ceil(diasTot-diasTrans));
      var ritmoActual=diasTrans>0?ingReal/diasTrans:0;
      var faltaMeta=Math.max(0, ingAnt-ingReal);
      var ritmoNec=diasRest>0?faltaMeta/diasRest:0;
      var progMeta=ingAnt>0?Math.min(100, ingReal/ingAnt*100):0;
      var col=deltaProy>=5?"green":deltaProy<=-5?"red":"blue";
      var ico=deltaProy>=5?"🚀":deltaProy<=-5?"📉":"➡️";
      var tit=deltaProy>=5?"Vas mejor que el período anterior":deltaProy<=-5?"El ritmo viene por debajo":"Ritmo parejo";
      var resu="A este ritmo proyectás cerrar en <b>"+fmt(proyIng)+"</b> ("+(deltaProy>=0?"+":"")+deltaProy.toFixed(0)+"% vs "+fmt(ingAnt)+" del anterior).";
      var cuerpo="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.5rem;margin-bottom:.8rem'>";
      cuerpo+=_repMiniStat("Llevás","<span style='font-size:.8rem'>"+fmt(ingReal)+"</span>","var(--acc)");
      cuerpo+=_repMiniStat("Proyección","<span style='font-size:.8rem'>"+fmt(proyIng)+"</span>","var(--green)");
      cuerpo+=_repMiniStat("Meta (anterior)","<span style='font-size:.8rem'>"+fmt(ingAnt)+"</span>","#5a9fd4");
      cuerpo+=_repMiniStat("Días","<span style='font-size:.8rem'>"+Math.floor(diasTrans)+" de "+diasTot+"</span> <span style='color:var(--tx3);font-size:.64rem'>(faltan "+diasRest+")</span>");
      cuerpo+=_repMiniStat("Ritmo actual","<span style='font-size:.8rem'>"+fmt(ritmoActual)+"</span>/día");
      cuerpo+= faltaMeta>0 ? _repMiniStat("Para igualar la meta","<span style='font-size:.8rem'>"+fmt(ritmoNec)+"</span>/día","#e0b43c") : _repMiniStat("Meta","✅ ya superada","var(--green)");
      cuerpo+="</div>";
      cuerpo+="<div style='font-size:.64rem;color:var(--tx3);margin-bottom:.25rem'>Progreso hacia el total del período anterior: "+progMeta.toFixed(0)+"%</div>";
      cuerpo+="<div style='height:9px;background:var(--sur2);border-radius:5px;overflow:hidden'><div style='height:100%;width:"+progMeta.toFixed(1)+"%;background:linear-gradient(90deg,#5a9fd4,#4caf82);border-radius:5px'></div></div>";
      h+=_repAlertaBig(col, ico, tit, resu, cuerpo);
    }

    // ── ALERTA: Gastos (detallada) ──
    if(gastoAct>0){
      var _frG=(typeof frac==="number" && frac>0 && frac<1) ? frac : 1, gastoAntRef=gastoAnt*_frG;
      var dG=gastoAntRef>0?(gastoAct-gastoAntRef)/gastoAntRef*100:0;
      var colG=dG>=20?"yel":"blue";
      var resuG = gastoAnt>0 ? ("Gastaste <b>"+fmt(gastoAct)+"</b> ("+(dG>=0?"+":"")+dG.toFixed(0)+"% vs "+fmt(gastoAntRef)+(_frG<1?" que iba el anterior a esta altura (prorrateado de "+fmt(gastoAnt)+")":" del anterior")+").") : ("Llevás <b>"+fmt(gastoAct)+"</b> en gastos (operativos + capital de socios).");
      var cuerpoG="";
      if(gastoCatArr.length){
        var maxG=gastoCatArr[0].monto||1;
        cuerpoG="<div style='font-size:.64rem;color:var(--tx3);margin-bottom:.5rem'>En qué se fue la plata:</div>";
        gastoCatArr.slice(0,6).forEach(function(g){
          var pct=Math.max(3,g.monto/maxG*100), pp=gastoAct>0?g.monto/gastoAct*100:0;
          cuerpoG+="<div style='margin-bottom:.5rem'><div style='display:flex;justify-content:space-between;font-size:.72rem;margin-bottom:.15rem'><span style='color:var(--tx)'>"+_admEsc(g.cat)+"</span><span style='color:var(--tx2)'>"+fmt(g.monto)+" <span style='color:var(--tx3);font-size:.62rem'>("+pp.toFixed(0)+"%)</span></span></div><div style='height:7px;background:var(--sur2);border-radius:4px;overflow:hidden'><div style='height:100%;width:"+pct.toFixed(1)+"%;background:#e0b43c;border-radius:4px'></div></div></div>";
        });
      }
      h+=_repAlertaBig(colG, "💸", dG>=20?"Los gastos subieron":"Gastos del período", resuG, cuerpoG);
    }

    // ── ALERTA: Stock parado (detallada con tabla) ──
    if(dormN>0){
      var resuS="<b>"+dormN+" producto"+(dormN===1?"":"s")+"</b> con stock y sin ventas hace +60 días. Tenés <b>"+fmt(dormPlata)+"</b> inmovilizados ahí.";
      var cuerpoS="<div style='font-size:.64rem;color:var(--tx3);margin-bottom:.5rem'>Los que más plata te tienen frenada (candidatos #1 a promo):</div>";
      cuerpoS+="<div style='overflow-x:auto'><table style='width:100%;font-size:.72rem;border-collapse:collapse'><thead><tr style='color:var(--tx3);font-size:.6rem;text-transform:uppercase;text-align:left;border-bottom:1px solid var(--bd)'><th style='padding:.35rem'>Producto</th><th>Marca</th><th style='text-align:right'>Stock</th><th style='text-align:right'>Plata parada</th></tr></thead><tbody>";
      dormLista.slice(0,12).forEach(function(it){
        cuerpoS+="<tr style='border-bottom:1px solid var(--bd)'><td style='padding:.35rem;color:var(--tx);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(it.nombre)+"</td><td style='color:var(--tx2)'>"+_admEsc(it.marca)+"</td><td style='text-align:right;color:var(--tx)'>"+it.stock+"</td><td style='text-align:right;color:#e0655a;font-weight:700'>"+fmt(it.plata)+"</td></tr>";
      });
      cuerpoS+="</tbody></table></div>";
      if(dormLista.length>12) cuerpoS+="<div style='font-size:.64rem;color:var(--tx3);margin-top:.5rem'>+"+(dormLista.length-12)+" más.</div>";
      cuerpoS+="<button class='btn btn-g' style='font-size:.7rem;margin-top:.7rem' onclick=\"_repCambiarTab('bajorend')\">Ver todos en Bajo rendimiento →</button>";
      h+=_repAlertaBig("yel", "📦", "Tenés stock parado", resuS, cuerpoS);
    }

    // ── ALERTA: Clientes enfriados (detallada con WhatsApp) ──
    if(enfriados.length){
      var resuC="<b>"+enfriados.length+" cliente"+(enfriados.length===1?"":"s")+"</b> que compraban seguido y hace +30 días no aparecen. Juntos gastaron <b>"+fmt(enfriadosPlata)+"</b> con vos. Reactivalos.";
      var cuerpoC="<div style='overflow-x:auto'><table style='width:100%;font-size:.72rem;border-collapse:collapse'><thead><tr style='color:var(--tx3);font-size:.6rem;text-transform:uppercase;text-align:left;border-bottom:1px solid var(--bd)'><th style='padding:.35rem'>Cliente</th><th style='text-align:center'>Sin comprar</th><th style='text-align:center'>Compras</th><th style='text-align:right'>Gastó</th><th style='text-align:center'>Contactar</th></tr></thead><tbody>";
      enfriados.forEach(function(c){
        var wa=_repWaLink(c.tel, c.nombre);
        cuerpoC+="<tr style='border-bottom:1px solid var(--bd)'><td style='padding:.4rem .35rem;color:var(--tx);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(c.nombre)+"</td><td style='text-align:center;color:"+(c.dias>=45?"#e0655a":"var(--tx2)")+"'>"+c.dias+" días</td><td style='text-align:center;color:var(--tx2)'>"+c.compras+"</td><td style='text-align:right;color:var(--acc);font-weight:600'>"+fmt(c.gastado)+"</td><td style='text-align:center'>"+(wa?"<a href='"+wa+"' target='_blank' style='display:inline-flex;align-items:center;gap:.25rem;background:#25a35a;color:#fff;text-decoration:none;padding:.22rem .5rem;border-radius:6px;font-size:.66rem;font-weight:600'>💬 WhatsApp</a>":"<span style='color:var(--tx3);font-size:.62rem'>sin tel.</span>")+"</td></tr>";
      });
      cuerpoC+="</tbody></table></div>";
      h+=_repAlertaBig("blue", "🧊", "Clientes que se enfriaron", resuC, cuerpoC);
    }

    if(!enCurso && !enfriados.length && dormN===0 && gastoAct===0) h+=_repAlertaBig("green","✅","Sin alertas","No hay problemas destacados en este período.","");

    var el=document.getElementById("_repContenido"); if(el) el.innerHTML=h;
  }).catch(function(e){
    console.error("[belle] _repCargarProyeccion error:", e);
    var el=document.getElementById("_repContenido");
    if(el) el.innerHTML="<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar proyecciones</div>";
  });
}

// ════════════════════════════════════════════════════════════════════
// SECCIÓN: BAJO RENDIMIENTO (Fase 3) — dónde NO dejar recursos
// Stock dormido (hace cuánto no se vende), nunca vendidos, plata
// inmovilizada, productos de bajo margen (dejan poca plata / pérdida).
// ════════════════════════════════════════════════════════════════════
function _repDiasDesde(fechaStr){
  if(!fechaStr) return Infinity;
  var d = new Date(fechaStr);
  return Math.floor((Date.now() - d.getTime())/86400000);
}
function _repFmtDiasQuieto(dias){
  if(dias>=999999) return "sin datos";
  if(dias<=0) return "hoy";
  if(dias===1) return "ayer";
  if(dias<60) return "hace "+dias+" días";
  var m=Math.floor(dias/30);
  return "hace ~"+m+" mes"+(m===1?"":"es");
}
function _repCritBadge(dias, nunca){
  var b;
  if(dias>=90) b="<span style='background:rgba(224,101,90,.16);color:#e0655a;padding:.1rem .45rem;border-radius:5px;font-size:.62rem;font-weight:700'>🔴 +3 meses</span>";
  else if(dias>=60) b="<span style='background:rgba(224,101,90,.12);color:#e0655a;padding:.1rem .45rem;border-radius:5px;font-size:.62rem;font-weight:700'>🔴 +60d</span>";
  else if(dias>=30) b="<span style='background:rgba(230,180,60,.14);color:#e0b43c;padding:.1rem .45rem;border-radius:5px;font-size:.62rem;font-weight:700'>🟠 +30d</span>";
  else b="<span style='color:var(--green);font-size:.62rem'>reciente</span>";
  if(nunca) b+=" <span style='background:var(--sur2);color:var(--tx3);padding:.1rem .4rem;border-radius:5px;font-size:.6rem'>nunca vendió</span>";
  return b;
}

// ══════════════════════════════════════════════════════════════════════
// REPORTES ▸ SUGERIDO DE COMPRA
// "¿Cuántos días de stock me quedan de cada perfume y cuánto pido?"
// No usa el período de arriba: la velocidad de venta se mide siempre sobre
// los últimos 30/60/90 días, que es lo que sirve para decidir una compra.
// ══════════════════════════════════════════════════════════════════════
window._repCompra = null;

function _repCompraCfg(){
  var c={objetivo:45, lead:30, incluirDecan:true};
  try{
    var g=JSON.parse(localStorage.getItem('_repCompraCfg')||'{}');
    if(g.objetivo>0)c.objetivo=parseInt(g.objetivo);
    if(g.lead>=0)c.lead=parseInt(g.lead);
    if(g.incluirDecan===false)c.incluirDecan=false;
  }catch(e){}
  return c;
}
function _repCompraGuardarCfg(c){ try{ localStorage.setItem('_repCompraCfg',JSON.stringify(c)); }catch(e){} }

function _repCargarCompra(){
  var cfg=_repCompraCfg();
  var hoy=Date.now();
  var desde90=new Date(hoy-90*864e5).toISOString();
  Promise.all([
    apiGetAll("productos","select=id,nombre,empresa,tipo,ml,activo,oculto,stock_actual,reserva,en_viaje,deposito_m,compra_minima,min_cantidad,costo_ind,costo_log,costo_ars,ultimo_ingreso_at,reingreso_at,created_at").catch(function(){return [];}),
    _repVentasConCombos(apiGetAll("ventas","select=producto_id,cantidad,segmento,created_at,combo_id&estado=in.(confirmada,archivada_periodo)&created_at=gte."+desde90+"&limit=40000")).catch(function(){return [];})
  ]).then(function(data){
    var productos=data[0]||[], ventas=data[1]||[];
    var cotiz=(typeof cotizActual!=="undefined" && cotizActual)?cotizActual:1550;
    var DEC_ML=5;
    var byId={}; productos.forEach(function(p){ byId[p.id]=p; });

    // ── unidades de FRASCO consumidas en cada ventana ──
    var u={};   // {pid:{d30,d60,d90}}
    var t30=hoy-30*864e5, t60=hoy-60*864e5;
    ventas.forEach(function(v){
      var pid=v.producto_id; if(!pid)return;
      var p=byId[pid]; if(!p)return;
      var q=parseFloat(v.cantidad)||0; if(q<=0)return;
      var seg=String(v.segmento||'').toLowerCase();
      if(seg==='decan'){
        if(!cfg.incluirDecan)return;
        q=q*(DEC_ML/((parseFloat(p.ml)||100)));   // un decant consume 5 ml del frasco
      }
      var t=new Date(v.created_at).getTime();
      if(!u[pid])u[pid]={d30:0,d60:0,d90:0};
      u[pid].d90+=q;
      if(t>=t60)u[pid].d60+=q;
      if(t>=t30)u[pid].d30+=q;
    });

    var rows=[], marcas={};
    productos.forEach(function(p){
      if(!p.activo || p.oculto)return;
      if(p.tipo==='combo')return;
      var a=u[p.id]||{d30:0,d60:0,d90:0};
      // Velocidad diaria: pesa más lo reciente, pero mira 90 días para no
      // reaccionar de más a una semana floja.
      var vel = a.d90>0 ? (0.5*(a.d30/30) + 0.3*(a.d60/60) + 0.2*(a.d90/90)) : 0;
      var disp=parseFloat(p.stock_actual)||0;
      var res=parseFloat(p.reserva)||0;
      var viaje=parseFloat(p.en_viaje)||0;
      var cubre=disp+viaje;
      var dias = vel>0 ? (cubre/vel) : (cubre>0?99999:0);
      var necesita = vel>0 ? Math.ceil(vel*(cfg.objetivo+cfg.lead) - cubre) : 0;
      if(necesita<0)necesita=0;
      // Respeta el mínimo de compra y el múltiplo del proveedor
      var minC=parseInt(p.compra_minima)||0, mult=parseInt(p.min_cantidad)||0;
      var pedir=necesita;
      if(pedir>0){
        if(minC>0 && pedir<minC)pedir=minC;
        if(mult>1)pedir=Math.ceil(pedir/mult)*mult;
      }
      var costoU=(parseFloat(p.costo_ind)||0)+(parseFloat(p.costo_log)||0);
      if(!(costoU>0) && (parseFloat(p.costo_ars)||0)>0 && ((typeof cotizActual!=="undefined" && cotizActual)?cotizActual:0)>0) costoU=(parseFloat(p.costo_ars)||0)/((typeof cotizActual!=="undefined" && cotizActual)?cotizActual:0);   // 2026-12-19: lo comprado en pesos (regalería) valía u$d 0
      var estado;
      if(vel<=0) estado = cubre>0 ? 'sinventas' : 'nada';
      else if(disp<=0) estado='quiebre';
      else if(dias<cfg.lead) estado='critico';
      else if(dias<cfg.objetivo) estado='bajo';
      else if(dias>180) estado='sobre';
      else estado='ok';
      if(estado==='nada')return;
      rows.push({
        id:p.id, nombre:p.nombre||'', marca:p.empresa||'Sin marca', ml:p.ml||null,
        disp:disp, res:res, viaje:viaje, vel:vel, mes:vel*30,
        d30:a.d30, d60:a.d60, d90:a.d90,
        dias:dias, pedir:pedir, estado:estado,
        costoU:costoU, costoTot:costoU*pedir, costoArs:costoU*pedir*cotiz,
        dormido:(estado==='sobre'||estado==='sinventas')?costoU*disp:0,
        minC:minC, mult:mult,
        ultIng:p.ultimo_ingreso_at||p.reingreso_at||p.created_at||null
      });
      marcas[p.empresa||'Sin marca']=1;
    });

    window._repCompra={ rows:rows, marcas:Object.keys(marcas).sort(), cfg:cfg, cotiz:cotiz,
                        q:'', marca:'', estado:'', orden:'urgencia', dir:1 };
    _repCompraRender();
  }).catch(function(e){
    console.error("[belle] _repCargarCompra error:", e);
    var el=document.getElementById("_repContenido");
    if(el)el.innerHTML="<div style='color:var(--red);padding:2rem;text-align:center'>Error al calcular el sugerido de compra</div>";
  });
}

var _REP_COMPRA_EST={
  quiebre:  {n:'Sin stock',   ico:'🔴', col:'#d94848', desc:'Se vende y no queda nada'},
  critico:  {n:'Crítico',     ico:'🟠', col:'#e08a3c', desc:'No llega hasta la próxima compra'},
  bajo:     {n:'Bajo',        ico:'🟡', col:'#d4b13c', desc:'Por debajo de la cobertura objetivo'},
  ok:       {n:'OK',          ico:'🟢', col:'#3fae74', desc:'Cobertura sana'},
  sobre:    {n:'Sobrestock',  ico:'🔵', col:'#5a9fd4', desc:'Más de 180 días de stock'},
  sinventas:{n:'Sin ventas',  ico:'⚫', col:'#8a8a8a', desc:'Con stock y sin ventas en 90 días'}
};

function _repCompraFiltradas(){
  var st=window._repCompra; if(!st)return [];
  var q=(st.q||'').trim().toLowerCase();
  var out=st.rows.filter(function(r){
    if(st.marca && r.marca!==st.marca)return false;
    if(st.estado && r.estado!==st.estado)return false;
    if(q && (r.nombre+' '+r.marca).toLowerCase().indexOf(q)<0)return false;
    return true;
  });
  var ord=st.orden, dir=st.dir;
  var peso={quiebre:0,critico:1,bajo:2,ok:3,sobre:4,sinventas:5};
  out.sort(function(a,b){
    var va,vb;
    if(ord==='urgencia'){ va=peso[a.estado]*1e6+a.dias; vb=peso[b.estado]*1e6+b.dias; }
    else if(ord==='nombre'){ return dir*a.nombre.localeCompare(b.nombre); }
    else if(ord==='marca'){ var c=a.marca.localeCompare(b.marca); return c!==0?dir*c:a.nombre.localeCompare(b.nombre); }
    else { va=a[ord]||0; vb=b[ord]||0; }
    return dir*(va-vb);
  });
  return out;
}
function _repCompraSet(k,v){ var st=window._repCompra; if(!st)return; st[k]=v; _repCompraRender(); }
function _repCompraOrden(o){
  var st=window._repCompra; if(!st)return;
  if(st.orden===o)st.dir=-st.dir; else { st.orden=o; st.dir=(o==='nombre'||o==='marca'||o==='urgencia'||o==='dias')?1:-1; }
  _repCompraRender();
}
function _repCompraCfgSet(k,v){
  var st=window._repCompra; if(!st)return;
  var n=parseInt(v); if(isNaN(n)||n<0)return;
  st.cfg[k]=n; _repCompraGuardarCfg(st.cfg);
  _repCargarCompra();
}
function _repCompraDecan(on){
  var st=window._repCompra; if(!st)return;
  st.cfg.incluirDecan=!!on; _repCompraGuardarCfg(st.cfg); _repCargarCompra();
}

function _repCompraRender(){
  var st=window._repCompra; if(!st)return;
  var el=document.getElementById("_repContenido"); if(!el)return;
  var cfg=st.cfg;
  var todas=st.rows, lista=_repCompraFiltradas();

  // ── totales sobre TODO (no sobre el filtro) ──
  var cnt={quiebre:0,critico:0,bajo:0,ok:0,sobre:0,sinventas:0};
  var unidPedir=0, usdPedir=0, usdDormido=0, unidDormidas=0;
  todas.forEach(function(r){
    cnt[r.estado]=(cnt[r.estado]||0)+1;
    unidPedir+=r.pedir; usdPedir+=r.costoTot;
    usdDormido+=r.dormido; if(r.dormido>0)unidDormidas+=r.disp;
  });
  var urgentes=cnt.quiebre+cnt.critico;

  var h="";
  h+="<div style='display:flex;justify-content:space-between;align-items:flex-start;gap:.8rem;flex-wrap:wrap;margin-bottom:1rem'>";
  h+="<div><div style='font-size:1.1rem;font-weight:700;color:var(--tx)'>🛒 Sugerido de compra</div>";
  h+="<div style='font-size:.7rem;color:var(--tx3);margin-top:.15rem'>Velocidad de venta de los últimos 30/60/90 días · no depende del período de arriba</div></div>";
  h+="<button class='btn btn-a' onclick='_repCompraExport()' style='font-size:.75rem'>⬇ Exportar Excel</button>";
  h+="</div>";

  // ── parámetros ──
  h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.85rem 1rem;margin-bottom:1rem'>";
  h+="<div style='font-size:.78rem;font-weight:700;margin-bottom:.5rem'>⚙️ Con qué criterio calculamos</div>";
  h+="<div style='display:flex;gap:1.2rem;flex-wrap:wrap;align-items:flex-end'>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>Cobertura que querés tener</label>";
  h+="<div style='display:flex;align-items:center;gap:.4rem'><input type='number' min='7' max='365' value='"+cfg.objetivo+"' onchange='_repCompraCfgSet(\"objetivo\",this.value)' style='width:80px;padding:.4rem .55rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-family:inherit;font-size:.82rem'><span style='font-size:.72rem;color:var(--tx3)'>días</span></div></div>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>Lo que tarda en llegar el pedido</label>";
  h+="<div style='display:flex;align-items:center;gap:.4rem'><input type='number' min='0' max='365' value='"+cfg.lead+"' onchange='_repCompraCfgSet(\"lead\",this.value)' style='width:80px;padding:.4rem .55rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-family:inherit;font-size:.82rem'><span style='font-size:.72rem;color:var(--tx3)'>días</span></div></div>";
  h+="<label style='display:flex;align-items:center;gap:.45rem;cursor:pointer;font-size:.76rem;color:var(--tx2)'><input type='checkbox' "+(cfg.incluirDecan?'checked':'')+" onchange='_repCompraDecan(this.checked)' style='width:17px;height:17px;accent-color:var(--acc)'>Contar los decants (5 ml del frasco)</label>";
  h+="</div>";
  h+="<div style='font-size:.68rem;color:var(--tx3);margin-top:.6rem;line-height:1.45'>Pedimos lo necesario para cubrir <b>"+(cfg.objetivo+cfg.lead)+" días</b> de venta (los "+cfg.lead+" que tarda en llegar más los "+cfg.objetivo+" que querés tener en góndola), descontando lo que ya tenés y lo que viene en viaje. Después se redondea al mínimo de compra y al múltiplo de cada producto.</div>";
  h+="</div>";

  // ── KPIs ──
  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.7rem;margin-bottom:1rem'>";
  h+=_repKPI("🚨 Para comprar ya", String(urgentes), {color:urgentes?"var(--red)":"var(--green)", sub:cnt.quiebre+" sin stock · "+cnt.critico+" no llegan"});
  h+=_repKPI("📦 Unidades sugeridas", _repMiles(unidPedir), {sub:todas.filter(function(r){return r.pedir>0;}).length+" productos a pedir"});
  h+=_repKPI("💵 Inversión estimada", "u$d "+_repMiles(usdPedir), {color:"var(--acc)", sub:fmt(usdPedir*st.cotiz)+" al cambio de hoy"});
  h+=_repKPI("🧊 Plata dormida", "u$d "+_repMiles(usdDormido), {color:usdDormido>0?"var(--yel)":"var(--tx)", sub:_repMiles(unidDormidas)+" u. en sobrestock o sin ventas"});
  h+="</div>";

  // ── barra de distribución ──
  var totalEst=0; Object.keys(cnt).forEach(function(k){ totalEst+=cnt[k]; });
  if(totalEst>0){
    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>📊 Cómo está parado tu catálogo</div>";
    h+="<div style='display:flex;height:26px;border-radius:7px;overflow:hidden;margin-bottom:.7rem'>";
    ['quiebre','critico','bajo','ok','sobre','sinventas'].forEach(function(k){
      if(!cnt[k])return;
      var pct=cnt[k]/totalEst*100;
      h+="<div title='"+_REP_COMPRA_EST[k].n+": "+cnt[k]+"' style='width:"+pct.toFixed(2)+"%;background:"+_REP_COMPRA_EST[k].col+"'></div>";
    });
    h+="</div>";
    h+="<div style='display:flex;gap:.4rem;flex-wrap:wrap'>";
    ['quiebre','critico','bajo','ok','sobre','sinventas'].forEach(function(k){
      var e=_REP_COMPRA_EST[k], act=(st.estado===k);
      h+="<button onclick='_repCompraSet(\"estado\",\""+(act?'':k)+"\")' title='"+e.desc+"' style='display:flex;align-items:center;gap:.35rem;border:1px solid "+(act?e.col:'var(--bd)')+";background:"+(act?e.col+'22':'var(--sur2)')+";color:var(--tx);border-radius:999px;padding:.3rem .7rem;font-size:.7rem;cursor:pointer;font-family:inherit'>";
      h+="<span style='width:9px;height:9px;border-radius:50%;background:"+e.col+";display:inline-block'></span>"+e.n+" <b>"+(cnt[k]||0)+"</b></button>";
    });
    h+="</div></div>";
  }

  // ── filtros ──
  h+="<div style='display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin-bottom:.7rem'>";
  h+="<input type='text' id='_repCompraQ' value='"+_admEsc(st.q||'')+"' placeholder='Buscar perfume o marca…' oninput='_repCompraSet(\"q\",this.value)' style='flex:1;min-width:200px;padding:.45rem .7rem;border:1px solid var(--bd);border-radius:7px;font-size:.82rem;background:var(--sur2);color:var(--tx)'>";
  h+="<select onchange='_repCompraSet(\"marca\",this.value)' style='padding:.45rem .65rem;border:1px solid var(--bd);border-radius:7px;font-size:.78rem;background:var(--sur2);color:var(--tx)'><option value=''>Todas las marcas</option>";
  st.marcas.forEach(function(m){ h+="<option value='"+_admEsc(m)+"'"+(st.marca===m?' selected':'')+">"+_admEsc(m)+"</option>"; });
  h+="</select>";
  h+="<div style='font-size:.72rem;color:var(--tx3)'>"+lista.length+" de "+todas.length+"</div>";
  h+="</div>";

  // ── tabla ──
  function th(txt,k,ancho){
    var act=(st.orden===k);
    return "<th onclick='_repCompraOrden(\""+k+"\")' style='padding:.5rem .45rem;text-align:"+(k==='nombre'||k==='marca'?'left':'right')+";font-size:.64rem;text-transform:uppercase;letter-spacing:.04em;color:"+(act?'var(--acc)':'var(--tx3)')+";cursor:pointer;white-space:nowrap;"+(ancho?('width:'+ancho+';'):'')+"'>"+txt+(act?(st.dir>0?' ▲':' ▼'):'')+"</th>";
  }
  h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;overflow:hidden'>";
  h+="<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;min-width:900px'>";
  h+="<thead><tr style='background:var(--sur2);border-bottom:1px solid var(--bd)'>";
  h+=th('Estado','urgencia','90px')+th('Perfume','nombre')+th('Marca','marca','130px');
  h+=th('Disp.','disp','60px')+th('Reserv.','res','60px')+th('En viaje','viaje','70px');
  h+=th('Venta/mes','mes','80px')+th('Días','dias','70px')+th('Pedir','pedir','70px')+th('u$d','costoTot','80px');
  h+="</tr></thead><tbody>";
  if(!lista.length){
    h+="<tr><td colspan='10' style='padding:2rem;text-align:center;color:var(--tx3);font-style:italic;font-size:.8rem'>No hay productos con ese filtro</td></tr>";
  }
  lista.slice(0,400).forEach(function(r){
    var e=_REP_COMPRA_EST[r.estado]||_REP_COMPRA_EST.ok;
    var diasTxt = r.dias>=99999?'—':(r.dias>999?'+999':Math.round(r.dias));
    h+="<tr style='border-bottom:1px solid var(--bd);font-size:.76rem'>";
    h+="<td style='padding:.45rem;white-space:nowrap'><span style='display:inline-flex;align-items:center;gap:.3rem;background:"+e.col+"1f;color:"+e.col+";border-radius:999px;padding:.15rem .5rem;font-size:.64rem;font-weight:700'>"+e.ico+" "+e.n+"</span></td>";
    h+="<td style='padding:.45rem;max-width:280px'><div style='overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(_nomMl(r.nombre,r.id))+"</div>"+
       (r.minC||r.mult>1?("<div style='font-size:.6rem;color:var(--tx3)'>"+(r.minC?('mín '+r.minC):'')+(r.minC&&r.mult>1?' · ':'')+(r.mult>1?('de a '+r.mult):'')+"</div>"):"")+"</td>";
    h+="<td style='padding:.45rem;color:var(--tx3);font-size:.7rem'>"+_admEsc(r.marca)+"</td>";
    h+="<td style='padding:.45rem;text-align:right;font-weight:700;color:"+(r.disp<=0?'var(--red)':'var(--tx)')+"'>"+Math.round(r.disp)+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:var(--tx3)'>"+(r.res>0?Math.round(r.res):'—')+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:"+(r.viaje>0?'var(--acc)':'var(--tx3)')+"'>"+(r.viaje>0?Math.round(r.viaje):'—')+"</td>";
    h+="<td style='padding:.45rem;text-align:right'>"+(r.mes>0?r.mes.toFixed(r.mes<10?1:0):'—')+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:"+e.col+";font-weight:700'>"+diasTxt+"</td>";
    h+="<td style='padding:.45rem;text-align:right;font-weight:800;color:"+(r.pedir>0?'var(--acc)':'var(--tx3)')+"'>"+(r.pedir>0?r.pedir:'—')+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:var(--tx3)'>"+(r.costoTot>0?_repMiles(r.costoTot):'—')+"</td>";
    h+="</tr>";
  });
  h+="</tbody></table></div>";
  if(lista.length>400) h+="<div style='padding:.6rem;text-align:center;color:var(--tx3);font-size:.72rem'>Mostrando los primeros 400. Filtrá o exportá a Excel para verlos todos.</div>";
  h+="</div>";

  h+="<div style='font-size:.68rem;color:var(--tx3);margin-top:.7rem;line-height:1.5'>";
  h+="<b>Disp.</b> es lo que podés vender hoy (ya sin lo reservado). <b>Días</b> es cuánto te dura ese stock más lo que viene en viaje, al ritmo actual de venta. ";
  h+="Los combos no se cuentan acá porque descuentan de sus componentes.";
  h+="</div>";

  el.innerHTML=h;
  var inp=document.getElementById('_repCompraQ');
  if(inp && st.q){ try{ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); }catch(e){} }
}

function _repCompraExport(){
  var st=window._repCompra; if(!st){ toast('Todavía no se calculó','twarn'); return; }
  var lista=_repCompraFiltradas();
  if(!lista.length){ toast('No hay nada para exportar','twarn'); return; }
  var doExport=function(){
    var headers=['Estado','Perfume','Marca','ML','Disponible','Reservado','En viaje','Vendidos 30d','Vendidos 60d','Vendidos 90d','Venta por mes','Días de stock','Sugerido a pedir','Mínimo de compra','Múltiplo','Costo u. (u$d)','Total (u$d)','Total (ARS)'];
    var rows=[headers];
    var n=function(v){ var x=parseFloat(v); return isNaN(x)?'':Math.round(x*100)/100; };
    lista.forEach(function(r){
      var e=_REP_COMPRA_EST[r.estado]||{n:''};
      rows.push([e.n, r.nombre, r.marca, n(r.ml), n(r.disp), n(r.res), n(r.viaje),
                 n(r.d30), n(r.d60), n(r.d90), n(r.mes),
                 (r.dias>=99999?'':Math.round(r.dias)), (r.pedir||''), (r.minC||''), (r.mult>1?r.mult:''),
                 n(r.costoU), n(r.costoTot), n(r.costoArs)]);
    });
    var ws=XLSX.utils.aoa_to_sheet(rows);
    ws['!cols']=[{wch:12},{wch:42},{wch:18},{wch:6},{wch:10},{wch:10},{wch:9},{wch:12},{wch:12},{wch:12},{wch:13},{wch:13},{wch:16},{wch:16},{wch:9},{wch:14},{wch:13},{wch:14}];
    var wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,'Sugerido de compra');
    XLSX.writeFile(wb,'sugerido_compra_'+_hoyAR()+'.xlsx');
    toast('Excel descargado: '+lista.length+' productos 🛒','tok');
  };
  if(typeof XLSX==='undefined'){
    toast('Cargando librería de Excel...','tok');
    var sc=document.createElement('script');
    sc.src='js/vendor/xlsx-0.18.5.full.min.js';
    sc.onload=doExport; sc.onerror=function(){toast('No se pudo cargar la librería Excel','terr');};
    document.head.appendChild(sc);
  } else doExport();
}

// ══════════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════════
// REPORTES ▸ MÁRGENES
// El margen real cruzado por marca, vendedor, segmento y mes, con el costo
// que corresponde a cada venta (el decan paga su frasquito, el combo suma
// sus componentes). Y lo más importante: qué se está vendiendo por debajo
// del costo, que es plata que se pierde sin que nadie la vea.
// ══════════════════════════════════════════════════════════════════════
window._repMg = null;

function _repCargarMargenes(){
  var r=_repCalcRango(window._repPeriodo);
  Promise.all([
    // 2026-12-19: trae id / nro_orden / combo_id y espera las aplicaciones (cargan el costo de cada pedido financiado):
    // sin eso las cuotas de financiación entraban con costo $0 y la ganancia salía inflada.
    apiGetAll("ventas","select=id,nro_orden,combo_id,producto_id,producto_nombre,cantidad,total,costo_unit,segmento,vendedor_id,created_at&estado=in.(confirmada,archivada_periodo)&limit=60000").catch(function(){return [];}),
    apiGetAll("productos","select=id,nombre,empresa,ml,costo_ind,costo_log,costo_ars&limit=8000").catch(function(){return [];}),
    apiGet("combos","select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000").catch(function(){return [];}),
    _repGastos("", {conDevol:true, conRetiros:true}).catch(function(){return [];}),
    _repObtenerAplicaciones().catch(function(){return [];})
  ]).then(function(d){
    var ventas=d[0]||[], productos=d[1]||[], combos=d[2]||[], gastos=d[3]||[];
    var cf=_repCostoFactory(productos, combos), cotiz=cf.cotiz;
    var pById={}; productos.forEach(function(p){ pById[p.id]=p; });
    function costoUnit(v){ return cf.costoUnit(v); }

    // filas normalizadas: toda venta con unidades reales. Las de $0 (regalos, muestras) entran
    // igual porque su costo es real; así la ganancia cierra con Panorama y Rentabilidad.
    var filas=[];
    ventas.forEach(function(v){
      var tot=parseFloat(v.total)||0;
      if(tot<0)return;
      var q=parseInt(v.cantidad)||0; if(q<=0)return;
      var cu=costoUnit(v), costo=cu*q;
      var p=cf.producto(v);
      filas.push({
        pid:(p&&p.id)||v.producto_id||null, nombre:v.producto_nombre||(p?p.nombre:'')||'—',
        marca:(p&&p.empresa)||'Sin marca', fin:String(v.segmento||'').toLowerCase()==='financiacion',
        seg:_normalizarSegmento(v.segmento), vend:v.vendedor_id||null,
        fecha:v.created_at, mes:_repMesKey(v.created_at),
        q:q, fact:tot, costo:costo, gan:tot-costo, cu:cu, pu:tot/q
      });
    });
    var enRango=filas.filter(function(f){
      var t=new Date(f.fecha).getTime();
      return t>=r.desde.getTime() && t<r.hasta.getTime();
    });
    var gs=gastos.map(function(g){
      return {monto:parseFloat(g.monto)||0, cat:_repGastoCat(g), concepto:g.concepto||'', k:_repGastoClase(g),
              vend:g.vendedor_id||null, fecha:g.created_at, mes:_repMesKey(g.created_at)};
    }).filter(function(g){ return g.monto>0; });
    var gsRango=gs.filter(function(g){
      var t=new Date(g.fecha).getTime();
      return t>=r.desde.getTime() && t<r.hasta.getTime();
    });
    // 2026-12-19: capital de socios y devoluciones van APARTE, igual que en Panorama y Rentabilidad (criterio de Ger)
    var _apMg={retiros:0,devol:0,devolCosto:0}; try{ _apMg=_repAparte(r, cf.costoUnit); }catch(e){}
    window._repMg={ filas:filas, enRango:enRango, gastos:gs, gastosRango:gsRango, aparte:_apMg, cotiz:cotiz, orden:'gan', dir:-1, dim:'marca' };
    _repMgRender();
  }).catch(function(e){
    console.error("[belle] _repCargarMargenes error:", e);
    var el=document.getElementById("_repContenido");
    if(el)el.innerHTML="<div style='color:var(--red);padding:2rem;text-align:center'>Error al calcular márgenes</div>";
  });
}
function _repMgOrden(o){ var st=window._repMg; if(!st)return; if(st.orden===o)st.dir=-st.dir; else {st.orden=o;st.dir=-1;} _repMgRender(); }

function _repMgAgrupar(filas, keyFn){
  var m={};
  filas.forEach(function(f){
    var k=keyFn(f)||'—';
    if(!m[k])m[k]={k:k,q:0,fact:0,costo:0,gan:0,n:0};
    var g=m[k]; g.q+=f.q; g.fact+=f.fact; g.costo+=f.costo; g.gan+=f.gan; g.n++;
  });
  return Object.keys(m).map(function(k){
    var g=m[k]; g.margen = g.fact>0 ? (g.gan/g.fact*100) : 0; return g;
  });
}
function _repMgTabla(titulo, sub, grupos, labelFn){
  var st=window._repMg;
  var tot=grupos.reduce(function(a,g){return a+g.fact;},0);
  grupos=grupos.slice().sort(function(a,b){
    var o=st.orden;
    if(o==='k') return st.dir*String(a.k).localeCompare(String(b.k));
    return st.dir*((a[o]||0)-(b[o]||0));
  });
  var maxGan=0; grupos.forEach(function(g){ if(Math.abs(g.gan)>maxGan)maxGan=Math.abs(g.gan); });
  var h="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h+="<div style='font-size:.85rem;font-weight:700'>"+titulo+"</div>";
  if(sub)h+="<div style='font-size:.68rem;color:var(--tx3);margin:.1rem 0 .7rem'>"+sub+"</div>";
  h+="<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;min-width:640px'>";
  h+="<thead><tr style='border-bottom:1px solid var(--bd)'>";
  [['','k','left'],['Unid.','q'],['Facturado','fact'],['Costo','costo'],['Ganancia','gan'],['Margen','margen'],['',null]].forEach(function(c){
    if(!c[1] && c[1]!==null){ }
    var act=(st.orden===c[1]);
    var clic=c[1]?(" onclick='_repMgOrden(\""+c[1]+"\")' style='cursor:pointer;"):" style='";
    h+="<th"+clic+"padding:.42rem .4rem;text-align:"+(c[2]||'right')+";font-size:.62rem;text-transform:uppercase;letter-spacing:.04em;color:"+(act?'var(--acc)':'var(--tx3)')+";white-space:nowrap'>"+c[0]+(act?(st.dir>0?' ▲':' ▼'):'')+"</th>";
  });
  h+="</tr></thead><tbody>";
  grupos.forEach(function(g){
    // Sin costo cargado el margen da 100% y engaña: lo marcamos en vez de festejarlo.
    var sinCosto = (g.costo<=0 && g.fact>0);
    var col = sinCosto?'var(--tx3)':(g.margen<0?'var(--red)':(g.margen<15?'var(--yel)':'var(--green)'));
    var w = maxGan>0 ? Math.abs(g.gan)/maxGan*100 : 0;
    h+="<tr style='border-bottom:1px solid var(--bd);font-size:.77rem'>";
    h+="<td style='padding:.42rem .4rem'>"+_admEsc(labelFn?labelFn(g.k):g.k)+"<div style='font-size:.62rem;color:var(--tx3)'>"+g.n+" ventas</div></td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;color:var(--tx3)'>"+_repMiles(g.q)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right'>"+fmt(g.fact)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;color:var(--tx3)'>"+(sinCosto?"<span title='No tiene costo cargado, así que el margen no es real'>sin costo ⚠</span>":fmt(g.costo))+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;font-weight:700;color:"+col+"'>"+fmt(g.gan)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;font-weight:700;color:"+col+"'>"+(sinCosto?"—":(g.margen.toFixed(1)+"%"))+"</td>";
    h+="<td style='padding:.42rem .4rem;width:110px'><div style='height:7px;background:var(--sur2);border-radius:4px;overflow:hidden'><div style='height:100%;width:"+w.toFixed(1)+"%;background:"+col+"'></div></div></td>";
    h+="</tr>";
  });
  h+="</tbody></table></div></div>";
  return h;
}

// Como el vendedor sí tiene gastos propios, su tabla lleva columna de gastos y neta.
function _repMgTablaVend(grupos, gVend){
  var st=window._repMg;
  grupos.forEach(function(g){ g.gastos=gVend[String(g.k)]||0; g.neta=g.gan-g.gastos; });
  grupos=grupos.slice().sort(function(a,b){ return b.neta-a.neta; });
  var maxN=0; grupos.forEach(function(g){ if(Math.abs(g.neta)>maxN)maxN=Math.abs(g.neta); });
  var h="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h+="<div style='font-size:.85rem;font-weight:700'>👥 Por vendedor</div>";
  h+="<div style='font-size:.68rem;color:var(--tx3);margin:.1rem 0 .7rem'>Lo que generó cada uno, menos sus propios gastos aprobados del período.</div>";
  h+="<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;min-width:700px'>";
  h+="<thead><tr style='border-bottom:1px solid var(--bd)'>";
  ['Vendedor','Unid.','Facturado','Costo','Bruta','Gastos','NETA','Margen neto',''].forEach(function(t,i){
    h+="<th style='padding:.42rem .4rem;text-align:"+(i===0?'left':'right')+";font-size:.62rem;text-transform:uppercase;color:"+(t==='NETA'?'var(--acc)':'var(--tx3)')+";white-space:nowrap'>"+t+"</th>";
  });
  h+="</tr></thead><tbody>";
  grupos.forEach(function(g){
    var mn = g.fact>0 ? (g.neta/g.fact*100) : 0;
    var col = mn<0?'var(--red)':(mn<10?'var(--yel)':'var(--green)');
    var w = maxN>0 ? Math.abs(g.neta)/maxN*100 : 0;
    h+="<tr style='border-bottom:1px solid var(--bd);font-size:.77rem'>";
    h+="<td style='padding:.42rem .4rem'>"+_admEsc(_cbzVendNombre(String(g.k)==='null'?null:g.k))+"<div style='font-size:.62rem;color:var(--tx3)'>"+g.n+" ventas</div></td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;color:var(--tx3)'>"+_repMiles(g.q)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right'>"+fmt(g.fact)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;color:var(--tx3)'>"+fmt(g.costo)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;color:var(--tx2)'>"+fmt(g.gan)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;color:"+(g.gastos>0?'var(--yel)':'var(--tx3)')+"'>"+(g.gastos>0?('-'+fmt(g.gastos)):'—')+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;font-weight:800;color:"+col+"'>"+fmt(g.neta)+"</td>";
    h+="<td style='padding:.42rem .4rem;text-align:right;font-weight:700;color:"+col+"'>"+mn.toFixed(1)+"%</td>";
    h+="<td style='padding:.42rem .4rem;width:100px'><div style='height:7px;background:var(--sur2);border-radius:4px;overflow:hidden'><div style='height:100%;width:"+w.toFixed(1)+"%;background:"+col+"'></div></div></td>";
    h+="</tr>";
  });
  h+="</tbody></table></div></div>";
  return h;
}
function _repMgRender(){
  var st=window._repMg; if(!st)return;
  var el=document.getElementById("_repContenido"); if(!el)return;
  var f=st.enRango;

  var fact=0, costo=0, gan=0, unid=0;
  f.forEach(function(x){ fact+=x.fact; costo+=x.costo; gan+=x.gan; unid+=x.q; });
  var margen = fact>0 ? gan/fact*100 : 0;
  // Gastos operativos por un lado; capital / sueldos del equipo y devoluciones por el suyo (misma cuenta que Panorama)
  var gastos = (st.gastosRango||[]).reduce(function(a,g){return a+(g.k==='op'||!g.k?g.monto:0);},0);
  var _nGasOp = (st.gastosRango||[]).filter(function(g){return g.k==='op'||!g.k;}).length;
  var _ap = st.aparte||{retiros:0,devol:0,devolCosto:0};
  var _devNeta = (_ap.devol||0)-(_ap.devolCosto||0);
  var neta = gan-gastos-(_ap.retiros||0)-_devNeta;
  var margenNeto = fact>0 ? neta/fact*100 : 0;

  // ── lo que se vendió por debajo del costo ──
  var bajoCosto={};
  f.forEach(function(x){
    if(x.gan>=0 || x.cu<=0 || x.fin)return;
    // 2026-12-05 (auditoría): un regalo bonificado (total $0) no es una "venta por debajo del costo" ni un precio viejo
    if(!(x.fact>0) || String(x.seg||"").toLowerCase()==="bonificado")return;
    var k=x.pid||x.nombre;
    if(!bajoCosto[k])bajoCosto[k]={nombre:x.nombre, marca:x.marca, q:0, perdida:0, seg:{}, pu:x.pu, cu:x.cu};
    var b=bajoCosto[k];
    b.q+=x.q; b.perdida+=Math.abs(x.gan); b.seg[x.seg]=1;
    if(x.pu<b.pu){ b.pu=x.pu; b.cu=x.cu; }   // el precio más bajo va con el costo de ESA venta (frasco y decant comparten producto)
  });
  var bcList=Object.keys(bajoCosto).map(function(k){return bajoCosto[k];}).sort(function(a,b){return b.perdida-a.perdida;});
  var perdidaTot=bcList.reduce(function(a,b){return a+b.perdida;},0);

  var h="";
  h+=_repHeaderSeccion("📐 Márgenes", "margenes");
  h+="<div style='font-size:.72rem;color:var(--tx3);margin:-.6rem 0 1rem;line-height:1.5'>Cada venta con el costo que le corresponde: el decan paga su frasquito y el prorrateo de mililitros, el combo suma sus componentes. Las cruces de abajo usan el período elegido arriba; la evolución mensual va siempre sobre todo el historial.</div>";

  var factSinCosto=0; f.forEach(function(x){ if(x.cu<=0 && !x.fin)factSinCosto+=x.fact; });
  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.7rem;margin-bottom:1rem'>";
  h+=_repKPI("💵 Facturado", fmt(fact), {sub:_repMiles(unid)+" unidades · "+f.length+" ventas"});
  h+=_repKPI("📦 Costo de la mercadería", fmt(costo), {color:"var(--tx3)"});
  h+=_repKPI("💎 Ganancia bruta", fmt(gan), {color:gan>=0?"var(--green)":"var(--red)", sub:"margen "+margen.toFixed(1)+"%"});
  h+=_repKPI("🧾 Gastos operativos", fmt(gastos), {color:gastos>0?"var(--yel)":"var(--tx3)", sub:_nGasOp+" gastos en el período"});
  if((_ap.retiros||0)>0) h+=_repKPI("👥 Capital / sueldos del equipo", fmt(_ap.retiros), {color:"var(--yel)", sub:"va aparte de los gastos operativos"});
  if((_ap.devol||0)>0) h+=_repKPI("↩️ Devoluciones", fmt(_ap.devol), {color:"var(--yel)", sub:(_ap.devolCosto>0?"vuelve mercadería por "+fmt(_ap.devolCosto)+" de costo":"plata devuelta a clientes")});
  h+=_repKPI("🏆 GANANCIA NETA", fmt(neta), {color:neta>=0?"var(--green)":"var(--red)", sub:"margen neto "+margenNeto.toFixed(1)+"%"});
  h+="</div>";
  h+="<div style='font-size:.68rem;color:var(--tx3);margin:-.5rem 0 1rem;line-height:1.5'>La <b>neta</b> es la bruta menos los gastos operativos aprobados, el capital / sueldos del equipo y las devoluciones del período (misma cuenta que Panorama y Rentabilidad). No descuenta alquiler ni impuestos: eso no está cargado en el sistema.</div>";

  if(factSinCosto>0){
    h+=_repAlerta("yel","📋","Hay "+fmt(factSinCosto)+" facturados sin costo cargado",
      "Esos productos no tienen costo en la ficha, así que su margen aparece como 100% y no es real. Cargales el costo en Stock y Precios para que este informe cierre.");
    h+="<div style='height:.7rem'></div>";
  }
  if(bcList.length){
    h+=_repAlerta("red","⚠️","Hay "+bcList.length+" producto"+(bcList.length===1?'':'s')+" que se vendió por debajo del costo",
      "En este período se perdieron <b>"+fmt(perdidaTot)+"</b> vendiendo abajo del costo. Suele pasar cuando sube el costo del proveedor o la cotización y el precio de venta queda viejo.");
    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin:.7rem 0 1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>🩸 Vendido por debajo del costo</div>";
    h+="<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;min-width:620px'>";
    h+="<thead><tr style='border-bottom:1px solid var(--bd)'>";
    ['Perfume','Marca','Unid.','Precio más bajo','Costo','Pérdida'].forEach(function(t,i){
      h+="<th style='padding:.42rem .4rem;text-align:"+(i<2?'left':'right')+";font-size:.62rem;text-transform:uppercase;color:var(--tx3)'>"+t+"</th>";
    });
    h+="</tr></thead><tbody>";
    bcList.slice(0,25).forEach(function(b){
      h+="<tr style='border-bottom:1px solid var(--bd);font-size:.77rem'>";
      h+="<td style='padding:.42rem .4rem;max-width:260px'><div style='overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(_nomMl(b.nombre))+"</div><div style='font-size:.62rem;color:var(--tx3)'>"+Object.keys(b.seg).map(function(s){return _labelSegmento(s);}).join(', ')+"</div></td>";
      h+="<td style='padding:.42rem .4rem;color:var(--tx3);font-size:.72rem'>"+_admEsc(b.marca)+"</td>";
      h+="<td style='padding:.42rem .4rem;text-align:right'>"+b.q+"</td>";
      h+="<td style='padding:.42rem .4rem;text-align:right'>"+fmt(b.pu)+"</td>";
      h+="<td style='padding:.42rem .4rem;text-align:right;color:var(--tx3)'>"+fmt(b.cu)+"</td>";
      h+="<td style='padding:.42rem .4rem;text-align:right;font-weight:800;color:var(--red)'>-"+fmt(b.perdida)+"</td>";
      h+="</tr>";
    });
    h+="</tbody></table></div>";
    if(bcList.length>25)h+="<div style='text-align:center;color:var(--tx3);font-size:.7rem;margin-top:.4rem'>Y "+(bcList.length-25)+" más</div>";
    h+="</div>";
  } else {
    h+=_repAlerta("green","✅","Ningún producto se vendió por debajo del costo","En este período todo se vendió por arriba de lo que costó. Bien ahí.");
    h+="<div style='height:1rem'></div>";
  }

  // ── evolución mensual del margen (todo el historial) ──
  var meses=_repMgAgrupar(st.filas, function(x){ return x.mes; }).sort(function(a,b){ return a.k<b.k?-1:1; }).slice(-12);
  var gastoMes={}; (st.gastos||[]).forEach(function(g){ gastoMes[g.mes]=(gastoMes[g.mes]||0)+g.monto; });
  meses.forEach(function(m){ m.gastos=gastoMes[m.k]||0; m.neta=m.gan-m.gastos; m.margenNeto = m.fact>0?(m.neta/m.fact*100):0; });
  if(meses.length>1){
    var labels=meses.map(function(m){ var p=m.k.split('-'); return new Date(p[0],parseInt(p[1])-1,1).toLocaleDateString('es-AR',{month:'short',year:'2-digit'}); });
    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;margin-bottom:.2rem'>📅 Mes a mes</div>";
    h+="<div style='font-size:.68rem;color:var(--tx3);margin-bottom:.7rem'>Facturación y ganancia de cada mes, con el margen resultante.</div>";
    h+=_repChartMulti(labels,
      [{nombre:"Facturado",color:"#c9963a",datos:meses.map(function(m){return m.fact;})},
       {nombre:"Ganancia bruta",color:"#4caf82",datos:meses.map(function(m){return m.gan;})},
       {nombre:"Ganancia neta",color:"#7fd4a8",datos:meses.map(function(m){return m.neta;})}],
      [{nombre:"Margen neto %",color:"#5a9fd4",fmt:"pct",datos:meses.map(function(m){return m.margenNeto;})}]);
    h+="<div style='overflow-x:auto;margin-top:.8rem'><table style='width:100%;border-collapse:collapse;min-width:520px'>";
    h+="<thead><tr style='border-bottom:1px solid var(--bd)'>";
    ['Mes','Unid.','Facturado','Costo','Bruta','Gastos','NETA','Margen neto'].forEach(function(t,i){
      h+="<th style='padding:.4rem;text-align:"+(i===0?'left':'right')+";font-size:.62rem;text-transform:uppercase;color:"+(t==='NETA'?'var(--acc)':'var(--tx3)')+"'>"+t+"</th>";
    });
    h+="</tr></thead><tbody>";
    meses.slice().reverse().forEach(function(m,i){
      var col=m.margenNeto<0?'var(--red)':(m.margenNeto<10?'var(--yel)':'var(--green)');
      h+="<tr style='border-bottom:1px solid var(--bd);font-size:.77rem'>";
      h+="<td style='padding:.4rem'>"+labels[meses.length-1-i]+"</td>";
      h+="<td style='padding:.4rem;text-align:right;color:var(--tx3)'>"+_repMiles(m.q)+"</td>";
      h+="<td style='padding:.4rem;text-align:right'>"+fmt(m.fact)+"</td>";
      h+="<td style='padding:.4rem;text-align:right;color:var(--tx3)'>"+fmt(m.costo)+"</td>";
      h+="<td style='padding:.4rem;text-align:right;color:var(--tx2)'>"+fmt(m.gan)+"</td>";
      h+="<td style='padding:.4rem;text-align:right;color:"+(m.gastos>0?'var(--yel)':'var(--tx3)')+"'>"+(m.gastos>0?('-'+fmt(m.gastos)):'—')+"</td>";
      h+="<td style='padding:.4rem;text-align:right;font-weight:800;color:"+col+"'>"+fmt(m.neta)+"</td>";
      h+="<td style='padding:.4rem;text-align:right;font-weight:700;color:"+col+"'>"+m.margenNeto.toFixed(1)+"%</td>";
      h+="</tr>";
    });
    h+="</tbody></table></div></div>";
  }

  // ── cruces ──
  h+=_repMgTabla("🏷 Por marca","Qué marcas dejan plata de verdad, no solo las que más facturan.", _repMgAgrupar(f,function(x){return x.marca;}));
  // por vendedor: solo sus gastos operativos (el capital del equipo no es un gasto de quien lo cargó); sin vendedor → '—'
  var gVend={}; (st.gastosRango||[]).forEach(function(g){ if(g.k && g.k!=='op') return; var k=String(g.vend||'—'); gVend[k]=(gVend[k]||0)+g.monto; });
  h+=_repMgTablaVend(_repMgAgrupar(f,function(x){return x.vend;}), gVend);
  h+=_repMgTabla("🧾 Por tipo de venta","Dónde está el margen: mayorista, mediano, minorista, decan o combo.", _repMgAgrupar(f,function(x){return x.seg;}), function(k){ return _labelSegmento(k); });
  h+=_repMgTabla("💎 Por producto (top 30)","Los 30 que más ganancia dejaron.", _repMgAgrupar(f,function(x){return x.nombre;}).sort(function(a,b){return b.gan-a.gan;}).slice(0,30), function(k){ return _nomMl(k); });

  // ── en qué se fue la plata ──
  if((st.gastosRango||[]).length){
    var porCat={};
    st.gastosRango.forEach(function(g){ porCat[g.cat]=(porCat[g.cat]||0)+g.monto; });
    var cats=Object.keys(porCat).map(function(k){return {k:k,v:porCat[k]};}).sort(function(a,b){return b.v-a.v;});
    var maxCat=cats.length?cats[0].v:1;
    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;margin-bottom:.2rem'>🧾 En qué se fueron los gastos</div>";
    h+="<div style='font-size:.68rem;color:var(--tx3);margin-bottom:.7rem'>Gastos de vendedores aprobados en el período — lo que separa la ganancia bruta de la neta.</div>";
    cats.forEach(function(c){
      h+="<div style='margin-bottom:.45rem'>";
      h+="<div style='display:flex;justify-content:space-between;font-size:.74rem;margin-bottom:.15rem'><span>"+_admEsc(c.k)+"</span><b>"+fmt(c.v)+"</b></div>";
      h+="<div style='height:8px;background:var(--sur2);border-radius:4px;overflow:hidden'><div style='height:100%;width:"+(c.v/maxCat*100).toFixed(1)+"%;background:linear-gradient(90deg,#d4b13c,#e08a3c)'></div></div>";
      h+="</div>";
    });
    h+="</div>";
  }

  // ── matriz marca × vendedor ──
  var vends={}, marcasTop={};
  f.forEach(function(x){ vends[x.vend]=1; });
  _repMgAgrupar(f,function(x){return x.marca;}).sort(function(a,b){return b.gan-a.gan;}).slice(0,12).forEach(function(g){ marcasTop[g.k]=1; });
  var listaV=Object.keys(vends), listaM=Object.keys(marcasTop);
  if(listaV.length>1 && listaM.length){
    var cel={};
    f.forEach(function(x){ if(!marcasTop[x.marca])return; var k=x.marca+'|'+x.vend; cel[k]=(cel[k]||0)+x.gan; });
    var maxC=0; Object.keys(cel).forEach(function(k){ if(cel[k]>maxC)maxC=cel[k]; });
    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;margin-bottom:.2rem'>🔀 Marca × vendedor</div>";
    h+="<div style='font-size:.68rem;color:var(--tx3);margin-bottom:.7rem'>Ganancia por cruce. Sirve para ver quién le pega mejor a cada marca.</div>";
    h+="<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;min-width:520px'>";
    h+="<thead><tr style='border-bottom:1px solid var(--bd)'><th style='padding:.4rem;text-align:left;font-size:.62rem;text-transform:uppercase;color:var(--tx3)'>Marca</th>";
    listaV.forEach(function(v){ h+="<th style='padding:.4rem;text-align:right;font-size:.62rem;text-transform:uppercase;color:var(--tx3)'>"+_admEsc(_cbzVendNombre(v==='null'?null:v))+"</th>"; });
    h+="</tr></thead><tbody>";
    listaM.forEach(function(m){
      h+="<tr style='border-bottom:1px solid var(--bd);font-size:.76rem'><td style='padding:.4rem'>"+_admEsc(m)+"</td>";
      listaV.forEach(function(v){
        var val=cel[m+'|'+v]||0;
        var inten=maxC>0?Math.max(0,Math.min(1,val/maxC)):0;
        h+="<td style='padding:.4rem;text-align:right;background:rgba(76,175,130,"+(inten*0.35).toFixed(2)+")'>"+(val?fmt(val):'—')+"</td>";
      });
      h+="</tr>";
    });
    h+="</tbody></table></div></div>";
  }

  h+="<div style='display:flex;justify-content:flex-end;margin-bottom:1.5rem'><button class='btn btn-a' onclick='_repMgExport()' style='font-size:.78rem'>⬇ Exportar todo a Excel</button></div>";

  el.innerHTML=h;
}

function _repMgExport(){
  var st=window._repMg; if(!st){ toast('Todavía no cargó','twarn'); return; }
  var f=st.enRango;
  var doExport=function(){
    var wb=XLSX.utils.book_new();
    function hoja(nombre, grupos, etiqueta, labelFn){
      var rows=[[etiqueta,'Ventas','Unidades','Facturado','Costo','Ganancia','Margen %']];
      grupos.sort(function(a,b){return b.gan-a.gan;}).forEach(function(g){
        rows.push([labelFn?labelFn(g.k):g.k, g.n, g.q, Math.round(g.fact), Math.round(g.costo), Math.round(g.gan), Math.round(g.margen*10)/10]);
      });
      var ws=XLSX.utils.aoa_to_sheet(rows);
      ws['!cols']=[{wch:34},{wch:9},{wch:11},{wch:14},{wch:14},{wch:14},{wch:11}];
      XLSX.utils.book_append_sheet(wb,ws,nombre);
    }
    hoja('Por marca', _repMgAgrupar(f,function(x){return x.marca;}), 'Marca');
    hoja('Por vendedor', _repMgAgrupar(f,function(x){return x.vend;}), 'Vendedor', function(k){return _cbzVendNombre(k==='null'?null:k);});
    hoja('Por tipo de venta', _repMgAgrupar(f,function(x){return x.seg;}), 'Tipo', function(k){return _labelSegmento(k);});
    hoja('Por producto', _repMgAgrupar(f,function(x){return x.nombre;}), 'Perfume', function(k){ return _nomMl(k); });
    // Mes a mes con gastos y neta
    var gm={}; (st.gastos||[]).forEach(function(g){ gm[g.mes]=(gm[g.mes]||0)+g.monto; });
    var rowsM=[['Mes','Ventas','Unidades','Facturado','Costo','Ganancia bruta','Gastos','Ganancia neta','Margen neto %']];
    _repMgAgrupar(st.filas,function(x){return x.mes;}).sort(function(a,b){return a.k<b.k?-1:1;}).forEach(function(g){
      var ga=gm[g.k]||0, ne=g.gan-ga;
      rowsM.push([g.k, g.n, g.q, Math.round(g.fact), Math.round(g.costo), Math.round(g.gan), Math.round(ga), Math.round(ne),
                  g.fact>0?Math.round(ne/g.fact*1000)/10:0]);
    });
    var wsM=XLSX.utils.aoa_to_sheet(rowsM);
    wsM['!cols']=[{wch:10},{wch:9},{wch:11},{wch:14},{wch:14},{wch:16},{wch:13},{wch:15},{wch:14}];
    XLSX.utils.book_append_sheet(wb,wsM,'Mes a mes');
    // Gastos del período
    var rowsG=[['Fecha','Vendedor','Categoría','Concepto','Monto']];
    (st.gastosRango||[]).forEach(function(g){
      rowsG.push([String(g.fecha||'').slice(0,10), _cbzVendNombre(g.vend), g.cat, g.concepto, Math.round(g.monto)]);
    });
    var wsG=XLSX.utils.aoa_to_sheet(rowsG);
    wsG['!cols']=[{wch:12},{wch:14},{wch:20},{wch:38},{wch:13}];
    XLSX.utils.book_append_sheet(wb,wsG,'Gastos');
    XLSX.writeFile(wb,'margenes_'+_hoyAR()+'.xlsx');
    toast('Excel descargado 📐','tok');
  };
  if(typeof XLSX==='undefined'){
    var sc=document.createElement('script');
    sc.src='js/vendor/xlsx-0.18.5.full.min.js';
    sc.onload=doExport; sc.onerror=function(){toast('No se pudo cargar la librería Excel','terr');};
    document.head.appendChild(sc);
  } else doExport();
}

// ══════════════════════════════════════════════════════════════════════
// REPORTES ▸ PRODUCTOS MUERTOS
// Lo que tiene stock y no se vende: cuánta plata hay ahí quieta y qué se
// puede liquidar. Desde acá se arma una campaña de liquidación en dos toques.
// ══════════════════════════════════════════════════════════════════════
window._repMuertos = null;

// Clasifica cada producto parado. La diferencia clave es cuánto hace que está en
// depósito: uno que llegó hace tres semanas todavía no tuvo su chance, y meterlo
// en la misma bolsa que uno de 8 meses te hace liquidar mercadería nueva.
var _REP_MU_CLASES={
  muerto: {n:'Muerto',      ico:'🪦', col:'#d94848', desc:'Mucho tiempo en depósito y sin vender (o nunca vendió)'},
  dormido:{n:'Dormido',     ico:'😴', col:'#e08a3c', desc:'Hace rato que no sale, pero no es de los más viejos'},
  lento:  {n:'Lento',       ico:'🐌', col:'#d4b13c', desc:'Vende, pero muy de a poco'},
  nuevo:  {n:'Recién llegado', ico:'🌱', col:'#5a9fd4', desc:'Entró hace poco: todavía no tuvo tiempo de venderse'}
};
function _repCargarMuertos(){
  var cfg={dias:90, minStock:1, minDeposito:0, minPlata:0, gracia:45};
  try{ var g=JSON.parse(localStorage.getItem('_repMuertosCfg')||'{}');
    if(g.dias)cfg.dias=parseInt(g.dias);
    if(g.minStock!=null)cfg.minStock=parseInt(g.minStock);
    if(g.minDeposito!=null)cfg.minDeposito=parseInt(g.minDeposito);
    if(g.minPlata!=null)cfg.minPlata=parseInt(g.minPlata);
    if(g.gracia!=null)cfg.gracia=parseInt(g.gracia);
  }catch(e){}
  Promise.all([
    apiGetAll("productos","select=id,nombre,empresa,tipo,ml,activo,oculto,stock_actual,reserva,costo_ind,costo_log,costo_ars,precio_min_ars,precio_may_ars,ultimo_ingreso_at,reingreso_at,created_at").catch(function(){return [];}),
    _repVentasConCombos(apiGetAll("ventas","select=producto_id,cantidad,created_at,combo_id&estado=in.(confirmada,archivada_periodo)&limit=60000")).catch(function(){return [];})
  ]).then(function(d){
    var productos=d[0]||[], ventas=d[1]||[];
    var cotiz=(typeof cotizActual!=="undefined" && cotizActual)?cotizActual:1550;
    var ult={};
    ventas.forEach(function(v){
      if(!v.producto_id)return;
      var t=new Date(v.created_at).getTime();
      if(!ult[v.producto_id] || t>ult[v.producto_id])ult[v.producto_id]=t;
    });
    var hoy=Date.now();
    var rows=[], marcas={};
    productos.forEach(function(p){
      if(!p.activo || p.oculto)return;
      if(p.tipo==='combo')return;
      var stock=parseFloat(p.stock_actual)||0;
      if(stock<cfg.minStock)return;
      var u=ult[p.id]||0;
      // 2026-12-05 (auditoría): si estuvo agotado y reingresó, los días parado corren desde el reingreso (antes un producto
      // vendido hace 185 días, agotado y repuesto hace 46, figuraba "muerto" y quedaba tildado para liquidar)
      var _reing=Math.max(p.ultimo_ingreso_at?new Date(p.ultimo_ingreso_at).getTime():0, p.reingreso_at?new Date(p.reingreso_at).getTime():0);
      var dias = u? Math.floor((hoy-Math.max(u,_reing))/864e5) : null;   // null = nunca vendió
      if(dias!=null && dias<cfg.dias)return;
      var _cu0=(parseFloat(p.costo_ind)||0)+(parseFloat(p.costo_log)||0); var costoU=_cu0>0?Math.ceil(_cu0):0;
      if(!(costoU>0) && (parseFloat(p.costo_ars)||0)>0 && cotiz>0) costoU=Math.round((parseFloat(p.costo_ars)||0)/cotiz*100)/100;   // 2026-12-19: lo comprado en pesos valía u$d 0 // mismo redondeo que Stock y precios
      var ingreso=Math.max(
        p.ultimo_ingreso_at?new Date(p.ultimo_ingreso_at).getTime():0,
        p.reingreso_at?new Date(p.reingreso_at).getTime():0,
        p.created_at?new Date(p.created_at).getTime():0);
      var antig = ingreso? Math.floor((hoy-ingreso)/864e5) : null;
      var inmov = costoU*stock;
      if(cfg.minDeposito>0 && (antig==null || antig<cfg.minDeposito))return;
      if(cfg.minPlata>0 && inmov<cfg.minPlata)return;
      // clasificación
      var clase;
      if(antig!=null && antig<cfg.gracia) clase='nuevo';
      else if(dias==null) clase='muerto';                       // nunca vendió y ya pasó la gracia
      else if(dias>=cfg.dias*2) clase='muerto';
      else if(dias>=cfg.dias) clase='dormido';
      else clase='lento';
      rows.push({
        id:p.id, nombre:p.nombre||'', marca:p.empresa||'Sin marca', ml:p.ml||null,
        stock:stock, res:parseFloat(p.reserva)||0,
        dias:dias, nunca:(dias==null), clase:clase,
        antig: antig,
        costoU:costoU, inmov:inmov, inmovArs:inmov*cotiz,
        precio:parseFloat(p.precio_min_ars)||0,
        sel:(clase==='muerto'||clase==='dormido')
      });
      marcas[p.empresa||'Sin marca']=1;
    });
    rows.sort(function(a,b){ return b.inmov-a.inmov; });
    window._repMuertos={ rows:rows, marcas:Object.keys(marcas).sort(), cfg:cfg, cotiz:cotiz, q:'', marca:'', soloNunca:false, clase:'' };
    _repMuertosRender();
  }).catch(function(e){
    console.error("[belle] _repCargarMuertos error:", e);
    var el=document.getElementById("_repContenido");
    if(el)el.innerHTML="<div style='color:var(--red);padding:2rem;text-align:center'>Error al calcular productos muertos</div>";
  });
}
function _repMuertosCfg(k,v){
  var st=window._repMuertos; if(!st)return;
  var n=parseInt(v); if(isNaN(n)||n<0)return;
  st.cfg[k]=n;
  try{ localStorage.setItem('_repMuertosCfg',JSON.stringify(st.cfg)); }catch(e){}
  _repCargarMuertos();
}
function _repMuertosSet(k,v){ var st=window._repMuertos; if(!st)return; st[k]=v; _repMuertosRender(); }
function _repMuertosFiltrados(){
  var st=window._repMuertos; if(!st)return [];
  var q=(st.q||'').trim().toLowerCase();
  return st.rows.filter(function(r){
    if(st.marca && r.marca!==st.marca)return false;
    if(st.soloNunca && !r.nunca)return false;
    if(st.clase && r.clase!==st.clase)return false;
    if(q && (r.nombre+' '+r.marca).toLowerCase().indexOf(q)<0)return false;
    return true;
  });
}
function _repMuertosTog(id,on){ var st=window._repMuertos; if(!st)return; var r=st.rows.filter(function(x){return x.id===id;})[0]; if(r)r.sel=!!on; _repMuertosContar(); }
function _repMuertosTodos(on){
  var st=window._repMuertos; if(!st)return;
  var vis={}; _repMuertosFiltrados().forEach(function(r){ vis[r.id]=1; });
  st.rows.forEach(function(r){ if(vis[r.id])r.sel=!!on; });
  _repMuertosRender();
}
function _repMuertosContar(){
  var st=window._repMuertos; if(!st)return;
  var sel=st.rows.filter(function(r){return r.sel;});
  var el=document.getElementById('_repMuertosSel');
  if(el)el.textContent=sel.length+" elegidos · "+_repMiles(sel.reduce(function(a,r){return a+r.inmov;},0))+" u$d";
  var b=document.getElementById('_repMuertosBtnCamp');
  if(b)b.disabled=!sel.length;
}

function _repMuertosRender(){
  var st=window._repMuertos; if(!st)return;
  var el=document.getElementById("_repContenido"); if(!el)return;
  var lista=_repMuertosFiltrados();
  var totU=0, totInmov=0, nunca=0;
  st.rows.forEach(function(r){ totU+=r.stock; totInmov+=r.inmov; if(r.nunca)nunca++; });

  // plata dormida por marca (top 8)
  var porMarca={};
  st.rows.forEach(function(r){ porMarca[r.marca]=(porMarca[r.marca]||0)+r.inmov; });
  var topMarcas=Object.keys(porMarca).map(function(m){return {m:m,v:porMarca[m]};}).sort(function(a,b){return b.v-a.v;}).slice(0,8);
  var maxMarca=topMarcas.length?topMarcas[0].v:1;

  var h="";
  h+="<div style='display:flex;justify-content:space-between;align-items:flex-start;gap:.8rem;flex-wrap:wrap;margin-bottom:1rem'>";
  h+="<div><div style='font-size:1.1rem;font-weight:700;color:var(--tx)'>💀 Productos muertos</div>";
  h+="<div style='font-size:.7rem;color:var(--tx3);margin-top:.15rem'>Con stock y sin vender hace "+st.cfg.dias+"+ días · no depende del período de arriba</div></div>";
  h+="<div style='display:flex;gap:.4rem'><button class='btn btn-g' onclick='_repMuertosExport()' style='font-size:.74rem'>⬇ Excel</button>";
  h+="<button id='_repMuertosBtnCamp' class='btn btn-a' onclick='_liqAbrir(\"reporte\")' style='font-size:.74rem'>⚡ Crear campaña de liquidación</button></div>";
  h+="</div>";

  h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.85rem 1rem;margin-bottom:1rem'>";
  h+="<div style='font-size:.78rem;font-weight:700;margin-bottom:.6rem'>🔎 Qué contamos como parado</div>";
  h+="<div style='display:flex;gap:1.2rem;flex-wrap:wrap;align-items:flex-end'>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>Sin vender hace más de</label>";
  h+="<select onchange='_repMuertosCfg(\"dias\",this.value)' style='padding:.4rem .6rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.8rem'>";
  [30,60,90,120,180,365].forEach(function(d){ h+="<option value='"+d+"'"+(st.cfg.dias===d?' selected':'')+">"+d+" días</option>"; });
  h+="</select></div>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>En depósito hace más de</label>";
  h+="<select onchange='_repMuertosCfg(\"minDeposito\",this.value)' style='padding:.4rem .6rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.8rem'>";
  [[0,'no importa'],[30,'30 días'],[60,'60 días'],[90,'90 días'],[120,'120 días'],[180,'180 días'],[365,'un año']].forEach(function(o){ h+="<option value='"+o[0]+"'"+(st.cfg.minDeposito===o[0]?' selected':'')+">"+o[1]+"</option>"; });
  h+="</select></div>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>Con al menos</label>";
  h+="<div style='display:flex;align-items:center;gap:.4rem'><input type='number' min='1' value='"+st.cfg.minStock+"' onchange='_repMuertosCfg(\"minStock\",this.value)' style='width:66px;padding:.4rem .55rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.82rem'><span style='font-size:.72rem;color:var(--tx3)'>de stock</span></div></div>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>Y al menos</label>";
  h+="<div style='display:flex;align-items:center;gap:.4rem'><span style='font-size:.72rem;color:var(--tx3)'>u$d</span><input type='number' min='0' step='50' value='"+st.cfg.minPlata+"' onchange='_repMuertosCfg(\"minPlata\",this.value)' style='width:76px;padding:.4rem .55rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.82rem'><span style='font-size:.72rem;color:var(--tx3)'>parados</span></div></div>";
  h+="<div><label style='font-size:.66rem;color:var(--tx3);display:block;margin-bottom:.2rem'>Perdonar los que entraron hace</label>";
  h+="<select onchange='_repMuertosCfg(\"gracia\",this.value)' style='padding:.4rem .6rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.8rem'>";
  [[0,'no perdonar'],[30,'menos de 30 días'],[45,'menos de 45 días'],[60,'menos de 60 días'],[90,'menos de 90 días']].forEach(function(o){ h+="<option value='"+o[0]+"'"+(st.cfg.gracia===o[0]?' selected':'')+">"+o[1]+"</option>"; });
  h+="</select></div>";
  h+="<label style='display:flex;align-items:center;gap:.45rem;cursor:pointer;font-size:.76rem;color:var(--tx2)'><input type='checkbox' "+(st.soloNunca?'checked':'')+" onchange='_repMuertosSet(\"soloNunca\",this.checked)' style='width:17px;height:17px;accent-color:var(--acc)'>Solo los que nunca se vendieron</label>";
  h+="</div>";
  h+="<div style='font-size:.68rem;color:var(--tx3);margin-top:.6rem;line-height:1.45'>Los <b>recién llegados</b> entraron hace poco y todavía no tuvieron su chance: aparecen aparte y no vienen marcados para liquidar. Un <b>muerto</b> es el que ya pasó la gracia y nunca vendió, o hace más del doble de la ventana que no sale.</div>";
  h+="</div>";

  // chips de clasificación
  var porClase={muerto:0,dormido:0,lento:0,nuevo:0}, plataClase={muerto:0,dormido:0,lento:0,nuevo:0};
  st.rows.forEach(function(r){ porClase[r.clase]=(porClase[r.clase]||0)+1; plataClase[r.clase]=(plataClase[r.clase]||0)+r.inmov; });
  h+="<div style='display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:1rem'>";
  ['muerto','dormido','lento','nuevo'].forEach(function(k){
    var c=_REP_MU_CLASES[k], act=(st.clase===k);
    if(!porClase[k])return;
    h+="<button onclick='_repMuertosSet(\"clase\",\""+(act?'':k)+"\")' title='"+c.desc+"' style='display:flex;align-items:center;gap:.4rem;border:1px solid "+(act?c.col:'var(--bd)')+";background:"+(act?c.col+'22':'var(--sur2)')+";color:var(--tx);border-radius:999px;padding:.35rem .75rem;font-size:.72rem;cursor:pointer;font-family:inherit'>";
    h+=c.ico+" "+c.n+" <b>"+porClase[k]+"</b> <span style='color:var(--tx3);font-size:.66rem'>u$d "+_repMiles(plataClase[k])+"</span></button>";
  });
  h+="</div>";

  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.7rem;margin-bottom:1rem'>";
  var nMuertos=st.rows.filter(function(r){return r.clase==='muerto';}).length;
  var plataMuertos=st.rows.filter(function(r){return r.clase==='muerto';}).reduce(function(a,r){return a+r.inmov;},0);
  h+=_repKPI("🪦 Muertos de verdad", String(nMuertos), {color:nMuertos?"var(--red)":"var(--green)", sub:"u$d "+_repMiles(plataMuertos)+" · de "+st.rows.length+" parados"});
  h+=_repKPI("📦 Unidades quietas", _repMiles(totU));
  h+=_repKPI("🧊 Plata dormida", "u$d "+_repMiles(totInmov), {color:"var(--red)", sub:fmt(totInmov*st.cotiz)+" al cambio de hoy"});
  h+=_repKPI("🏷 Marcas afectadas", String(st.marcas.length));
  h+="</div>";

  if(topMarcas.length){
    h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h+="<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>🏷 Dónde está la plata dormida</div>";
    topMarcas.forEach(function(x){
      var pct=(x.v/maxMarca*100);
      h+="<div onclick='_repMuertosSet(\"marca\",\""+_admEsc(x.m).replace(/'/g,"")+"\")' style='cursor:pointer;margin-bottom:.45rem'>";
      h+="<div style='display:flex;justify-content:space-between;font-size:.74rem;margin-bottom:.15rem'><span>"+_admEsc(x.m)+"</span><b>u$d "+_repMiles(x.v)+"</b></div>";
      h+="<div style='height:8px;background:var(--sur2);border-radius:4px;overflow:hidden'><div style='height:100%;width:"+pct.toFixed(1)+"%;background:linear-gradient(90deg,#d94848,#e08a3c)'></div></div>";
      h+="</div>";
    });
    h+="</div>";
  }

  h+="<div style='display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin-bottom:.7rem'>";
  h+="<input type='text' id='_repMuertosQ' value='"+_admEsc(st.q||'')+"' placeholder='Buscar perfume o marca…' oninput='_repMuertosSet(\"q\",this.value)' style='flex:1;min-width:200px;padding:.45rem .7rem;border:1px solid var(--bd);border-radius:7px;font-size:.82rem;background:var(--sur2);color:var(--tx)'>";
  h+="<select onchange='_repMuertosSet(\"marca\",this.value)' style='padding:.45rem .65rem;border:1px solid var(--bd);border-radius:7px;font-size:.78rem;background:var(--sur2);color:var(--tx)'><option value=''>Todas las marcas</option>";
  st.marcas.forEach(function(m){ h+="<option value='"+_admEsc(m)+"'"+(st.marca===m?' selected':'')+">"+_admEsc(m)+"</option>"; });
  h+="</select>";
  h+="<button class='btn btn-g' onclick='_repMuertosTodos(true)' style='font-size:.72rem'>Marcar los que veo</button>";
  h+="<button class='btn btn-g' onclick='_repMuertosTodos(false)' style='font-size:.72rem'>Ninguno</button>";
  h+="<div id='_repMuertosSel' style='font-size:.72rem;color:var(--acc);font-weight:700'></div>";
  h+="</div>";

  h+="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;overflow:hidden'>";
  h+="<div style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;min-width:820px'>";
  h+="<thead><tr style='background:var(--sur2);border-bottom:1px solid var(--bd)'>";
  ['','Perfume','Marca','Estado','Stock','Sin vender','En depósito','Costo u.','Inmovilizado'].forEach(function(t,i){
    h+="<th style='padding:.5rem .45rem;text-align:"+(i<4?'left':'right')+";font-size:.64rem;text-transform:uppercase;letter-spacing:.04em;color:var(--tx3);white-space:nowrap'>"+t+"</th>";
  });
  h+="</tr></thead><tbody>";
  if(!lista.length) h+="<tr><td colspan='9' style='padding:2rem;text-align:center;color:var(--tx3);font-style:italic;font-size:.82rem'>Nada parado con ese filtro 🎉</td></tr>";
  lista.slice(0,400).forEach(function(r){
    h+="<tr style='border-bottom:1px solid var(--bd);font-size:.77rem'>";
    h+="<td style='padding:.4rem .45rem'><input type='checkbox' "+(r.sel?'checked':'')+" onchange='_repMuertosTog("+r.id+",this.checked)' style='width:17px;height:17px;accent-color:var(--acc)'></td>";
    h+="<td style='padding:.45rem;max-width:300px'><div style='overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(_nomMl(r.nombre,r.id))+"</div></td>";
    h+="<td style='padding:.45rem;color:var(--tx3);font-size:.72rem'>"+_admEsc(r.marca)+"</td>";
    var cl=_REP_MU_CLASES[r.clase]||_REP_MU_CLASES.dormido;
    h+="<td style='padding:.45rem;white-space:nowrap'><span title='"+cl.desc+"' style='background:"+cl.col+"1f;color:"+cl.col+";border-radius:999px;padding:.12rem .5rem;font-size:.64rem;font-weight:700'>"+cl.ico+" "+cl.n+"</span></td>";
    h+="<td style='padding:.45rem;text-align:right;font-weight:700'>"+Math.round(r.stock)+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:"+(r.nunca?'var(--red)':'var(--yel)')+";font-weight:700'>"+(r.nunca?'nunca':(r.dias+'d'))+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:var(--tx3)'>"+(r.antig!=null?(r.antig+'d'):'—')+"</td>";
    h+="<td style='padding:.45rem;text-align:right;color:var(--tx3)'>"+(r.costoU?('u$d '+r.costoU.toFixed(1)):'—')+"</td>";
    h+="<td style='padding:.45rem;text-align:right;font-weight:800;color:var(--red)'>"+(r.inmov?('u$d '+_repMiles(r.inmov)):'—')+"</td>";
    h+="</tr>";
  });
  h+="</tbody></table></div>";
  if(lista.length>400) h+="<div style='padding:.6rem;text-align:center;color:var(--tx3);font-size:.72rem'>Mostrando los primeros 400 de "+lista.length+".</div>";
  h+="</div>";

  el.innerHTML=h;
  _repMuertosContar();
  var inp=document.getElementById('_repMuertosQ');
  if(inp && st.q){ try{ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); }catch(e){} }
}

function _repMuertosExport(){
  var st=window._repMuertos; if(!st){ toast('Todavía no se calculó','twarn'); return; }
  var lista=_repMuertosFiltrados();
  if(!lista.length){ toast('No hay nada para exportar','twarn'); return; }
  var doExport=function(){
    var rows=[['Perfume','Marca','Estado','ML','Stock','Reservado','Días sin vender','Días en depósito','Costo u. (u$d)','Inmovilizado (u$d)','Inmovilizado (ARS)','Precio minorista']];
    lista.forEach(function(r){
      rows.push([r.nombre, r.marca, (_REP_MU_CLASES[r.clase]||{}).n||'', r.ml||'', r.stock, r.res, (r.nunca?'nunca vendido':r.dias), (r.antig!=null?r.antig:''),
                 Math.round(r.costoU*100)/100, Math.round(r.inmov), Math.round(r.inmovArs), Math.round(r.precio)]);
    });
    var ws=XLSX.utils.aoa_to_sheet(rows);
    ws['!cols']=[{wch:42},{wch:18},{wch:15},{wch:6},{wch:8},{wch:10},{wch:16},{wch:16},{wch:14},{wch:18},{wch:18},{wch:15}];
    var wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,'Productos muertos');
    XLSX.writeFile(wb,'productos_muertos_'+_hoyAR()+'.xlsx');
    toast('Excel descargado 💀','tok');
  };
  if(typeof XLSX==='undefined'){
    var sc=document.createElement('script');
    sc.src='js/vendor/xlsx-0.18.5.full.min.js';
    sc.onload=doExport; sc.onerror=function(){toast('No se pudo cargar la librería Excel','terr');};
    document.head.appendChild(sc);
  } else doExport();
}

// ══════════════════════════════════════════════════════════════════════
// CAMPAÑA RÁPIDA DE LIQUIDACIÓN
// Toma los productos que no se venden y arma la campaña completa de una:
// pestaña del catálogo (opcional) + campaña + oferta + productos con su
// descuento. Se abre desde Reportes ▸ Productos muertos y desde Ofertas.
// ══════════════════════════════════════════════════════════════════════
window._liq = null;

function _liqAbrir(origen){
  if(origen==='reporte' && window._repMuertos){
    var sel=window._repMuertos.rows.filter(function(r){return r.sel;});
    if(!sel.length){ toast('Elegí al menos un producto','twarn'); return; }
    _liqModal(sel.map(function(r){ return {id:r.id, nombre:r.nombre, marca:r.marca, stock:r.stock, precio:r.precio, dias:r.dias, nunca:r.nunca, inmov:r.inmov}; }));
    return;
  }
  // Desde Ofertas: calculamos la lista en el momento
  toast('Buscando productos parados...','tok');
  Promise.all([
    apiGetAll("productos","select=id,nombre,empresa,tipo,activo,oculto,stock_actual,costo_ind,costo_log,costo_ars,precio_min_ars,ultimo_ingreso_at,reingreso_at,created_at").catch(function(){return [];}),
    _repVentasConCombos(apiGetAll("ventas","select=producto_id,cantidad,created_at,combo_id&estado=in.(confirmada,archivada_periodo)&limit=60000")).catch(function(){return [];})
  ]).then(function(d){
    var productos=d[0]||[], ventas=d[1]||[], ult={}, hoy=Date.now();
    ventas.forEach(function(v){ if(!v.producto_id)return; var t=new Date(v.created_at).getTime(); if(!ult[v.producto_id]||t>ult[v.producto_id])ult[v.producto_id]=t; });
    var out=[];
    productos.forEach(function(p){
      if(!p.activo||p.oculto||p.tipo==='combo')return;
      var stock=parseFloat(p.stock_actual)||0; if(stock<1)return;
      // 2026-12-19: "parado" se cuenta desde lo último que pasó (venta, reposición o alta), igual que Productos muertos.
      // Antes miraba solo la última venta: un producto repuesto hace 10 días o cargado ayer entraba tildado para liquidar.
      var u=ult[p.id]||0;
      var _ref=Math.max(u, new Date(p.ultimo_ingreso_at||0).getTime()||0, new Date(p.reingreso_at||0).getTime()||0, new Date(p.created_at||0).getTime()||0);
      var dias=_ref?Math.floor((hoy-_ref)/864e5):null;
      if(dias!=null && dias<90)return;
      var costoU=(parseFloat(p.costo_ind)||0)+(parseFloat(p.costo_log)||0);
      if(!(costoU>0) && (parseFloat(p.costo_ars)||0)>0 && ((typeof cotizActual!=="undefined" && cotizActual)?cotizActual:0)>0) costoU=(parseFloat(p.costo_ars)||0)/((typeof cotizActual!=="undefined" && cotizActual)?cotizActual:0);   // 2026-12-19: lo comprado en pesos (regalería) valía u$d 0
      out.push({id:p.id, nombre:p.nombre||'', marca:p.empresa||'', stock:stock,
                precio:parseFloat(p.precio_min_ars)||0, dias:dias, nunca:!u, inmov:costoU*stock});
    });
    out.sort(function(a,b){ return b.inmov-a.inmov; });
    if(!out.length){ toast('No hay productos parados hace 90 días 🎉','tok'); return; }
    _liqModal(out);
  }).catch(function(e){ console.error('[liq]',e); toast('No se pudo armar la lista','terr'); });
}

function _liqModal(prods){
  var old=document.getElementById('_liqModal'); if(old)old.remove();
  var hoy=new Date();
  var nombreDef='Liquidación '+hoy.toLocaleDateString('es-AR',{month:'long'})+' '+hoy.getFullYear();
  window._liq={ prods:prods.map(function(p){ return Object.assign({sel:true},p); }), desc:30, dias:15,
                nombre:nombreDef, etiqueta:'LIQUIDACIÓN', crearPestana:true, pausada:true };
  var mo=document.createElement('div'); mo.id='_liqModal';
  mo.style.cssText='position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:1rem';
  mo.onclick=function(e){ if(e.target===mo)mo.remove(); };
  mo.innerHTML="<div id='_liqBox' style='background:var(--sur);border:1px solid var(--bd);border-radius:14px;max-width:880px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden' onclick='event.stopPropagation()'></div>";
  document.body.appendChild(mo);
  _liqRender();
}
function _liqSet(k,v){
  var st=window._liq; if(!st)return;
  if(k==='desc'||k==='dias'){ var n=parseInt(v); if(isNaN(n))return; st[k]=n; }
  else if(k==='crearPestana'||k==='pausada') st[k]=!!v;
  else st[k]=v;
  // 2026-12-19: nombre y etiqueta solo guardan el valor. Antes cada letra redibujaba la ventana entera y el campo perdía el foco.
  if(k==='nombre'||k==='etiqueta') return;
  _liqRender(true);
}
function _liqTog(id,on){ var st=window._liq; if(!st)return; var p=st.prods.filter(function(x){return x.id===id;})[0]; if(p)p.sel=!!on; _liqRender(true); }
function _liqTodos(on){ var st=window._liq; if(!st)return; st.prods.forEach(function(p){p.sel=!!on;}); _liqRender(true); }
function _liqQuitar(id){
  var st=window._liq; if(!st)return;
  st.prods=st.prods.filter(function(p){return p.id!==id;});
  if(!st.prods.length){ var m=document.getElementById('_liqModal'); if(m)m.remove(); toast('Sacaste todos los productos','twarn'); return; }
  _liqRender(true);
}

function _liqRender(soloDatos){
  var st=window._liq; if(!st)return;
  var box=document.getElementById('_liqBox'); if(!box)return;
  var sel=st.prods.filter(function(p){return p.sel;});
  var inmov=sel.reduce(function(a,p){return a+(p.inmov||0);},0);
  var recupero=sel.reduce(function(a,p){return a+(p.precio*(1-st.desc/100)*p.stock);},0);

  var h="";
  h+="<div style='padding:1rem 1.1rem;border-bottom:1px solid var(--bd);display:flex;justify-content:space-between;align-items:flex-start;gap:.6rem'>";
  h+="<div><div style='font-size:1.05rem;font-weight:700'>⚡ Campaña rápida de liquidación</div>";
  h+="<div style='font-size:.72rem;color:var(--tx3);margin-top:.15rem'>Se crea la campaña con todos estos productos y su descuento, lista para salir</div></div>";
  h+="<button class='btn btn-g' onclick=\"document.getElementById('_liqModal').remove()\" style='font-size:1rem;padding:.2rem .6rem'>&times;</button>";
  h+="</div>";

  h+="<div style='padding:.9rem 1.1rem;background:var(--sur2);border-bottom:1px solid var(--bd)'>";
  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.7rem'>";
  h+="<div><label style='font-size:.64rem;color:var(--tx3);display:block;margin-bottom:.2rem;text-transform:uppercase'>Nombre de la campaña</label>";
  h+="<input type='text' value='"+_admEsc(st.nombre)+"' oninput='_liqSet(\"nombre\",this.value)' style='width:100%;padding:.42rem .6rem;background:var(--sur);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.82rem;box-sizing:border-box'></div>";
  h+="<div><label style='font-size:.64rem;color:var(--tx3);display:block;margin-bottom:.2rem;text-transform:uppercase'>Etiqueta en la card</label>";
  h+="<input type='text' value='"+_admEsc(st.etiqueta)+"' oninput='_liqSet(\"etiqueta\",this.value)' style='width:100%;padding:.42rem .6rem;background:var(--sur);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.82rem;box-sizing:border-box'></div>";
  h+="<div><label style='font-size:.64rem;color:var(--tx3);display:block;margin-bottom:.2rem;text-transform:uppercase'>Descuento</label>";
  h+="<div style='display:flex;align-items:center;gap:.4rem'><input type='number' min='1' max='90' value='"+st.desc+"' onchange='_liqSet(\"desc\",this.value)' style='width:70px;padding:.42rem .55rem;background:var(--sur);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.82rem'><span style='font-size:.78rem;color:var(--tx3)'>%</span></div></div>";
  h+="<div><label style='font-size:.64rem;color:var(--tx3);display:block;margin-bottom:.2rem;text-transform:uppercase'>Dura</label>";
  h+="<div style='display:flex;align-items:center;gap:.4rem'><input type='number' min='1' max='120' value='"+st.dias+"' onchange='_liqSet(\"dias\",this.value)' style='width:70px;padding:.42rem .55rem;background:var(--sur);border:1px solid var(--bd);border-radius:7px;color:var(--tx);font-size:.82rem'><span style='font-size:.78rem;color:var(--tx3)'>días</span></div></div>";
  h+="</div>";
  h+="<label style='display:flex;align-items:center;gap:.45rem;cursor:pointer;font-size:.76rem;color:var(--tx2);margin-top:.7rem'><input type='checkbox' "+(st.crearPestana?'checked':'')+" onchange='_liqSet(\"crearPestana\",this.checked)' style='width:17px;height:17px;accent-color:var(--acc)'>Crear una pestaña propia en el catálogo para esta liquidación</label>";
  h+="<label style='display:flex;align-items:center;gap:.45rem;cursor:pointer;font-size:.76rem;color:var(--tx2);margin-top:.35rem'><input type='checkbox' "+(st.pausada?'checked':'')+" onchange='_liqSet(\"pausada\",this.checked)' style='width:17px;height:17px;accent-color:var(--acc)'>Dejarla <b style='margin:0 .2rem'>en borrador</b> para revisarla antes de publicarla</label>";
  h+="<div style='font-size:.66rem;color:"+(st.pausada?'var(--tx3)':'var(--yel)')+";margin-top:.35rem;line-height:1.45'>"+(st.pausada
      ? "Se crea pausada: no se ve en el catálogo hasta que la actives. Podés sacarle productos y cambiarle el descuento desde Ofertas y Campañas."
      : "⚠️ Va a salir <b>publicada al toque</b> en el catálogo. Si querés revisarla antes, dejá tildado el borrador.")+"</div>";
  h+="</div>";

  h+="<div style='padding:.7rem 1.1rem;background:var(--sur);border-bottom:1px solid var(--bd);display:flex;gap:1.2rem;flex-wrap:wrap;font-size:.76rem'>";
  h+="<div><span style='color:var(--tx3)'>Elegidos:</span> <b>"+sel.length+"</b> de "+st.prods.length+"</div>";
  h+="<div><span style='color:var(--tx3)'>Plata dormida:</span> <b style='color:var(--red)'>u$d "+_repMiles(inmov)+"</b></div>";
  h+="<div><span style='color:var(--tx3)'>Si se vende todo con "+st.desc+"% off:</span> <b style='color:var(--green)'>"+fmt(recupero)+"</b></div>";
  h+="<div style='flex:1'></div>";
  h+="<button class='btn btn-g' onclick='_liqTodos(true)' style='font-size:.68rem;padding:.2rem .5rem'>Todos</button>";
  h+="<button class='btn btn-g' onclick='_liqTodos(false)' style='font-size:.68rem;padding:.2rem .5rem'>Ninguno</button>";
  h+="</div>";

  h+="<div style='flex:1;overflow-y:auto;padding:.4rem 1.1rem .8rem'>";
  h+="<table style='width:100%;border-collapse:collapse'><tbody>";
  st.prods.forEach(function(p){
    var nuevo=Math.round(p.precio*(1-st.desc/100));
    h+="<tr style='border-bottom:1px solid var(--bd);font-size:.77rem'>";
    h+="<td style='padding:.35rem .3rem;width:28px'><input type='checkbox' "+(p.sel?'checked':'')+" onchange='_liqTog("+p.id+",this.checked)' style='width:16px;height:16px;accent-color:var(--acc)'></td>";
    h+="<td style='padding:.4rem .3rem'><div style='overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:320px'>"+_admEsc(_nomMl(p.nombre,p.id))+"</div>";
    h+="<div style='font-size:.64rem;color:var(--tx3)'>"+_admEsc(p.marca||'')+" · "+Math.round(p.stock)+" u. · "+(p.nunca?('nunca vendido'+(p.dias!=null?' · '+p.dias+' días en stock':'')):(p.dias+' días parado'))+"</div></td>";
    h+="<td style='padding:.4rem .3rem;text-align:right;white-space:nowrap'>";
    if(p.precio>0){
      h+="<span style='color:var(--tx3);text-decoration:line-through;font-size:.7rem'>"+fmt(p.precio)+"</span> ";
      h+="<b style='color:var(--green)'>"+fmt(nuevo)+"</b>";
    } else h+="<span style='color:var(--tx3);font-size:.7rem'>sin precio</span>";
    h+="</td>";
    h+="<td style='padding:.4rem .2rem;width:30px;text-align:right'><button title='Sacar de la liquidación' onclick='_liqQuitar("+p.id+")' style='background:none;border:none;color:var(--tx3);cursor:pointer;font-size:.95rem;line-height:1;padding:.1rem .25rem'>&times;</button></td>";
    h+="</tr>";
  });
  h+="</tbody></table></div>";

  h+="<div style='padding:.85rem 1.1rem;border-top:1px solid var(--bd);display:flex;gap:.5rem'>";
  h+="<button class='btn btn-g' onclick=\"document.getElementById('_liqModal').remove()\" style='font-size:.82rem'>Cancelar</button>";
  h+="<button id='_liqCrear' class='btn btn-a' onclick='_liqCrear()' style='flex:1;font-size:.85rem'"+(sel.length?'':' disabled')+">"+(st.pausada?'Crear en borrador con ':'Publicar con ')+sel.length+" producto"+(sel.length===1?'':'s')+"</button>";
  h+="</div>";
  box.innerHTML=h;
}

// Pantalla final: la campaña quedó creada, acá se decide qué hacer con ella.
function _liqListo(nombre, n, desc, pausada){
  var box=document.getElementById('_liqBox');
  if(!box){ toast('Campaña creada','tok'); return; }
  var h="<div style='padding:2rem 1.6rem;text-align:center'>";
  h+="<div style='font-size:2.4rem;line-height:1'>"+(pausada?'📝':'🔥')+"</div>";
  h+="<div style='font-size:1.15rem;font-weight:800;margin-top:.5rem'>"+(pausada?'Campaña creada en borrador':'Campaña publicada')+"</div>";
  h+="<div style='font-size:.85rem;color:var(--tx2);margin-top:.4rem;line-height:1.6;max-width:460px;margin-left:auto;margin-right:auto'>";
  h+="<b>"+_admEsc(nombre)+"</b> quedó armada con <b>"+n+"</b> producto"+(n===1?'':'s')+" al <b>"+desc+"% off</b>.<br>";
  h+=pausada
    ? "Todavía <b>no se ve en el catálogo</b>. Revisala, sacá o agregá productos, y cuando estés listo activala."
    : "Ya está saliendo en el catálogo.";
  h+="</div>";
  h+="<div style='display:flex;gap:.5rem;justify-content:center;margin-top:1.3rem;flex-wrap:wrap'>";
  h+="<button class='btn btn-a' onclick='_liqIrAOfertas()' style='font-size:.85rem;padding:.6rem 1.2rem'>"+(pausada?'Revisarla en Ofertas':'Ver la campaña')+"</button>";
  h+="<button class='btn btn-g' onclick=\"document.getElementById('_liqModal').remove()\" style='font-size:.85rem;padding:.6rem 1.2rem'>Seguir acá</button>";
  h+="</div></div>";
  box.innerHTML=h;
}
function _liqIrAOfertas(){
  var m=document.getElementById('_liqModal'); if(m)m.remove();
  try{
    var sb=document.querySelector(".sb-item[onclick*=\"navTo('ofertas'\"]");
    navTo('ofertas', sb);
  }catch(e){ if(typeof loadOfertasAdmin==='function')loadOfertasAdmin(); }
}
function _liqCrear(){
  var st=window._liq; if(!st)return;
  var sel=st.prods.filter(function(p){return p.sel;});
  if(!sel.length){ toast('Elegí al menos un producto','twarn'); return; }
  var nombre=(st.nombre||'').trim(); if(!nombre){ toast('Ponele un nombre a la campaña','twarn'); return; }
  var btn=document.getElementById('_liqCrear'); if(btn){btn.disabled=true;btn.textContent='Creando...';}

  var desde=new Date(); desde.setHours(0,0,0,0);
  var hasta=new Date(desde.getTime()+Math.max(0,(st.dias||1)-1)*864e5); hasta.setHours(23,59,0,0);   // 2026-12-19: N días contando hoy (antes duraba uno más)

  function crearCampania(pestanaId){
    return apiPost('ofertas_campanias',{
      nombre:nombre, descripcion:'Liquidación automática de productos sin movimiento',
      pestana_id:pestanaId||null, abrir_pestana_al_entrar:false, activa:!st.pausada,
      tab_destacada:!!pestanaId
    }).then(function(res){
      var camp=Array.isArray(res)?res[0]:res;
      if(!camp||!camp.id) throw new Error('no se pudo crear la campaña');
      return apiPost('ofertas',{
        campania_id:camp.id, producto_id:null, activa:!st.pausada, tipo:'descuento_pct',
        descuento_pct:st.desc, etiqueta:(st.etiqueta||'').trim()||null,
        fecha_desde:desde.toISOString(), fecha_hasta:hasta.toISOString()
      }).then(function(){
        var filas=sel.map(function(p){ return {campania_id:camp.id, producto_id:p.id, descuento_pct:st.desc, tipo:'descuento_pct'}; });
        return apiPost('ofertas_campania_productos', filas);
      }).then(function(){ return camp; });
    });
  }

  var prom;
  if(st.crearPestana){
    var slugBase=nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').substring(0,40)||('liquidacion-'+Date.now());
    prom=apiGet('pestanas_catalogo','select=id,slug,orden').then(function(ex){
      ex=Array.isArray(ex)?ex:[];
      var slugs=ex.map(function(p){return p.slug;}), slug=slugBase, i=2;
      while(slugs.indexOf(slug)>=0){ slug=slugBase+'-'+i; i++; }
      var maxO=0; ex.forEach(function(p){ var o=parseInt(p.orden)||0; if(o>maxO)maxO=o; });
      return apiPost('pestanas_catalogo',{nombre:nombre, slug:slug, orden:maxO+1, activa:true});
    }).then(function(res){
      var pe=Array.isArray(res)?res[0]:res;
      return crearCampania(pe&&pe.id?parseInt(pe.id):null);
    });
  } else {
    prom=crearCampania(null);
  }

  prom.then(function(camp){
    _liqListo(nombre, sel.length, st.desc, st.pausada);
  }).catch(function(e){
    console.error('[liq crear]',e);
    toast('No se pudo crear la campaña: '+(e.message||''),'terr');
    var b=document.getElementById('_liqCrear'); if(b){b.disabled=false;b.textContent='Reintentar';}
  });
}

function _repCargarBajoRend(){
  var UMBRAL = 30; // días para considerar "dormido" (los más nuevos quedan en gracia)
  Promise.all([
    apiGetAll("productos", "select=id,nombre,empresa,ml,activo,oculto,costo_ind,costo_log,costo_ars,stock_actual,created_at,ultimo_ingreso_at,reingreso_at,gan_usd_may,gan_usd_med,precio_may_ars,precio_med_ars,precio_min_ars,precio_ml,precio_decan&limit=6000").catch(function(){return [];}),
    _repVentasConCombos(apiGetAll("ventas", "select=producto_id,producto_nombre,cantidad,total,costo_unit,segmento,created_at,combo_id&estado=in.(confirmada,archivada_periodo)&limit=20000")).catch(function(){return [];}),
    apiGet("combos", "select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000").catch(function(){return [];})
  ]).then(function(data){
    var productos = data[0]||[], ventas = data[1]||[], combos = data[2]||[];
    var cf = _repCostoFactory(productos, combos), cotiz = cf.cotiz;
    var mapCP={}; productos.forEach(function(p){ mapCP[p.id]=cf.costoFrasco(p); });
    function _costoU(v){ return cf.costoUnit(v); }

    // Agregar por producto: última venta + margen REAL (costo por segmento, sin ventas de $0)
    var agg = {};
    ventas.forEach(function(v){
      var _pr=cf.producto(v); var pid=(_pr&&_pr.id)||v.producto_id; if(!pid) return;
      if(!agg[pid]) agg[pid]={ultima:null, unid:0, factM:0, costoM:0, unidM:0};
      var a=agg[pid];
      if(!a.ultima || v.created_at>a.ultima) a.ultima=v.created_at;
      var q=parseInt(v.cantidad)||0, t=parseFloat(v.total)||0;
      a.unid += q;
      if(t>0){ a.factM += t; a.unidM += q; a.costoM += _costoU(v)*q; } // solo ventas reales, costo según segmento
    });

    var hoy = Date.now();
    var dormidos=[], bajoMargen=[];
    var kActivos=0, kNunca=0, kQuietos=0, kNuevos=0, plataInmov=0, plataNuevos=0;
    var porMarca = {};

    productos.forEach(function(p){
      if(!p.activo || p.oculto) return;
      kActivos++;
      var a = agg[p.id] || {ultima:null, unid:0, factM:0, costoM:0, unidM:0};
      var stock = parseInt(p.stock_actual)||0;
      var costoFull = mapCP[p.id]||0;
      var inmov = stock>0 ? stock*costoFull : 0;
      var marca = p.empresa || "Sin marca";
      var ultimaV = a.ultima ? new Date(a.ultima).getTime() : 0;
      var ingreso = Math.max(
        p.ultimo_ingreso_at ? new Date(p.ultimo_ingreso_at).getTime() : 0,
        p.reingreso_at ? new Date(p.reingreso_at).getTime() : 0,
        p.created_at ? new Date(p.created_at).getTime() : 0
      );
      var fechaRef = Math.max(ultimaV, ingreso);
      var dias = fechaRef>0 ? Math.floor((hoy - fechaRef)/86400000) : 999999;
      var nunca = !a.ultima;

      if(dias < UMBRAL){
        if(nunca && stock>0){ kNuevos++; plataNuevos += inmov; }
      } else if(stock>0){
        // 2026-12-05 (auditoría): sin stock no hay nada "dormido" (antes los agotados viejos llenaban los primeros lugares)
        if(nunca) kNunca++;
        kQuietos++;
        dormidos.push({ id:p.id, nombre:p.nombre, marca:marca, ml:p.ml, dias:dias, nunca:nunca, ultima:a.ultima, stock:stock, inmov:inmov, unidHist:a.unid });
        if(stock>0){ plataInmov += inmov; if(!porMarca[marca]) porMarca[marca]={inmov:0, count:0}; porMarca[marca].inmov += inmov; porMarca[marca].count++; }
      }

      // Bajo margen: usa calcP() del sistema — misma fórmula EXACTA que Stock y precios
      if(a.unid>=3 && typeof calcP==="function"){
        var pr=calcP(p);
        if(pr && pr.pm>0 && pr.ct>0){
          var costoArs=pr.ct*cotiz;
          bajoMargen.push({ nombre:_prodMl(p), unid:a.unid, precioMay:pr.pm, ganU:pr.pm-costoArs, margen:pr.rM });
        }
      }
    });

    dormidos.sort(function(a,b){ if(a.dias!==b.dias) return b.dias-a.dias; return b.inmov-a.inmov; });
    bajoMargen.sort(function(a,b){ return a.margen-b.margen; });
    var marcasFren = Object.keys(porMarca).map(function(k){return {marca:k, inmov:porMarca[k].inmov, count:porMarca[k].count};}).sort(function(a,b){return b.inmov-a.inmov;}).slice(0,6);

    window._repBajoRendData = { dormidos:dormidos };

    var h="";
    h += _repHeaderSeccion("🐌 Bajo rendimiento", "bajorend");
    h += "<div style='font-size:.7rem;color:var(--tx3);margin-bottom:.8rem;padding:.5rem .7rem;background:var(--sur2);border-radius:7px'>🎯 Dónde <b>no</b> conviene poner plata. La quietud se mide desde el <b>último movimiento real</b> (última venta o último ingreso de stock), así los recién llegados <b>no</b> cuentan como problema. Los márgenes usan el costo real según el tipo de venta (frasco, decant o combo).</div>";

    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.6rem;margin-bottom:1rem'>";
    h += _repPanoKpi("📦 Productos activos", kActivos.toLocaleString("es-AR"), "var(--tx)");
    h += _repPanoKpi("🔴 Nunca vendidos", kNunca.toLocaleString("es-AR"), "#e0655a", "+30 días en stock, sin 1 venta");
    h += _repPanoKpi("😴 Dormidos (+30 días)", kQuietos.toLocaleString("es-AR"), "#e0b43c", "sin moverse hace +1 mes");
    h += _repPanoKpi("💸 Plata inmovilizada", fmt(plataInmov), "#e0655a", "en stock que no rota");
    h += "</div>";
    if(kNuevos>0){
      h += "<div style='font-size:.7rem;color:var(--tx3);margin-bottom:1rem;padding:.5rem .7rem;background:rgba(76,175,130,.08);border:1px solid rgba(76,175,130,.25);border-radius:7px'>🌱 <b>"+kNuevos+" producto"+(kNuevos===1?"":"s")+" nuevo"+(kNuevos===1?"":"s")+"</b> (ingresaron hace menos de "+UMBRAL+" días y aún no vendieron): "+fmt(plataNuevos)+" en stock. <b>No</b> los cuento como problema todavía — dales tiempo.</div>";
    }

    // ── Stock dormido ──
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='display:flex;flex-wrap:wrap;gap:.6rem;justify-content:space-between;align-items:center;margin-bottom:.8rem'>";
    h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx)'>😴 Stock dormido — candidatos a promoción</div>";
    h += "<button class='btn btn-g' onclick='_repExportDormidos()' style='font-size:.7rem'>⬇ Exportar Excel</button>";
    h += "</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.7rem'>Ordenados del que hace <b>más tiempo</b> no se mueve. Arriba, los más urgentes para largar en oferta.</div>";
    if(!dormidos.length){
      h += "<div style='text-align:center;color:var(--green);padding:1.5rem;font-size:.82rem'>✅ ¡Todo lo que ya tuvo su tiempo rota! No hay dormidos.</div>";
    } else {
      h += "<div style='overflow-x:auto'><table style='width:100%;font-size:.74rem;border-collapse:collapse'>";
      h += "<thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.64rem;text-transform:uppercase'>";
      h += "<th style='padding:.45rem'>#</th><th>Producto</th><th>Marca</th><th>Quieto</th><th>Estado</th><th style='text-align:right'>Stock</th><th style='text-align:right'>Plata parada</th>";
      h += "</tr></thead><tbody>";
      dormidos.slice(0,40).forEach(function(it,i){
        h += "<tr style='border-bottom:1px solid var(--bd)'>";
        h += "<td style='padding:.4rem .45rem;color:var(--tx3);font-weight:700'>"+(i+1)+"</td>";
        h += "<td style='color:var(--tx);max-width:220px'>"+_admEsc(it.nombre)+(it.ml?" <span style='color:var(--tx3);font-size:.66rem'>"+it.ml+"ml</span>":"")+"</td>";
        h += "<td style='color:var(--tx2)'>"+_admEsc(it.marca)+"</td>";
        h += "<td style='color:var(--tx3)'>"+_repFmtDiasQuieto(it.dias)+"</td>";
        h += "<td>"+_repCritBadge(it.dias, it.nunca)+"</td>";
        h += "<td style='text-align:right;color:"+(it.stock>0?"var(--tx)":"var(--tx3)")+";font-weight:600'>"+it.stock+"</td>";
        h += "<td style='text-align:right;color:"+(it.inmov>0?"#e0655a":"var(--tx3)")+";font-weight:700'>"+(it.inmov>0?fmt(it.inmov):"—")+"</td>";
        h += "</tr>";
      });
      h += "</tbody></table></div>";
      if(dormidos.length>40) h += "<div style='text-align:center;padding:.6rem;color:var(--tx3);font-size:.7rem'>Mostrando 40 de "+dormidos.length+" dormidos. Exportá a Excel para ver todos.</div>";
    }
    h += "</div>";

    // ── Marcas frenadas ──
    if(marcasFren.length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.3rem'>🏷️ Marcas con más plata frenada</div>";
      h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.8rem'>Plata inmovilizada en stock dormido, por marca.</div>";
      var maxM = marcasFren[0].inmov||1;
      marcasFren.forEach(function(mk){
        var pct=Math.max(3, mk.inmov/maxM*100);
        h += "<div style='margin-bottom:.6rem'>";
        h += "<div style='display:flex;justify-content:space-between;font-size:.73rem;margin-bottom:.2rem'><span style='color:var(--tx)'>"+_admEsc(mk.marca)+" <span style='color:var(--tx3);font-size:.64rem'>("+mk.count+" prod.)</span></span><span style='color:#e0655a;font-weight:700'>"+fmt(mk.inmov)+"</span></div>";
        h += "<div style='height:8px;background:var(--sur2);border-radius:5px;overflow:hidden'><div style='height:100%;width:"+pct.toFixed(1)+"%;background:linear-gradient(90deg,#e0655a,#c9963a);border-radius:5px'></div></div>";
        h += "</div>";
      });
      h += "</div>";
    }

    // ── Bajo margen (corregido) ──
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.3rem'>📉 Rotan pero dejan poca plata</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.8rem'>Productos que rotan (3+ ventas), ordenados por el <b>margen mayorista más bajo</b> — el precio al que le vendés a revendedores. Es el mismo margen que ves en <b>Stock y precios</b>. En rojo, los configurados a pérdida.</div>";
    if(!bajoMargen.length){
      h += "<div style='text-align:center;color:var(--tx3);padding:1.2rem;font-size:.8rem;font-style:italic'>Sin datos suficientes</div>";
    } else {
      h += "<div style='overflow-x:auto'><table style='width:100%;font-size:.74rem;border-collapse:collapse'>";
      h += "<thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.64rem;text-transform:uppercase'>";
      h += "<th style='padding:.45rem'>Producto</th><th style='text-align:right'>Vendidos</th><th style='text-align:right'>Precio may.</th><th style='text-align:right'>Ganás c/u</th><th style='text-align:right'>Margen may.</th>";
      h += "</tr></thead><tbody>";
      bajoMargen.slice(0,12).forEach(function(it){
        var neg = it.margen<0;
        h += "<tr style='border-bottom:1px solid var(--bd)"+(neg?";background:rgba(224,101,90,.06)":"")+"'>";
        h += "<td style='padding:.4rem .45rem;color:var(--tx);max-width:240px'>"+_admEsc(it.nombre)+"</td>";
        h += "<td style='text-align:right;color:var(--tx2)'>"+it.unid+"</td>";
        h += "<td style='text-align:right;color:var(--tx2)'>"+fmt(it.precioMay)+"</td>";
        h += "<td style='text-align:right;color:"+(neg?"#e0655a":"var(--green)")+";font-weight:600'>"+fmt(it.ganU)+"</td>";
        h += "<td style='text-align:right;font-weight:700;color:"+(neg?"#e0655a":it.margen<20?"#e0b43c":"var(--green)")+"'>"+it.margen.toFixed(0)+"%</td>";
        h += "</tr>";
      });
      h += "</tbody></table></div>";
    }
    h += "</div>";

    var el=document.getElementById("_repContenido"); if(el) el.innerHTML=h;
  }).catch(function(e){
    console.error("[belle] _repCargarBajoRend error:", e);
    var el=document.getElementById("_repContenido");
    if(el) el.innerHTML="<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar el análisis de bajo rendimiento</div>";
  });
}

function _repExportDormidos(){
  var d = window._repBajoRendData; if(!d || !d.dormidos) return;
  var rows = [["Producto","Marca","ML","Quieto (dias)","Nunca vendido","Ultima venta","Stock","Plata inmovilizada ARS","Unidades vendidas historico"]];
  d.dormidos.forEach(function(it){
    rows.push([
      it.nombre, it.marca, it.ml||"",
      it.dias>=999999?"s/d":it.dias,
      it.nunca?"SI":"no",
      it.ultima ? new Date(it.ultima).toLocaleDateString("es-AR") : "nunca",
      it.stock, Math.round(it.inmov), it.unidHist
    ]);
  });
  _repDescargarCSV("Belle_stock_dormido", rows);
}

// SECCIÓN: RENTABILIDAD (la joya de la corona)
// Calcula: facturación, costos productos, gastos operativos,
//          ganancia bruta, ganancia neta, márgenes, ticket promedio
// Compara: período actual vs anterior, detalle por vendedor, top productos por margen
// ════════════════════════════════════════════════════════════════════
function _repCargarRentabilidad(){
  var r = _repCalcRango(window._repPeriodo);
  // período anterior de calendario; si el actual está en curso, se compara contra el mismo tramo
  var cmp = _repComparativa(window._repPeriodo);
  var rAnt = { desde: cmp.rAnt.desde, hasta: cmp.hastaTramo };

  var estadosV = _REP_ESTADOS_V;

  Promise.all([
    // Ventas del período
    apiGetAll("ventas", "select=*&"+estadosV+"&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=5000").catch(function(){return [];}),
    // Ventas del período anterior (mismo tamaño)
    apiGetAll("ventas", "select=producto_id,producto_nombre,cantidad,total,costo_unit,vendedor_id,segmento,nro_orden,id,combo_id&"+estadosV+"&created_at=gte."+rAnt.desde.toISOString()+"&created_at=lt."+rAnt.hasta.toISOString()+"&limit=5000").catch(function(){return [];}),
    // Gastos aprobados del período
    _repGastos("&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()).catch(function(){return [];}),
    // Gastos del anterior
    _repGastos("&created_at=gte."+rAnt.desde.toISOString()+"&created_at=lt."+rAnt.hasta.toISOString()).catch(function(){return [];}),
    // Productos (necesario para costos si prods global no está cargado)
    _repProdsCosto(),
    // Ventas transferidas del período (items es JSON array)
    apiGetAll("ventas_transferidas", "select=id,creada_por,asignada_a,items,total,estado,created_at&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=5000").catch(function(){return [];}),
    // Combos con sus items (para calcular costo de combos vendidos)
    apiGet("combos", "select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000").catch(function(){return [];}),
    // 💵 Pagos registrados de pedidos cobrados por partes: cuentan el día que entran (ver _repCaja)
    _repObtenerAplicaciones(),
    // pedidos transferidos entre vendedores (para el desglose Propias / Web / Transferidas)
    _repPedidosTransferidos(),
    // 🚫 incobrables (2026-12-12): mercadería que se llevó un cliente y no se pudo cobrar. Si la tabla no está, lista vacía.
    apiGetAll("incobrables", "select=id,pedido_id,nro_orden,cliente_id,cliente_nombre,total,cobrado,monto,items,motivo,created_at&order=created_at.desc,id.desc&limit=2000").catch(function(){return [];})
  ]).then(function(data){
    var _transf = data[8] || {};
    var _incLista = Array.isArray(data[9]) ? data[9] : [];
    var vActual = data[0] || [];
    var vAnterior = data[1] || [];
    var gActual = data[2] || [];
    var gAnterior = data[3] || [];
    var productos = data[4] || [];
    var transferidasOriginales = data[5] || [];
    var combos = data[6] || [];
    var apps = data[7] || [];
    // Costo unificado con Stock y precios (calcP): u$d redondeado hacia arriba × cotización.
    // Decan = 5 ml sobre los ml reales del frasco + perfumero vacío; combo = suma de componentes.
    var cf = _repCostoFactory(productos, combos), cotiz = cf.cotiz;
    function _costoUnitItem(v){ return cf.costoUnit(v); }
    // 💵 caja: la plata cuenta el día que entra (pagos a cuenta incluidos, sin contar dos veces al saldar)
    // 2026-09-25: criterio de CAJA (pedido del dueño): cada pago cuenta el día que entra, con costo proporcional;
    // la venta final cuenta solo por lo que faltaba. Nada se cuenta dos veces.
    var caja = _repCaja(apps, vActual, r, cf), cajaAnt = _repCaja(apps, vAnterior, rAnt, cf);

    // Helpers para normalizar segmentos (usados también en export Excel)
    // (Las funciones _normalizarSegmento y _labelSegmento están definidas globalmente más abajo)

    // ── Cálculos del período actual ──
    function calcMetricas(ventas, gastos, cj, rg){
      var fact = 0, costo = 0, unidades = 0;
      var porSeg = {};
      var porVendedor = {};
      var porProducto = {};
      (cj ? cj.todo : ventas).forEach(function(v){
        var t = cj ? cj.fact(v) : (parseFloat(v.total)||0);
        var _esCuota = String(v.segmento||"").toLowerCase()==="financiacion" || String(v.segmento||"").toLowerCase()==="envio";   // una cuota (o el cobro de un envío) no es una unidad vendida
        var qty = (v._extra || _esCuota) ? 0 : (parseInt(v.cantidad)||0);
        var costoUnit = v._extra ? 0 : _costoUnitItem(v);
        var costoLinea = cj ? cj.costo(v, costoUnit) : costoUnit * qty;
        fact += t;
        costo += costoLinea;
        unidades += qty;
        // Por segmento (NORMALIZADO: pm/x10/mayorista al mismo grupo, etc)
        var seg = _normalizarSegmento(v.segmento);
        if(!porSeg[seg]) porSeg[seg] = { fact:0, costo:0, unid:0, ventas:0, productos:{} };
        porSeg[seg].fact += t;
        porSeg[seg].costo += costoLinea;
        porSeg[seg].unid += qty;
        if(!v._extra) porSeg[seg].ventas += 1;
        if(v.producto_nombre && !v._extra)porSeg[seg].productos[v.producto_nombre]=true;
        // Por vendedor — separado por origen
        var vid = v.vendedor_id || 0;
        if(!porVendedor[vid]) porVendedor[vid] = { fact:0, costo:0, unid:0, ventas:0,
          // Subdesgloses por origen
          factPropias:0, costoPropias:0, unidPropias:0,
          factWeb:0, costoWeb:0, unidWeb:0,
          factTransf:0, costoTransf:0, unidTransf:0
        };
        porVendedor[vid].fact += t;
        porVendedor[vid].costo += costoLinea;
        porVendedor[vid].unid += qty;
        porVendedor[vid].ventas++;
        // Clasificar por canal (según el pedido, no según ventas.origen: ver _repCanalVenta)
        var origen = _repCanalVenta(v, _transf);
        if(origen === "web"){
          porVendedor[vid].factWeb += t;
          porVendedor[vid].costoWeb += costoLinea;
          porVendedor[vid].unidWeb += qty;
        } else if(origen === "transf"){
          porVendedor[vid].factTransf += t;
          porVendedor[vid].costoTransf += costoLinea;
          porVendedor[vid].unidTransf += qty;
        } else {
          porVendedor[vid].factPropias += t;
          porVendedor[vid].costoPropias += costoLinea;
          porVendedor[vid].unidPropias += qty;
        }
        // Por producto
        var pid = v.producto_id || 0;
        if(pid){
          if(!porProducto[pid]){
            porProducto[pid] = { id: pid, nombre: v.producto_nombre || ("ID "+pid), fact:0, costo:0, unid:0 };
          }
          // 2026-11-21: por producto va lo VENDIDO (línea completa) y su costo completo, no el criterio de caja:
          // en un pedido pagado por cuenta corriente el producto quedaba con unidades y $0.
          porProducto[pid].fact += (parseFloat(v.total)||0);
          porProducto[pid].costo += costoUnit * qty;
          porProducto[pid].unid += qty;
        }
      });
      var gasto = (gastos||[]).reduce(function(s,g){return s+(parseFloat(g.monto)||0);}, 0);
      // 2026-11-21: devoluciones bajan lo cobrado (y el costo si volvió al stock); retiros de socios quedan aparte
      var ap = _repAparte(rg, cf.costoUnit);
      fact -= ap.devol; costo -= ap.devolCosto;
      var tk = _repTicket(ventas);
      var sinCostoN = 0, sinCostoFact = 0; ventas.forEach(function(v){ if(cf.sinCosto(v) && (parseFloat(v.total)||0)>0){ sinCostoN++; sinCostoFact += parseFloat(v.total)||0; } });
      var ganBruta = fact - costo;
      var ganNeta = fact - costo - gasto - ap.retiros;   // capital de socios (sueldos) también es gasto
      var margenBruto = fact > 0 ? (ganBruta/fact*100) : 0;
      var margenNeto = fact > 0 ? (ganNeta/fact*100) : 0;
      // Asegurar que David, Facu y Marcela aparezcan en porVendedor aunque no tengan ventas
      [1, 2, 3].forEach(function(vid){
        if(!porVendedor[vid]) porVendedor[vid] = { fact:0, costo:0, unid:0, ventas:0,
          factPropias:0, costoPropias:0, unidPropias:0,
          factWeb:0, costoWeb:0, unidWeb:0,
          factTransf:0, costoTransf:0, unidTransf:0
        };
      });
      return {
        fact: fact, costo: costo, gasto: gasto,
        devol: ap.devol, devolCosto: ap.devolCosto, nDev: ap.nDev, retiros: ap.retiros, nRet: ap.nRet,
        unidades: unidades,
        ganBruta: ganBruta, ganNeta: ganNeta,
        margenBruto: margenBruto, margenNeto: margenNeto,
        ticketProm: tk.ticket, pedidos: tk.pedidos, precioUnid: tk.porUnidad,
        sinCostoN: sinCostoN, sinCostoFact: sinCostoFact,
        porSeg: porSeg, porVendedor: porVendedor, porProducto: porProducto
      };
    }

    var m = calcMetricas(vActual, gActual, caja, r);
    var mAnt = calcMetricas(vAnterior, gAnterior, cajaAnt, rAnt);
    var inc = null;
    try{ if(typeof _repIncobrables === "function") inc = _repIncobrables(_incLista, r, cf.costoUnit); }catch(e){ console.error("[rep incobrables]", e); inc = null; }

    // Detalle de gastos por categoría (concepto)
    var gastosPorConcepto = {};
    gActual.forEach(function(g){
      var cat = _repGastoCat(g);
      if(!gastosPorConcepto[cat]) gastosPorConcepto[cat] = { total:0, count:0 };
      gastosPorConcepto[cat].total += parseFloat(g.monto)||0;
      gastosPorConcepto[cat].count++;
    });

    // Top productos por ganancia (margen absoluto)
    var topProdsPorMargen = Object.values(m.porProducto).map(function(p){
      var ganancia = p.fact - p.costo;
      var margenPct = p.fact > 0 ? (ganancia/p.fact*100) : 0;
      return Object.assign({}, p, { ganancia: ganancia, margenPct: margenPct });
    }).sort(function(a,b){return b.ganancia - a.ganancia;}).slice(0, 15);

    // Helper delta
    function deltaTxt(actual, anterior, subirEsMalo){
      if(!anterior || anterior === 0){
        return actual > 0 ? "<span style='color:var(--tx3);font-size:.62rem;margin-top:.15rem;display:block'>Sin comparativa (el período anterior no tiene datos)</span>" : "";
      }
      var diff = actual - anterior;
      var pct = Math.abs(diff/anterior*100);
      var pos = diff >= 0;
      var clr = (subirEsMalo ? !pos : pos) ? "var(--green)" : "var(--red)";   // en gastos y capital, que suba es malo
      var arrow = pos ? "▲" : "▼";
      return "<div style='font-size:.62rem;color:"+clr+";margin-top:.15rem'>"+arrow+" "+pct.toFixed(1)+"% <span style='color:var(--tx3)'>"+cmp.etiqueta+" · antes "+fmt(anterior)+"</span></div>";
    }

    var h = "";
    h += _repHeaderSeccion("💎 Rentabilidad", "rentabilidad");
    h += _repGlosarioBases();
    h += (function(){
      var s1=_repSerieTiempo(caja.todo, r, function(v){return caja.fact(v);});
      var s2=_repSerieTiempo(caja.todo, r, function(v){return caja.fact(v)-caja.costo(v, v._extra?0:_costoUnitItem(v));});
      return _repBloqueEvol("📈 Evolución de lo cobrado y la ganancia","Cómo se movieron dentro del período elegido.", s1.labels, [{nombre:"Cobrado",color:"#c9963a",datos:s1.datos},{nombre:"Ganancia",color:"#4caf82",datos:s2.datos}]);
    })();
    h += "<div style='font-size:.7rem;color:var(--tx3);margin-bottom:.8rem;padding:.5rem .7rem;background:var(--sur2);border-radius:7px'>📐 Cotización USD usada: <b style='color:var(--acc)'>$"+cotiz+"</b> · Costo = el del día de cada venta (queda guardado en la venta); la cotización se usa solo para las ventas viejas sin costo guardado · decan = 5 ml del frasco + perfumero · combo = sus componentes"+(cmp.enCurso?" · Comparativa: "+cmp.etiqueta+" ("+_repFmtRangoCorto({desde:rAnt.desde,hasta:rAnt.hasta})+")":" · Comparativa: "+_repFmtRangoCorto(rAnt))+"</div>";
    if(m.sinCostoN>0) h += _repAlerta("yel","📋","Hay "+m.sinCostoN+" venta"+(m.sinCostoN===1?"":"s")+" por "+fmt(m.sinCostoFact)+" sin costo cargado","Esos productos no tienen costo en la ficha (o no se pudo identificar el producto), así que su ganancia figura al 100%. Cargales el costo en Stock y Precios.")+"<div style='height:.8rem'></div>";

    // ── Resumen ejecutivo (KPIs grandes con delta) ──
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.7rem;margin-bottom:1rem'>";

    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.85rem 1rem'>";
    h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>💵 Cobrado en el período (caja)</div>";
    h += "<div style='font-size:1.4rem;font-weight:800;color:var(--green);line-height:1.1'>"+fmt(m.fact)+"</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.15rem'>"+m.unidades+" unidades entregadas · "+m.pedidos+" pedidos · ticket "+fmt(Math.round(m.ticketProm))+" por pedido</div>";
    h += deltaTxt(m.fact, mAnt.fact);
    h += _repNotaCaja(caja, fmt);
    h += "</div>";

    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.85rem 1rem'>";
    h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>📦 Costo productos</div>";
    h += "<div style='font-size:1.4rem;font-weight:800;color:var(--red);line-height:1.1'>"+fmt(m.costo)+"</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.15rem'>"+(m.fact>0?(m.costo/m.fact*100).toFixed(1):"0")+"% de facturación</div>";
    h += "</div>";

    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.85rem 1rem'>";
    h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>💸 Gastos operativos</div>";
    h += "<div style='font-size:1.4rem;font-weight:800;color:var(--red);line-height:1.1'>"+fmt(m.gasto)+"</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.15rem'>"+gActual.length+" gasto"+(gActual.length===1?"":"s")+" aprobado"+(gActual.length===1?"":"s")+"</div>";
    h += deltaTxt(m.gasto, mAnt.gasto, true);
    h += "</div>";

    var clrBruta = m.ganBruta >= 0 ? "var(--green)" : "var(--red)";
    h += "<div style='background:rgba(76,175,130,.05);border:1px solid rgba(76,175,130,.3);border-radius:10px;padding:.85rem 1rem'>";
    h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>💚 Ganancia BRUTA</div>";
    h += "<div style='font-size:1.4rem;font-weight:800;color:"+clrBruta+";line-height:1.1'>"+fmt(m.ganBruta)+"</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.15rem'>Margen <b>"+m.margenBruto.toFixed(1)+"%</b></div>";
    h += deltaTxt(m.ganBruta, mAnt.ganBruta);
    h += "</div>";

    // 2026-12-05: el capital de socios (sueldo del equipo) resta de la neta pero no tenía tarjeta: a simple vista
    // "bruta − gastos operativos" no daba la neta. Va siempre, aunque sea $0, para que la cuenta cierre a la vista.
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.85rem 1rem'>";
    h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>👥 Capital / sueldos del equipo</div>";
    h += "<div style='font-size:1.4rem;font-weight:800;color:"+(m.retiros>0?"var(--red)":"var(--tx2)")+";line-height:1.1'>"+fmt(m.retiros)+"</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.15rem'>"+(m.nRet?m.nRet+" retiro"+(m.nRet===1?"":"s")+" de capital de socios":"Sin retiros en el período")+" · también resta de la neta</div>";
    h += deltaTxt(m.retiros, mAnt.retiros, true);
    h += "</div>";

    var clrNeta = m.ganNeta >= 0 ? "var(--green)" : "var(--red)";
    h += "<div style='background:"+(m.ganNeta>=0?"rgba(76,175,130,.1)":"rgba(217,72,72,.08)")+";border:1px solid "+(m.ganNeta>=0?"rgba(76,175,130,.4)":"rgba(217,72,72,.4)")+";border-radius:10px;padding:.85rem 1rem'>";
    h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>💎 Ganancia NETA</div>";
    h += "<div style='font-size:1.5rem;font-weight:800;color:"+clrNeta+";line-height:1.1'>"+fmt(m.ganNeta)+"</div>";
    h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.15rem'>Margen <b>"+m.margenNeto.toFixed(1)+"%</b> · bruta − gastos − capital</div>";
    h += deltaTxt(m.ganNeta, mAnt.ganNeta);
    h += "</div>";

    h += "</div>";

    // ── P&L (Estado de resultados) ──
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.7rem'>";
    h += "<div style='font-size:.85rem;font-weight:700'>📊 Estado de Resultados (P&L)</div>";
    h += "<button class='btn btn-g' onclick='_repExportRentabilidad()' style='font-size:.72rem'>⬇ Exportar Excel</button>";
    h += "</div>";

    h += "<div style='font-size:.84rem'>";
    function lineaPL(label, valor, opts){
      opts = opts || {};
      var color = opts.color || "var(--tx)";
      var weight = opts.weight || "500";
      var bg = opts.bg || "transparent";
      var bord = opts.bord || "none";
      var indent = opts.indent ? "padding-left:1.5rem;" : "";
      return "<div style='display:flex;justify-content:space-between;padding:.55rem .8rem;background:"+bg+";border-top:"+bord+";"+indent+"'>"+
        "<span style='color:var(--tx2);font-weight:"+weight+"'>"+label+"</span>"+
        "<span style='color:"+color+";font-weight:"+weight+"'>"+fmt(valor)+"</span>"+
        "</div>";
    }
    h += lineaPL("Cobrado en el período (caja)", m.fact, {color:"var(--green)", weight:"700", bg:"var(--sur2)"});
    h += lineaPL("(−) Costo productos vendidos", -m.costo, {color:"var(--red)", indent:true});
    h += lineaPL("= Ganancia BRUTA", m.ganBruta, {color:clrBruta, weight:"700", bg:"rgba(76,175,130,.05)", bord:"1px solid var(--bd)"});
    h += "<div style='padding:.3rem .8rem;font-size:.7rem;color:var(--tx3);background:var(--sur2)'>Margen bruto: <b>"+m.margenBruto.toFixed(1)+"%</b></div>";
    h += lineaPL("(−) Gastos operativos (envíos, comisiones, nafta, etc)", -m.gasto, {color:"var(--red)", indent:true});
    if(m.retiros>0) h += lineaPL("(−) Capital socios (sueldo del equipo · "+m.nRet+" retiro"+(m.nRet===1?"":"s")+")", -m.retiros, {color:"var(--red)", indent:true});
    h += lineaPL("= Ganancia NETA", m.ganNeta, {color:clrNeta, weight:"800", bg:m.ganNeta>=0?"rgba(76,175,130,.1)":"rgba(217,72,72,.08)", bord:"2px solid "+(m.ganNeta>=0?"var(--green)":"var(--red)")});
    h += "<div style='padding:.3rem .8rem;font-size:.7rem;color:var(--tx3);background:var(--sur2)'>Margen neto: <b>"+m.margenNeto.toFixed(1)+"%</b></div>";
    // 🚫 Incobrables del período, a costo de la mercadería: van en su propio renglón, debajo de la neta
    if(inc && inc.n > 0){
      var _resInc = m.ganNeta - inc.costo, _clrInc = _resInc >= 0 ? "var(--green)" : "var(--red)";
      h += lineaPL("(−) Incobrables (mercadería que no se cobró · "+inc.n+" pedido"+(inc.n===1?"":"s")+", a costo)", -inc.costo, {color:"var(--red)", indent:true});
      h += lineaPL("= Resultado después de incobrables", _resInc, {color:_clrInc, weight:"800", bg:_resInc>=0?"rgba(76,175,130,.1)":"rgba(217,72,72,.08)", bord:"2px solid "+_clrInc});
    }
    if(m.devol>0) h += "<div style='padding:.35rem .8rem;font-size:.7rem;color:var(--tx3);border-top:1px dashed var(--bd)'>↩️ Lo cobrado ya tiene restados <b>"+fmt(m.devol)+"</b> devueltos a clientes ("+m.nDev+")"+(m.devolCosto>0?" y el costo "+fmt(m.devolCosto)+" de lo que volvió al stock":"")+".</div>";
    h += "</div>";
    h += "</div>";

    try{ if(inc && typeof _repIncobrablesHTML === "function") h += _repIncobrablesHTML(inc, m); }catch(e){ console.error("[rep incobrables html]", e); }

    // ── Por segmento ──
    if(Object.keys(m.porSeg).length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>🎯 Rentabilidad por segmento</div>";
      h += "<div style='overflow-x:auto'>";
      h += "<table style='width:100%;font-size:.76rem;border-collapse:collapse'>";
      h += "<thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.66rem;text-transform:uppercase'>";
      h += "<th style='padding:.5rem'>Segmento</th><th>Ventas</th><th>Unid.</th><th>Productos</th><th>Facturación</th><th>Costo</th><th>Ganancia</th><th>Margen</th>";
      h += "</tr></thead><tbody>";
      Object.keys(m.porSeg).sort(function(a,b){return m.porSeg[b].fact - m.porSeg[a].fact;}).forEach(function(seg){
        var d = m.porSeg[seg];
        var ganSeg = d.fact - d.costo;
        var margSeg = d.fact > 0 ? (ganSeg/d.fact*100) : 0;
        var nProds = d.productos ? Object.keys(d.productos).length : 0;
        h += "<tr style='border-bottom:1px solid var(--bd)'>";
        h += "<td style='padding:.45rem .5rem;font-weight:600'>"+_admEsc(_labelSegmento(seg))+"</td>";
        h += "<td>"+(d.ventas||0)+"</td>";
        h += "<td>"+d.unid+"</td>";
        h += "<td style='color:var(--tx3)'>"+nProds+"</td>";
        h += "<td>"+fmt(d.fact)+"</td>";
        h += "<td style='color:var(--red)'>"+fmt(d.costo)+"</td>";
        h += "<td style='font-weight:700;color:"+(ganSeg>=0?"var(--green)":"var(--red)")+"'>"+fmt(ganSeg)+"</td>";
        h += "<td style='font-weight:600;color:"+(margSeg>=30?"var(--green)":margSeg>=15?"var(--yel)":"var(--red)")+"'>"+margSeg.toFixed(1)+"%</td>";
        h += "</tr>";
      });
      h += "</tbody></table></div>";
      // Nota explicativa
      h += "<div style='font-size:.65rem;color:var(--tx3);margin-top:.7rem;padding:.5rem .7rem;background:var(--sur2);border-radius:6px;line-height:1.5'>";
      h += "<b style='color:var(--tx2)'>📖 Glosario:</b> ";
      h += "<b>Mayorista</b> = compras de 10+ unidades · ";
      h += "<b>Mediano</b> = de 3 a 9 · ";
      h += "<b>Minorista</b> = 1 o 2 · ";
      h += "<b>Decan</b> = decantes 5ml · ";
      h += "<b>Combo</b> = packs/promos del catálogo · ";
      h += "<b>Especial</b> = precio acordado/manual · ";
      h += "<b>Precio único</b> = perfumes con precio fijo de pestaña (oferta puntual)";
      h += "</div>";
      h += "</div>";
    }

    // ── Por vendedor (con desglose propias / web / transferidas) ──
    if(Object.keys(m.porVendedor).length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.4rem'>👥 Rentabilidad por vendedor</div>";
      h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.7rem'>📌 Solo se muestran las ventas que cada vendedor COBRÓ. Quien transfiere y no cobra (Marcela, Facu si aplica) tiene su tabla aparte abajo.</div>";
      h += "<div style='overflow-x:auto'>";
      h += "<table style='width:100%;font-size:.74rem;border-collapse:collapse'>";
      h += "<thead>";
      h += "<tr style='border-bottom:2px solid var(--bd);text-align:left;color:var(--tx3);font-size:.62rem;text-transform:uppercase'>";
      h += "<th rowspan='2' style='padding:.5rem;vertical-align:bottom'>Vendedor</th>";
      h += "<th colspan='2' style='text-align:center;border-bottom:1px solid var(--bd);padding-bottom:.3rem'>🛍️ Cargadas por el vendedor</th>";
      h += "<th colspan='2' style='text-align:center;border-bottom:1px solid var(--bd);padding-bottom:.3rem'>🌐 Web (pidió el cliente)</th>";
      h += "<th colspan='2' style='text-align:center;border-bottom:1px solid var(--bd);padding-bottom:.3rem'>↔️ Transferidas (cobradas)</th>";
      h += "<th colspan='3' style='text-align:center;border-bottom:1px solid var(--bd);padding-bottom:.3rem;background:rgba(196,150,90,.05)'>💰 TOTAL</th>";
      h += "</tr>";
      h += "<tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.6rem'>";
      h += "<th style='padding:.3rem .5rem'>Unid.</th><th>Facturación</th>";
      h += "<th>Unid.</th><th>Facturación</th>";
      h += "<th>Unid.</th><th>Facturación</th>";
      h += "<th style='background:rgba(196,150,90,.05)'>Facturación</th>";
      h += "<th style='background:rgba(196,150,90,.05)'>Ganancia</th>";
      h += "<th style='background:rgba(196,150,90,.05)'>Margen</th>";
      h += "</tr></thead><tbody>";
      Object.keys(m.porVendedor).sort(function(a,b){return m.porVendedor[b].fact - m.porVendedor[a].fact;}).forEach(function(vid){
        var d = m.porVendedor[vid];
        var ganV = d.fact - d.costo;
        var margV = d.fact > 0 ? (ganV/d.fact*100) : 0;
        h += "<tr style='border-bottom:1px solid var(--bd)'>";
        h += "<td style='padding:.45rem .5rem;font-weight:600'>"+_repNombreVendedor(parseInt(vid))+"</td>";
        h += "<td>"+d.unidPropias+"</td>";
        h += "<td>"+(d.factPropias>0?fmt(d.factPropias):"<span style='color:var(--tx3)'>—</span>")+"</td>";
        h += "<td>"+d.unidWeb+"</td>";
        h += "<td>"+(d.factWeb>0?fmt(d.factWeb):"<span style='color:var(--tx3)'>—</span>")+"</td>";
        h += "<td>"+d.unidTransf+"</td>";
        h += "<td>"+(d.factTransf>0?fmt(d.factTransf):"<span style='color:var(--tx3)'>—</span>")+"</td>";
        h += "<td style='font-weight:700;background:rgba(196,150,90,.05)'>"+fmt(d.fact)+"</td>";
        h += "<td style='font-weight:700;background:rgba(196,150,90,.05);color:"+(ganV>=0?"var(--green)":"var(--red)")+"'>"+fmt(ganV)+"</td>";
        h += "<td style='font-weight:600;background:rgba(196,150,90,.05);color:"+(margV>=30?"var(--green)":margV>=15?"var(--yel)":"var(--red)")+"'>"+margV.toFixed(1)+"%</td>";
        h += "</tr>";
      });
      h += "</tbody></table></div></div>";
    }

    // ── Sección "Quien transfiere y no cobra" ──
    // Mostramos: cantidad transferida, monto de esas transferencias, comisión generada
    if(transferidasOriginales && transferidasOriginales.length){
      var statsTransf = {};
      transferidasOriginales.forEach(function(t){
        var creador = t.creada_por || "Sin nombre";
        if(!statsTransf[creador]) statsTransf[creador] = {
          totalCantidad: 0, totalMonto: 0, comision: 0, ventas: 0
        };
        statsTransf[creador].ventas++;
        // items es JSON array con cada producto
        var items = [];
        try { items = typeof t.items === "string" ? JSON.parse(t.items) : (t.items||[]); } catch(e){}
        if(Array.isArray(items)){
          items.forEach(function(it){
            statsTransf[creador].totalCantidad += parseInt(it.cantidad || it.qty)||0;
          });
        }
        statsTransf[creador].totalMonto += parseFloat(t.total)||0;
      });
      // Sumar comisiones de gastos_vendedor por persona
      // Marcela = vendedor_id=3, Facu = 2
      var mapNombreVid = { "Marcela": 3, "Facu": 2, "David": 1 };
      gActual.forEach(function(g){
        var nom = (g.concepto||"").toLowerCase();
        if(nom.indexOf("comision marcela") >= 0 && statsTransf["Marcela"]){
          statsTransf["Marcela"].comision += parseFloat(g.monto)||0;
        } else if(nom.indexOf("comision facu") >= 0 && statsTransf["Facu"]){
          statsTransf["Facu"].comision += parseFloat(g.monto)||0;
        }
      });

      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.4rem'>↔️ Vendedores que transfieren (no cobran directo)</div>";
      h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.7rem'>Aportan ventas a David para cobrar y generan comisión por hacerlo</div>";
      h += "<div style='overflow-x:auto'>";
      h += "<table style='width:100%;font-size:.76rem;border-collapse:collapse'>";
      h += "<thead><tr style='border-bottom:2px solid var(--bd);text-align:left;color:var(--tx3);font-size:.62rem;text-transform:uppercase'>";
      h += "<th style='padding:.5rem'>Vendedor</th><th>Ventas creadas</th><th>Unidades</th><th>Facturación generada</th><th>Comisión ganada</th><th>% sobre fact.</th>";
      h += "</tr></thead><tbody>";
      var hayDatos = false;
      Object.keys(statsTransf).sort(function(a,b){return statsTransf[b].totalMonto - statsTransf[a].totalMonto;}).forEach(function(nom){
        var s = statsTransf[nom];
        if(s.ventas === 0) return;
        hayDatos = true;
        var pctCom = s.totalMonto > 0 ? (s.comision/s.totalMonto*100) : 0;
        h += "<tr style='border-bottom:1px solid var(--bd)'>";
        h += "<td style='padding:.45rem .5rem;font-weight:600'>"+_admEsc(nom)+"</td>";
        h += "<td>"+s.ventas+"</td>";
        h += "<td>"+s.totalCantidad+"</td>";
        h += "<td>"+fmt(s.totalMonto)+"</td>";
        h += "<td style='font-weight:700;color:var(--green)'>"+fmt(s.comision)+"</td>";
        h += "<td>"+pctCom.toFixed(1)+"%</td>";
        h += "</tr>";
      });
      if(!hayDatos){
        h += "<tr><td colspan='6' style='padding:.7rem;text-align:center;color:var(--tx3);font-style:italic'>No hubo transferencias en este período</td></tr>";
      }
      h += "</tbody></table></div></div>";
    }

    // ── Top productos por ganancia ──
    if(topProdsPorMargen.length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>🏆 Top 15 productos más rentables (por ganancia $)</div>";
      h += "<div style='overflow-x:auto'>";
      h += "<table style='width:100%;font-size:.76rem;border-collapse:collapse'>";
      h += "<thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.66rem;text-transform:uppercase'>";
      h += "<th style='padding:.5rem'>#</th><th>Producto</th><th>Unid.</th><th>Facturación</th><th>Costo</th><th>Ganancia</th><th>Margen</th>";
      h += "</tr></thead><tbody>";
      topProdsPorMargen.forEach(function(p, i){
        h += "<tr style='border-bottom:1px solid var(--bd)'>";
        h += "<td style='padding:.45rem .5rem;color:var(--tx3)'>"+(i+1)+"</td>";
        h += "<td style='max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'>"+_admEsc(_nomMl(p.nombre,p.id)||"—")+"</td>";
        h += "<td>"+p.unid+"</td>";
        h += "<td>"+fmt(p.fact)+"</td>";
        h += "<td style='color:var(--red)'>"+fmt(p.costo)+"</td>";
        h += "<td style='font-weight:700;color:"+(p.ganancia>=0?"var(--green)":"var(--red)")+"'>"+fmt(p.ganancia)+"</td>";
        h += "<td style='font-weight:600;color:"+(p.margenPct>=30?"var(--green)":p.margenPct>=15?"var(--yel)":"var(--red)")+"'>"+p.margenPct.toFixed(1)+"%</td>";
        h += "</tr>";
      });
      h += "</tbody></table></div></div>";
    }

    // ── Detalle de gastos ──
    if(Object.keys(gastosPorConcepto).length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>💸 Desglose de gastos operativos</div>";
      Object.keys(gastosPorConcepto).sort(function(a,b){return gastosPorConcepto[b].total - gastosPorConcepto[a].total;}).forEach(function(cat){
        var d = gastosPorConcepto[cat];
        var pct = m.gasto > 0 ? (d.total/m.gasto*100) : 0;
        h += "<div style='display:flex;justify-content:space-between;align-items:center;padding:.5rem .75rem;background:var(--sur2);border-radius:7px;margin-bottom:.3rem;font-size:.78rem'>";
        h += "<div><b>"+_admEsc(cat)+"</b> <span style='color:var(--tx3);font-size:.66rem'>· "+d.count+" registro"+(d.count===1?"":"s")+"</span></div>";
        h += "<div style='text-align:right'><div style='font-weight:700;color:var(--red)'>"+fmt(d.total)+"</div><div style='font-size:.62rem;color:var(--tx3)'>"+pct.toFixed(1)+"%</div></div>";
        h += "</div>";
      });
      h += "</div>";
    }

    window._repRentabilidadData = { metricas: m, anterior: mAnt, gastosPorConcepto: gastosPorConcepto, topProductos: topProdsPorMargen, cotizacion: cotiz };

    var el = document.getElementById("_repContenido"); if(el) el.innerHTML = h;
  }).catch(function(e){
    console.error("[belle] _repCargarRentabilidad error:", e);
    var el = document.getElementById("_repContenido");
    if(el) el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar rentabilidad: "+(e.message||e)+"</div>";
  });
}

function _repExportRentabilidad(){
  var d = window._repRentabilidadData; if(!d){toast("Sin datos","twarn"); return;}
  var m = d.metricas;
  var rows = [
    ["RENTABILIDAD — "+_repFmtRango(window._repPeriodo)],
    ["Cotización USD usada", d.cotizacion],
    [],
    ["RESUMEN"],
    ["Concepto","Monto"],
    ["Facturación", m.fact],
    ["Costo productos", -m.costo],
    ["Ganancia bruta", m.ganBruta],
    ["Margen bruto %", m.margenBruto.toFixed(2)+"%"],
    ["Gastos operativos", -m.gasto],
    ["Capital socios (sueldos)", -(m.retiros||0)],
    ["Ganancia neta", m.ganNeta],
    ["Margen neto %", m.margenNeto.toFixed(2)+"%"],
    ["Unidades", m.unidades],
    ["Pedidos", m.pedidos],
    ["Ticket promedio por pedido", m.ticketProm.toFixed(2)],
    ["Precio promedio por unidad", m.precioUnid.toFixed(2)],
    [],
    ["POR SEGMENTO"],
    ["Segmento","Ventas","Unidades","Productos distintos","Facturación","Costo","Ganancia","Margen %"]
  ];
  Object.keys(m.porSeg).forEach(function(seg){
    var s = m.porSeg[seg];
    var gan = s.fact - s.costo;
    var marg = s.fact > 0 ? (gan/s.fact*100).toFixed(2)+"%" : "0%";
    var nProds = s.productos ? Object.keys(s.productos).length : 0;
    rows.push([_labelSegmento(seg), s.ventas||0, s.unid, nProds, s.fact, s.costo, gan, marg]);
  });
  rows.push([], ["POR VENDEDOR"], ["Vendedor","Ventas","Unidades","Facturación","Costo","Ganancia bruta","Margen %"]);
  Object.keys(m.porVendedor).forEach(function(vid){
    var v = m.porVendedor[vid];
    var gan = v.fact - v.costo;
    var marg = v.fact > 0 ? (gan/v.fact*100).toFixed(2)+"%" : "0%";
    rows.push([_repNombreVendedor(parseInt(vid)).replace(/<[^>]+>/g,""), v.ventas, v.unid, v.fact, v.costo, gan, marg]);
  });
  rows.push([], ["TOP PRODUCTOS POR GANANCIA"], ["Producto","Unidades","Facturación","Costo","Ganancia","Margen %"]);
  d.topProductos.forEach(function(p){
    rows.push([_nomMl(p.nombre,p.id), p.unid, p.fact, p.costo, p.ganancia, p.margenPct.toFixed(2)+"%"]);
  });
  rows.push([], ["DESGLOSE DE GASTOS"], ["Categoría","Cantidad","Monto"]);
  Object.keys(d.gastosPorConcepto).forEach(function(cat){
    rows.push([cat, d.gastosPorConcepto[cat].count, d.gastosPorConcepto[cat].total]);
  });
  _repDescargarCSV("rentabilidad", rows);
  toast("Excel descargado","tok");
}

function _repObtenerPeriodoAnterior(){
  // Período anterior de calendario; si el actual está en curso, solo el mismo tramo (días transcurridos)
  var cmp = _repComparativa(window._repPeriodo);
  var desdeAnt = cmp.rAnt.desde, hastaAnt = cmp.hastaTramo;
  var desdeISO = _repDiaKey(desdeAnt), hastaISO = _repDiaKey(hastaAnt);
  // 2026-12-05 (auditoría): con el período en curso el tramo anterior corta a media tarde; los pagos de cuenta corriente de ese
  // día entran si se cargaron antes de esa hora (antes quedaban todos afuera). Y las devoluciones se restan, igual que en el actual.
  var _parcial = (hastaAnt.getHours()+hastaAnt.getMinutes()+hastaAnt.getSeconds()+hastaAnt.getMilliseconds())>0, _hT = hastaAnt.getTime();
  return Promise.all([
    apiGetAll("cc_pagos", "select=id,monto,fecha,created_at&fecha=gte."+desdeISO+"&fecha="+(_parcial?"lte":"lt")+"."+hastaISO+"&limit=5000").then(function(rows){
      return (rows||[]).filter(function(p){ if(!_parcial || p.fecha!==hastaISO) return true; var t=p.created_at?new Date(p.created_at).getTime():0; return !(t && t>=_hT && _repDiaKey(new Date(t))===p.fecha); });
    }).catch(function(){return [];}),
    apiGetAll("ventas", "select=id,total,nro_orden,combo_id&"+_REP_ESTADOS_V+"&forma_cobro=neq.pendiente&created_at=gte."+desdeAnt.toISOString()+"&created_at=lt."+hastaAnt.toISOString()+"&limit=5000").catch(function(){return [];}),
    _repObtenerAplicaciones(),
    _repGastos("&created_at=gte."+desdeAnt.toISOString()+"&created_at=lt."+hastaAnt.toISOString()).catch(function(){return [];})
  ]).then(function(res){
    var t1 = (res[0]||[]).reduce(function(s,p){return s+(parseFloat(p.monto)||0);}, 0);
    var t2 = _repCaja(res[2]||[], res[1]||[], null, null).ventasNeto().reduce(function(s,v){return s+(parseFloat(v.total)||0);}, 0);
    var dev = _repAparte({desde:desdeAnt, hasta:hastaAnt}).devol || 0;
    return { totalIngresos: t1 + t2 - dev, desde: desdeAnt, hasta: hastaAnt };
  });
}

// ════════════════════════════════════════════════════════════════════
// SECCIÓN 2: POR VENDEDOR
// ════════════════════════════════════════════════════════════════════
function _repCargarVendedores(){
  var r = _repCalcRango(window._repPeriodo);
  var desdeISO = r.desde.toISOString();
  var hastaISO = r.hasta.toISOString();

  Promise.all([
    _repObtenerCobrosPeriodo(),
    // Gastos SIN APROBAR (2026-12-05, auditoría): esto se llamaba "comisiones pendientes" pero traía cualquier gasto con
    // aprobado=false de toda la historia, incluso los RECHAZADOS. Las comisiones nacen aprobadas, así que nunca eran comisiones.
    // Ahora: solo lo que de verdad espera aprobación (sin motivo de rechazo), con su nombre real.
    apiGetAll("gastos_vendedor", "select=*&aprobado=is.false&motivo_rechazo=is.null&order=created_at.desc,id.desc&limit=2000").catch(function(){return [];}),
    // Lista de vendedores
    apiGet("vendedores", "select=*&order=id.asc&limit=200").catch(function(){return [];}),
    // TODOS los pedidos transferidos en el período (no necesariamente cobrados)
    // Filtramos por transferida_at en el rango del período
    apiGetAll("pedidos_catalogo",
      "select=id,nro_orden,total,vendedor_id,transferida_por_id,transferida_at,estado,confirmado_cobro"+
      "&transferida_por_id=not.is.null"+
      "&estado=neq.cancelado"+
      "&transferida_at=gte."+desdeISO+
      "&transferida_at=lt."+hastaISO+
      "&order=transferida_at.desc&limit=5000"
    ).catch(function(){return [];})
  ]).then(function(data){
    var cobros = data[0]; var comisPendientes = data[1]; var vendedores = data[2];
    var transferencias = data[3] || [];

    // Mapa de vendedores desde BD (sin hardcoded fallbacks — los nombres vienen de la BD)
    var mapVendedores = {};
    vendedores.forEach(function(v){ mapVendedores[v.id] = v; });

    // Sumar cobros por vendedor (cc_pagos + ventas)
    var statsPorVendedor = {};
    function inicializar(vid){
      if(!statsPorVendedor[vid]){
        statsPorVendedor[vid] = { id: vid, nombre: (mapVendedores[vid]||{}).nombre || ("ID "+vid),
          cobrosCC: 0, montoCC: 0, ventas: 0, montoVentas: 0,
          comisionPendiente: 0,
          // ── TRAZABILIDAD DE TRANSFERENCIAS ──
          transfirio: { todos: 0, cobrados: 0, montoTodos: 0, montoCobrados: 0, aQuien: {} },
          recibio:    { todos: 0, cobrados: 0, montoTodos: 0, montoCobrados: 0, deQuien: {} }
        };
      }
    }
    (cobros.ccPagos||[]).forEach(function(p){
      var vid = p.vendedor_id; if(!vid) vid = 0;
      inicializar(vid);
      statsPorVendedor[vid].cobrosCC++;
      statsPorVendedor[vid].montoCC += parseFloat(p.monto)||0;
    });
    (cobros.ventas||[]).forEach(function(v){
      var vid = v.vendedor_id; if(!vid) vid = 0;
      inicializar(vid);
      statsPorVendedor[vid].ventas++;
      statsPorVendedor[vid].montoVentas += parseFloat(v.total)||0;
    });
    // Comisiones pendientes
    (comisPendientes||[]).forEach(function(g){
      var vid = g.vendedor_id; if(!vid) return;
      inicializar(vid);
      statsPorVendedor[vid].comisionPendiente += parseFloat(g.monto)||0;
    });

    // ── TRANSFERENCIAS: agrupar por vendedor que transfirió y por vendedor que recibió ──
    transferencias.forEach(function(p){
      var de = p.transferida_por_id;
      var a = p.vendedor_id; // vendedor actual = quien recibió
      if(!de || !a) return;
      var monto = parseFloat(p.total)||0;
      var cobrado = (p.estado === 'cobrado' || p.confirmado_cobro === true);

      // Stats del que TRANSFIRIÓ
      inicializar(de);
      statsPorVendedor[de].transfirio.todos++;
      statsPorVendedor[de].transfirio.montoTodos += monto;
      if(cobrado){
        statsPorVendedor[de].transfirio.cobrados++;
        statsPorVendedor[de].transfirio.montoCobrados += monto;
      }
      // Desglose: a quién transfirió
      var nA = (mapVendedores[a]||{}).nombre || ("V#"+a);
      if(!statsPorVendedor[de].transfirio.aQuien[nA]){
        statsPorVendedor[de].transfirio.aQuien[nA] = {todos:0, cobrados:0, montoTodos:0, montoCobrados:0};
      }
      statsPorVendedor[de].transfirio.aQuien[nA].todos++;
      statsPorVendedor[de].transfirio.aQuien[nA].montoTodos += monto;
      if(cobrado){
        statsPorVendedor[de].transfirio.aQuien[nA].cobrados++;
        statsPorVendedor[de].transfirio.aQuien[nA].montoCobrados += monto;
      }

      // Stats del que RECIBIÓ
      inicializar(a);
      statsPorVendedor[a].recibio.todos++;
      statsPorVendedor[a].recibio.montoTodos += monto;
      if(cobrado){
        statsPorVendedor[a].recibio.cobrados++;
        statsPorVendedor[a].recibio.montoCobrados += monto;
      }
      // Desglose: de quién recibió
      var nDe = (mapVendedores[de]||{}).nombre || ("V#"+de);
      if(!statsPorVendedor[a].recibio.deQuien[nDe]){
        statsPorVendedor[a].recibio.deQuien[nDe] = {todos:0, cobrados:0, montoTodos:0, montoCobrados:0};
      }
      statsPorVendedor[a].recibio.deQuien[nDe].todos++;
      statsPorVendedor[a].recibio.deQuien[nDe].montoTodos += monto;
      if(cobrado){
        statsPorVendedor[a].recibio.deQuien[nDe].cobrados++;
        statsPorVendedor[a].recibio.deQuien[nDe].montoCobrados += monto;
      }
    });

    var lista = Object.values(statsPorVendedor).sort(function(a,b){
      return (b.montoCC + b.montoVentas) - (a.montoCC + a.montoVentas);
    });

    var h = "";
    h += _repHeaderSeccion("👥 Por Vendedor", "vendedores");
    h += (function(){
      var rr=_repCalcRango(window._repPeriodo);
      var vs=(cobros&&cobros.ventas)?cobros.ventas:[];
      var tot={}; vs.forEach(function(v){ var id=v.vendedor_id||0; tot[id]=(tot[id]||0)+(parseFloat(v.total)||0); });
      var topIds=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a];}).slice(0,4);
      var cols=["#c9963a","#4caf82","#5a9fd4","#b07fd4"], labels=null, series=[];
      topIds.forEach(function(id,i){ var s=_repSerieTiempo(vs.filter(function(v){return (v.vendedor_id||0)==id;}), rr, function(v){return parseFloat(v.total)||0;}); labels=s.labels; series.push({nombre:_repNombreVendedor(id),color:cols[i%cols.length],datos:s.datos}); });
      if(!series.length) return "";
      return _repBloqueEvol("📈 Facturación por vendedor en el tiempo","Cómo facturó cada uno a lo largo del período (ventas directas).", labels, series);
    })();

    // Ranking
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem'>";
    h += "<div style='font-size:.85rem;font-weight:700'>🏆 Ranking de cobros del período</div>";
    h += "<button class='btn btn-g' onclick='_repExportVendedores()' style='font-size:.72rem'>⬇ Exportar Excel</button>";
    h += "</div>";

    if(!lista.length){
      h += "<div style='text-align:center;padding:1.5rem;color:var(--tx3);font-style:italic;font-size:.78rem'>No hay cobros en este período</div>";
    } else {
      lista.forEach(function(v, i){
        var totalV = v.montoCC + v.montoVentas;
        var medalla = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "·";
        h += "<div style='display:flex;justify-content:space-between;align-items:center;padding:.7rem .85rem;background:var(--sur2);border-radius:8px;margin-bottom:.5rem'>";
        h += "<div style='display:flex;align-items:center;gap:.7rem;flex:1;min-width:0'>";
        h += "<span style='font-size:1.3rem;flex-shrink:0'>"+medalla+"</span>";
        h += "<div style='min-width:0;flex:1'>";
        h += "<div style='font-size:.92rem;font-weight:700;color:var(--tx)'>"+_admEsc(v.nombre)+"</div>";
        h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.1rem'>"+v.cobrosCC+" pago"+(v.cobrosCC===1?"":"s")+" CC · "+v.ventas+" venta"+(v.ventas===1?"":"s")+" directa"+(v.ventas===1?"":"s")+(v.comisionPendiente>0?" · ⏳ "+fmt(v.comisionPendiente)+" en gastos sin aprobar":"")+"</div>";
        h += "</div></div>";
        h += "<div style='text-align:right'>";
        h += "<div style='font-size:1.05rem;font-weight:800;color:var(--green)'>"+fmt(totalV)+"</div>";
        h += "<div style='font-size:.62rem;color:var(--tx3);margin-top:.1rem'>"+fmt(v.montoCC)+" CC · "+fmt(v.montoVentas)+" Ventas</div>";
        h += "</div></div>";
      });
    }
    h += "</div>";

    // ── SECCIÓN: Trazabilidad de transferencias por vendedor ──
    h += _repRenderTransferenciasPorVendedor(lista, mapVendedores, transferencias);

    // Comisiones pendientes
    if(comisPendientes.length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>⏳ Gastos esperando aprobación</div>";
      h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.5rem'>Gastos que cargó cada vendedor y todavía no aprobaste ni rechazaste. Se aprueban en Rendiciones.</div>";
      var comisPorVend = {};
      comisPendientes.forEach(function(g){
        var vid = g.vendedor_id; if(!vid) return;
        if(!comisPorVend[vid]) comisPorVend[vid] = { total:0, items:[] };
        comisPorVend[vid].total += parseFloat(g.monto)||0;
        comisPorVend[vid].items.push(g);
      });
      Object.keys(comisPorVend).forEach(function(vid){
        var grp = comisPorVend[vid];
        var nom = (mapVendedores[vid]||{}).nombre || ("ID "+vid);
        h += "<div style='display:flex;justify-content:space-between;align-items:center;padding:.6rem .8rem;background:var(--sur2);border-radius:7px;margin-bottom:.4rem'>";
        h += "<div><b>"+_admEsc(nom)+"</b> <span style='color:var(--tx3);font-size:.7rem'>· "+grp.items.length+" gasto"+(grp.items.length===1?"":"s")+"</span></div>";
        h += "<div style='font-weight:700;color:var(--yel)'>"+fmt(grp.total)+"</div>";
        h += "</div>";
      });
      h += "</div>";
    }

    window._repVendedoresData = lista;

    var el = document.getElementById("_repContenido"); if(el) el.innerHTML = h;
  }).catch(function(e){
    console.error("[belle] _repCargarVendedores error:", e);
    var el = document.getElementById("_repContenido");
    if(el) el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar reportes por vendedor</div>";
  });
}

// Renderiza la sección de trazabilidad de transferencias.
// Por cada vendedor con actividad de transferencias muestra una tarjeta con:
//   - Cuántos pedidos transfirió y a quién (cobrados / todos separados)
//   - Cuántos pedidos recibió por transferencia y de quién
function _repRenderTransferenciasPorVendedor(lista, mapVendedores, transferencias){
  var conTrazabilidad = lista.filter(function(v){
    return v.transfirio.todos > 0 || v.recibio.todos > 0;
  });

  var h = "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h += "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem;flex-wrap:wrap;gap:.5rem'>";
  h += "<div style='font-size:.85rem;font-weight:700'>↪ Transferencias del período</div>";
  h += "<div style='font-size:.62rem;color:var(--tx3)'>" + transferencias.length + " transferencia" + (transferencias.length===1?"":"s") + " registrada" + (transferencias.length===1?"":"s") + "</div>";
  h += "</div>";
  h += "<div style='font-size:.66rem;color:var(--tx3);margin-bottom:.7rem;line-height:1.4'>Quién transfirió y quién recibió. <b style='color:var(--green)'>Cobrados</b> = pedidos transferidos que ya entraron como dinero. <b>Todos</b> = incluye pendientes de cobro.</div>";

  if(!conTrazabilidad.length){
    h += "<div style='text-align:center;padding:1.5rem;color:var(--tx3);font-style:italic;font-size:.78rem'>Sin transferencias registradas en este período.<br><span style='font-size:.65rem'>(Las transferencias previas a la actualización del sistema no aparecen aquí)</span></div>";
    h += "</div>";
    return h;
  }

  conTrazabilidad.forEach(function(v){
    h += "<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.7rem .9rem;margin-bottom:.55rem'>";
    h += "<div style='font-size:.92rem;font-weight:700;color:var(--tx);margin-bottom:.5rem'>"+_admEsc(v.nombre)+"</div>";
    h += "<div style='display:grid;grid-template-columns:1fr 1fr;gap:.6rem'>";

    // Columna 1: TRANSFIRIÓ
    h += "<div>";
    h += "<div style='font-size:.66rem;color:var(--acc);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>↗ Transfirió</div>";
    if(v.transfirio.todos > 0){
      h += "<div style='font-size:.74rem;color:var(--tx);font-weight:600'>"+v.transfirio.todos+" pedido"+(v.transfirio.todos===1?"":"s")+" <span style='color:var(--tx3);font-size:.65rem;font-weight:400'>· "+fmt(v.transfirio.montoTodos)+"</span></div>";
      if(v.transfirio.cobrados > 0){
        h += "<div style='font-size:.7rem;color:var(--green);font-weight:600;margin-top:.15rem'>✓ "+v.transfirio.cobrados+" cobrado"+(v.transfirio.cobrados===1?"":"s")+" <span style='color:var(--tx3);font-size:.65rem;font-weight:400'>· "+fmt(v.transfirio.montoCobrados)+"</span></div>";
      }
      // Desglose por destino
      var aQuien = Object.keys(v.transfirio.aQuien);
      if(aQuien.length){
        h += "<div style='margin-top:.4rem;padding-top:.35rem;border-top:1px solid var(--w05)'>";
        aQuien.forEach(function(n){
          var d = v.transfirio.aQuien[n];
          h += "<div style='font-size:.65rem;color:var(--tx2);margin-bottom:.15rem'>→ "+_admEsc(n)+": "+
            "<span style='color:var(--tx)'>"+d.todos+" "+(d.todos===1?"pedido":"pedidos")+"</span>"+
            (d.cobrados>0 ? " <span style='color:var(--green)'>("+d.cobrados+" cob.)</span>" : "")+
            " <span style='color:var(--tx3)'>· "+fmt(d.montoTodos)+"</span>"+
          "</div>";
        });
        h += "</div>";
      }
    } else {
      h += "<div style='font-size:.7rem;color:var(--tx3);font-style:italic'>—</div>";
    }
    h += "</div>";

    // Columna 2: RECIBIÓ
    h += "<div>";
    h += "<div style='font-size:.66rem;color:var(--blue);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.3rem'>↙ Recibió</div>";
    if(v.recibio.todos > 0){
      h += "<div style='font-size:.74rem;color:var(--tx);font-weight:600'>"+v.recibio.todos+" pedido"+(v.recibio.todos===1?"":"s")+" <span style='color:var(--tx3);font-size:.65rem;font-weight:400'>· "+fmt(v.recibio.montoTodos)+"</span></div>";
      if(v.recibio.cobrados > 0){
        h += "<div style='font-size:.7rem;color:var(--green);font-weight:600;margin-top:.15rem'>✓ "+v.recibio.cobrados+" cobrado"+(v.recibio.cobrados===1?"":"s")+" <span style='color:var(--tx3);font-size:.65rem;font-weight:400'>· "+fmt(v.recibio.montoCobrados)+"</span></div>";
      }
      // Desglose por origen
      var deQuien = Object.keys(v.recibio.deQuien);
      if(deQuien.length){
        h += "<div style='margin-top:.4rem;padding-top:.35rem;border-top:1px solid var(--w05)'>";
        deQuien.forEach(function(n){
          var d = v.recibio.deQuien[n];
          h += "<div style='font-size:.65rem;color:var(--tx2);margin-bottom:.15rem'>← "+_admEsc(n)+": "+
            "<span style='color:var(--tx)'>"+d.todos+" "+(d.todos===1?"pedido":"pedidos")+"</span>"+
            (d.cobrados>0 ? " <span style='color:var(--green)'>("+d.cobrados+" cob.)</span>" : "")+
            " <span style='color:var(--tx3)'>· "+fmt(d.montoTodos)+"</span>"+
          "</div>";
        });
        h += "</div>";
      }
    } else {
      h += "<div style='font-size:.7rem;color:var(--tx3);font-style:italic'>—</div>";
    }
    h += "</div>";

    h += "</div>"; // grid
    h += "</div>"; // tarjeta vendedor
  });

  h += "</div>";
  return h;
}

// ════════════════════════════════════════════════════════════════════
// SECCIÓN 3: CLIENTES
// ════════════════════════════════════════════════════════════════════
function _repCargarClientes(){
  var r = _repCalcRango(window._repPeriodo);
  var hace30 = new Date(); hace30.setDate(hace30.getDate()-30);
  var hace60 = new Date(); hace60.setDate(hace60.getDate()-60);
  var hace90 = new Date(); hace90.setDate(hace90.getDate()-90);

  Promise.all([
    // Pedidos del período → para top clientes
    apiGetAll("pedidos_catalogo", "select=cliente_id,total,nro_orden,created_at&estado=neq.cancelado&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=5000").catch(function(){return [];}),
    // Todos los clientes con datos relevantes
    apiGetAll("clientes", "select=id,nombre,apellido,bloqueado,bloqueado_motivo,cuota_proxima_monto,cuota_proxima_fecha,cuota_proxima_dias_gracia,saldo_cc,ultimo_pedido_at,created_at,vendedor_asignado_id&order=created_at.desc&limit=5000").catch(function(){return [];})
  ]).then(function(data){
    var pedsPeriodo = data[0]; var clientes = data[1];

    // Top 10 clientes
    var totalPorCliente = {};
    pedsPeriodo.forEach(function(p){
      if(!p.cliente_id) return;
      if(!totalPorCliente[p.cliente_id]) totalPorCliente[p.cliente_id] = { total:0, count:0 };
      totalPorCliente[p.cliente_id].total += parseFloat(p.total)||0;
      totalPorCliente[p.cliente_id].count++;
    });
    var mapClientes = {};
    clientes.forEach(function(c){ mapClientes[c.id] = c; });
    var topClientes = Object.keys(totalPorCliente).map(function(cid){
      var c = mapClientes[cid] || { nombre: "ID "+cid };
      return { id: cid, nombre: ((c.nombre||"")+" "+(c.apellido||"")).trim() || ("ID "+cid),
        total: totalPorCliente[cid].total, count: totalPorCliente[cid].count };
    }).sort(function(a,b){return b.total - a.total;}).slice(0, 10);

    // Clientes con CC vencida o bloqueados
    var hoyIni = new Date(); hoyIni.setHours(0,0,0,0);
    var bloqueados = clientes.filter(function(c){return c.bloqueado;});
    var ccVencida = clientes.filter(function(c){
      if(!c.cuota_proxima_monto || !c.cuota_proxima_fecha) return false;
      var fc = new Date(c.cuota_proxima_fecha+"T00:00:00");
      var grac = parseInt(c.cuota_proxima_dias_gracia)||0;
      var lim = new Date(fc); lim.setDate(lim.getDate()+grac);
      return lim < hoyIni;
    });

    // Inactivos
    var inactivos30 = clientes.filter(function(c){
      if(!c.ultimo_pedido_at) return c.created_at && new Date(c.created_at) < hace30;
      return new Date(c.ultimo_pedido_at) < hace30;
    });
    var inactivos60 = inactivos30.filter(function(c){
      if(!c.ultimo_pedido_at) return c.created_at && new Date(c.created_at) < hace60;
      return new Date(c.ultimo_pedido_at) < hace60;
    });
    var inactivos90 = inactivos30.filter(function(c){
      if(!c.ultimo_pedido_at) return c.created_at && new Date(c.created_at) < hace90;
      return new Date(c.ultimo_pedido_at) < hace90;
    });

    // Nuevos del período
    var nuevos = clientes.filter(function(c){
      var ca = new Date(c.created_at);
      return ca >= r.desde && ca < r.hasta;
    });

    var h = "";
    h += _repHeaderSeccion("🛍️ Clientes", "clientes");
    h += (function(){
      var s=_repSerieTiempo(pedsPeriodo, r, function(p){return parseFloat(p.total)||0;});
      var s2=_repSerieTiempo(pedsPeriodo, r, function(p){return 1;});
      return _repBloqueEvol("📈 Compras de clientes en el tiempo","Facturación y cantidad de pedidos del catálogo durante el período.", s.labels, [{nombre:"Facturación",color:"#c9963a",datos:s.datos,tipo:"area"},{nombre:"Pedidos",color:"#5a9fd4",datos:s2.datos,fmt:"unid",eje:"der"}]);
    })();

    // KPIs
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.7rem;margin-bottom:1rem'>";
    h += _repKPI("👤 Total clientes", String(clientes.length));
    h += _repKPI("✨ Nuevos del período", String(nuevos.length), {color:"var(--green)"});
    h += _repKPI("⚠ CC vencida", String(ccVencida.length), {color: ccVencida.length>0?"var(--yel)":"var(--tx)"});
    h += _repKPI("🔒 Bloqueados", String(bloqueados.length), {color: bloqueados.length>0?"var(--red)":"var(--tx)"});
    h += "</div>";

    // Top 10
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.7rem'>";
    h += "<div style='font-size:.85rem;font-weight:700'>🏆 Top 10 clientes del período</div>";
    h += "<button class='btn btn-g' onclick='_repExportClientes()' style='font-size:.72rem'>⬇ Exportar Excel</button>";
    h += "</div>";
    if(!topClientes.length){
      h += "<div style='text-align:center;padding:1.5rem;color:var(--tx3);font-style:italic;font-size:.78rem'>No hubo pedidos en este período</div>";
    } else {
      topClientes.forEach(function(c, i){
        var medalla = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i+1)+".";
        h += "<div style='display:flex;justify-content:space-between;align-items:center;padding:.55rem .8rem;background:var(--sur2);border-radius:7px;margin-bottom:.35rem;font-size:.82rem'>";
        h += "<div><span style='display:inline-block;width:30px;text-align:center;color:var(--tx3)'>"+medalla+"</span> <b>"+_admEsc(c.nombre)+"</b> <span style='color:var(--tx3);font-size:.7rem'>· "+c.count+" pedido"+(c.count===1?"":"s")+"</span></div>";
        h += "<div style='font-weight:700;color:var(--green)'>"+fmt(c.total)+"</div>";
        h += "</div>";
      });
    }
    h += "</div>";

    // Alertas
    if(ccVencida.length || bloqueados.length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>🚨 Atención requerida</div>";
      ccVencida.slice(0,10).forEach(function(c){
        var nom = ((c.nombre||"")+" "+(c.apellido||"")).trim();
        h += "<div style='padding:.5rem .75rem;background:rgba(232,160,40,.08);border:1px solid rgba(232,160,40,.3);border-radius:7px;margin-bottom:.35rem;font-size:.78rem'>";
        h += "⚠ <b>"+_admEsc(nom)+"</b> · cuota vencida "+fmt(c.cuota_proxima_monto)+" del "+_admFmtFechaCorta(c.cuota_proxima_fecha);
        h += "</div>";
      });
      bloqueados.slice(0,10).forEach(function(c){
        var nom = ((c.nombre||"")+" "+(c.apellido||"")).trim();
        h += "<div style='padding:.5rem .75rem;background:rgba(217,72,72,.08);border:1px solid rgba(217,72,72,.3);border-radius:7px;margin-bottom:.35rem;font-size:.78rem'>";
        h += "🔒 <b>"+_admEsc(nom)+"</b> · bloqueado"+(c.bloqueado_motivo?" — "+_admEsc(c.bloqueado_motivo):"");
        h += "</div>";
      });
      h += "</div>";
    }

    // Inactivos
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>😴 Clientes inactivos</div>";
    h += "<div style='display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem'>";
    h += "<div style='background:var(--sur2);border-radius:7px;padding:.7rem;text-align:center'><div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase'>+30 días</div><div style='font-size:1.3rem;font-weight:700;color:var(--yel)'>"+inactivos30.length+"</div></div>";
    h += "<div style='background:var(--sur2);border-radius:7px;padding:.7rem;text-align:center'><div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase'>+60 días</div><div style='font-size:1.3rem;font-weight:700;color:var(--yel)'>"+inactivos60.length+"</div></div>";
    h += "<div style='background:var(--sur2);border-radius:7px;padding:.7rem;text-align:center'><div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase'>+90 días</div><div style='font-size:1.3rem;font-weight:700;color:var(--red)'>"+inactivos90.length+"</div></div>";
    h += "</div></div>";

    window._repClientesData = { topClientes, ccVencida, bloqueados, inactivos30, inactivos60, inactivos90, nuevos };

    var el = document.getElementById("_repContenido"); if(el) el.innerHTML = h;
  }).catch(function(e){
    console.error("[belle] _repCargarClientes error:", e);
    var el = document.getElementById("_repContenido");
    if(el) el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar reportes de clientes</div>";
  });
}

// ════════════════════════════════════════════════════════════════════
// SECCIÓN 4: PRODUCTOS
// ════════════════════════════════════════════════════════════════════
function _repCargarProductos(){
  var r = _repCalcRango(window._repPeriodo);

  Promise.all([
    apiGetAll("ventas", "select=*&"+_REP_ESTADOS_V+"&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=5000").catch(function(){return [];}),
    apiGetAll("productos", "select=id,nombre,empresa,ml,stock_actual,deposito_m,activo&activo=is.true&limit=2000").catch(function(){return [];})
  ]).then(function(data){
    var ventas = data[0]; var productos = data[1];
    var idxP = _repIndiceProductos(productos);

    // Top vendidos del período (los decants del catálogo no traen producto_id: se resuelven por nombre)
    var statsProd = {};
    ventas.forEach(function(v){
      var pr = idxP.de(v); var pid = (pr && pr.id) || v.producto_id;
      if(!pid) return;
      if(!statsProd[pid]) statsProd[pid] = { id: pid, nombre: (pr && pr.nombre) || v.producto_nombre, cantidad:0, monto:0 };
      statsProd[pid].cantidad += parseInt(v.cantidad)||0;
      statsProd[pid].monto += parseFloat(v.total)||0;
    });
    var topVendidos = Object.values(statsProd).sort(function(a,b){return b.cantidad - a.cantidad;}).slice(0, 20);

    // Productos sin movimiento del período
    var idsConVentas = new Set(Object.keys(statsProd).map(function(k){return parseInt(k);}));
    var sinMov = productos.filter(function(p){return !idsConVentas.has(p.id);});

    // Stock crítico (deposito_m es el mínimo de stock para reposición)
    // 2026-12-05 (auditoría): antes comparaba contra deposito_m, que NO es un mínimo (son las unidades en el depósito de
    // Marcela). Crítico = se vendió en el período y quedan 3 o menos para vender.
    var stockCritico = productos.filter(function(p){
      var sa = parseInt(p.stock_actual)||0;
      return sa <= 3 && statsProd[p.id] && statsProd[p.id].cantidad > 0;
    }).sort(function(a,b){
      var diffA = (parseInt(a.stock_actual)||0)*1000 - statsProd[a.id].cantidad;
      var diffB = (parseInt(b.stock_actual)||0)*1000 - statsProd[b.id].cantidad;
      return diffA - diffB;
    });

    // Por segmento (normalizado: pm/x10/mayorista al mismo grupo, etc)
    var porSegmento = {};
    ventas.forEach(function(v){
      var s = _normalizarSegmento(v.segmento);
      if(porSegmento[s] === undefined) porSegmento[s] = 0;
      porSegmento[s] += parseFloat(v.total)||0;
    });
    var totalSegmento = Object.values(porSegmento).reduce(function(s,v){return s+v;}, 0);

    var h = "";
    h += _repHeaderSeccion("📦 Productos", "productos");
    h += "<div style='display:flex;gap:.4rem;margin-bottom:.9rem;flex-wrap:wrap'>"+
         "<button class='btn btn-a' style='font-size:.75rem'>📊 Resumen</button>"+
         "<button class='btn btn-g' onclick='_repProdListaAbrir()' style='font-size:.75rem'>📋 Lista completa de productos</button>"+
         "</div>";
    h += (function(){
      var s=_repSerieTiempo(ventas, r, function(v){return parseInt(v.cantidad)||0;});
      return _repBloqueEvol("📈 Unidades vendidas en el tiempo","Volumen de unidades despachadas durante el período.", s.labels, [{nombre:"Unidades",color:"#5a9fd4",datos:s.datos,fmt:"unid",tipo:"bar"}]);
    })();

    // KPIs
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.7rem;margin-bottom:1rem'>";
    h += _repKPI("📦 Productos activos", String(productos.length));
    h += _repKPI("✅ Con ventas", String(idsConVentas.size), {color:"var(--green)"});
    h += _repKPI("😴 Sin movimiento", String(sinMov.length), {color: sinMov.length > productos.length/2 ? "var(--yel)" : "var(--tx)"});
    h += _repKPI("🚨 Stock crítico", String(stockCritico.length), {color: stockCritico.length>0?"var(--red)":"var(--tx)"});
    h += "</div>";

    // Top vendidos
    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:.7rem'>";
    h += "<div style='font-size:.85rem;font-weight:700'>🏆 Top 20 productos vendidos</div>";
    h += "<button class='btn btn-g' onclick='_repExportProductos()' style='font-size:.72rem'>⬇ Exportar Excel</button>";
    h += "</div>";
    if(!topVendidos.length){
      h += "<div style='text-align:center;padding:1.5rem;color:var(--tx3);font-style:italic;font-size:.78rem'>No hay ventas en este período</div>";
    } else {
      topVendidos.forEach(function(p, i){
        h += "<div style='display:flex;justify-content:space-between;align-items:center;padding:.5rem .75rem;background:var(--sur2);border-radius:7px;margin-bottom:.3rem;font-size:.78rem'>";
        h += "<div style='flex:1;min-width:0'><span style='color:var(--tx3)'>"+(i+1)+".</span> "+_admEsc(_nomMl(p.nombre,p.id)||"—")+"</div>";
        h += "<div style='text-align:right;flex-shrink:0;margin-left:.5rem'>";
        h += "<div style='font-weight:700'>"+p.cantidad+"u</div>";
        h += "<div style='font-size:.66rem;color:var(--tx3)'>"+fmt(p.monto)+"</div>";
        h += "</div></div>";
      });
    }
    h += "</div>";

    // Por segmento
    if(totalSegmento > 0){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>📊 Ventas por segmento</div>";
      h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.5rem'>";
      // Ordenar segmentos de mayor a menor monto
      Object.keys(porSegmento).sort(function(a,b){return porSegmento[b]-porSegmento[a];}).forEach(function(k){
        if(porSegmento[k] === 0) return;
        var pct = totalSegmento > 0 ? (porSegmento[k]/totalSegmento*100) : 0;
        h += "<div style='background:var(--sur2);border-radius:7px;padding:.6rem'>";
        h += "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:600'>"+_labelSegmento(k)+"</div>";
        h += "<div style='font-size:1rem;font-weight:700;margin-top:.2rem'>"+fmt(porSegmento[k])+"</div>";
        h += "<div style='font-size:.62rem;color:var(--tx3)'>"+pct.toFixed(1)+"%</div>";
        h += "</div>";
      });
      h += "</div></div>";
    }

    // Stock crítico
    if(stockCritico.length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>🚨 Stock crítico <span style='font-weight:500;color:var(--tx3);font-size:.72rem'>· se vendió en el período y quedan 3 o menos</span></div>";
      stockCritico.slice(0, 20).forEach(function(p){
        h += "<div style='display:flex;justify-content:space-between;align-items:center;padding:.5rem .75rem;background:rgba(217,72,72,.05);border:1px solid rgba(217,72,72,.2);border-radius:7px;margin-bottom:.3rem;font-size:.78rem'>";
        h += "<div>"+_admEsc(_prodMl(p)||"—")+"</div>";
        h += "<div style='font-size:.7rem'><b style='color:var(--red)'>"+(p.stock_actual||0)+"</b><span style='color:var(--tx3)'> disponibles · vendió "+((statsProd[p.id]&&statsProd[p.id].cantidad)||0)+" en el período</span></div>";
        h += "</div>";
      });
      if(stockCritico.length > 20) h += "<div style='text-align:center;color:var(--tx3);font-size:.7rem'>Y "+(stockCritico.length-20)+" más...</div>";
      h += "</div>";
    }

    window._repProductosData = { topVendidos, sinMov, stockCritico, porSegmento };

    var el = document.getElementById("_repContenido"); if(el) el.innerHTML = h;
  }).catch(function(e){
    console.error("[belle] _repCargarProductos error:", e);
    var el = document.getElementById("_repContenido");
    if(el) el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar reportes de productos</div>";
  });
}

// ════════════════════════════════════════════════════════════════════
// 📊 ESTADÍSTICAS POR PRODUCTO (2026-07) — modal desde Stock y precios
// ════════════════════════════════════════════════════════════════════
function _bcNombreVendedor(vid){
  try{ if(typeof VENDEDORES_CFG!=='undefined'&&VENDEDORES_CFG){ var f=VENDEDORES_CFG.find(function(x){return String(x.id)===String(vid);}); if(f&&f.nombre)return f.nombre; } }catch(e){}
  return ({1:'David',2:'Facu'})[vid]||(vid?('Vend '+vid):'Sin asignar');
}
function _prodStatsAbrir(id){
  id=parseInt(id);
  var p=(prods||[]).find(function(x){return x.id===id;});
  if(!p){toast('Producto no encontrado','terr');return;}
  var ex=document.getElementById('_moProdStats'); if(ex)ex.remove();
  var mo=document.createElement('div'); mo.id='_moProdStats'; mo.className='mo open'; mo.style.zIndex='10001';
  mo.innerHTML="<div class='md' style='max-width:880px;width:97%;max-height:92vh;overflow-y:auto'>"+
    "<div class='mh'><div class='mtt'>📊 Estadísticas — "+_admEsc(_prodMl(p))+"</div><button class='btn btn-g' onclick=\"var _m=document.getElementById('_moProdStats');if(_m)_m.remove()\" style='padding:.2rem .5rem'>X</button></div>"+
    "<div class='mb' id='_prodStatsBody'><div class='loading' style='padding:2rem;text-align:center'><div class='spin'></div>Cargando historial de ventas...</div></div></div>";
  document.body.appendChild(mo);
  apiGetAll('ventas','select=cantidad,total,vendedor_id,segmento,created_at,estado&producto_id=eq.'+id+'&estado=in.(confirmada,archivada_periodo,dev_parcial)&order=created_at.asc&limit=20000')
    .then(function(vs){ _prodStatsRender(p, Array.isArray(vs)?vs:[]); })
    .catch(function(e){ var b=document.getElementById('_prodStatsBody'); if(b)b.innerHTML="<div style='color:var(--red);padding:1rem'>Error cargando: "+(e&&e.message||'')+"</div>"; });
}
function _prodStatsRender(p, vs){
  var b=document.getElementById('_prodStatsBody'); if(!b) return;
  var r=(typeof calcP==='function')?calcP(p):{rM:0,ct:0};
  var PAL=['#6366f1','#22c55e','#f59e0b','#ef4444','#06b6d4','#a855f7','#ec4899','#84cc16','#14b8a6','#f97316'];
  var totalU=0, totalF=0, ultima=null, primera=null, porMes={}, porVend={}, porSeg={};
  vs.forEach(function(v){
    var c=parseInt(v.cantidad)||0, t=parseFloat(v.total)||0;
    totalU+=c; totalF+=t;
    var d=new Date(v.created_at);
    if(!ultima||d>ultima)ultima=d; if(!primera||d<primera)primera=d;
    var ym=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);
    porMes[ym]=(porMes[ym]||0)+c;
    var vk=_bcNombreVendedor(v.vendedor_id); porVend[vk]=(porVend[vk]||0)+t;
    var sk=(typeof _labelSegmento==='function'&&typeof _normalizarSegmento==='function')?_labelSegmento(_normalizarSegmento(v.segmento)):(v.segmento||'—');
    porSeg[sk]=(porSeg[sk]||0)+t;
  });
  var diasUlt = ultima? Math.floor((Date.now()-ultima.getTime())/86400000) : null;
  var mesesSpan = (primera&&ultima)? Math.max(1,(ultima.getFullYear()*12+ultima.getMonth())-(primera.getFullYear()*12+primera.getMonth())+1) : 1;
  var promMes = totalU/mesesSpan;
  var ticket = vs.length? (totalF/totalU||0) : 0;
  // línea: últimos 12 meses
  var labels=[], datos=[]; var now=new Date();
  for(var i=11;i>=0;i--){ var dd=new Date(now.getFullYear(), now.getMonth()-i, 1); var ym=dd.getFullYear()+'-'+('0'+(dd.getMonth()+1)).slice(-2); labels.push(('0'+(dd.getMonth()+1)).slice(-2)+'/'+String(dd.getFullYear()).slice(-2)); datos.push(porMes[ym]||0); }
  var vendItems=Object.keys(porVend).sort(function(a,b2){return porVend[b2]-porVend[a];}).map(function(k,i){return {label:k,valor:porVend[k],color:PAL[i%PAL.length]};});
  var segItems=Object.keys(porSeg).sort(function(a,b2){return porSeg[b2]-porSeg[a];}).map(function(k,i){return {label:k,valor:porSeg[k],color:PAL[i%PAL.length]};});
  function _kpi(t,v,col){ return "<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.55rem .7rem'><div style='font-size:.58rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em'>"+t+"</div><div style='font-size:1.05rem;font-weight:700;color:"+(col||'var(--tx)')+";margin-top:.15rem'>"+v+"</div></div>"; }
  var ultCol=diasUlt===null?'var(--tx3)':(diasUlt>60?'#ef4444':(diasUlt>30?'#f59e0b':'#22c55e'));
  var margCol=(r.rM>=25?'#22c55e':(r.rM>=0?'#f59e0b':'#ef4444'));
  var h='';
  if(!vs.length){ h+="<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.9rem;text-align:center;color:var(--tx3);font-size:.85rem;margin-bottom:1rem'>Este producto todavía no registra ventas.</div>"; }
  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:.55rem;margin-bottom:1rem'>";
  h+=_kpi('Vendido total', totalU+'u');
  h+=_kpi('Facturado', fmt(totalF));
  h+=_kpi('Promedio / mes', promMes.toFixed(1)+'u');
  h+=_kpi('Última venta', diasUlt===null?'nunca':('hace '+diasUlt+'d'), ultCol);
  h+=_kpi('Rentabilidad', Math.round(r.rM||0)+'%', margCol);
  h+=_kpi('Ticket prom.', fmt(Math.round(ticket)));
  h+=_kpi('Stock', (p.stock_actual||0)+'u'+((p.en_viaje||0)>0?' +✈️'+p.en_viaje:'')+((p.reserva||0)>0?' ('+p.reserva+'res)':''));
  h+=_kpi('Ventas (tickets)', String(vs.length));
  h+="</div>";
  h+="<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:10px;padding:.8rem;margin-bottom:1rem'><div style='font-size:.8rem;font-weight:700;margin-bottom:.4rem'>📈 Unidades vendidas por mes (últimos 12)</div>"+_repChartLineas(labels,[{nombre:'Unidades',color:'#6366f1',datos:datos,fmt:'unid'}])+"</div>";
  h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1rem'>";
  h+="<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:10px;padding:.8rem'><div style='font-size:.8rem;font-weight:700;margin-bottom:.5rem'>🥧 Facturación por vendedor</div>"+(vendItems.length?_repChartDona(vendItems,150):"<div style='color:var(--tx3);font-size:.75rem;padding:1rem;text-align:center'>Sin datos</div>")+"</div>";
  h+="<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:10px;padding:.8rem'><div style='font-size:.8rem;font-weight:700;margin-bottom:.5rem'>🥧 Ventas por segmento (x1/x3/x10)</div>"+(segItems.length?_repChartDona(segItems,150):"<div style='color:var(--tx3);font-size:.75rem;padding:1rem;text-align:center'>Sin datos</div>")+"</div>";
  h+="</div>";
  b.innerHTML=h;
}

// ════════════════════════════════════════════════════════════════════
// 📋 LISTA COMPLETA DE PRODUCTOS (2026-07) — Reportes › Productos, ordenable
// ════════════════════════════════════════════════════════════════════
window._repProdListaSort = window._repProdListaSort || 'vendidos';
function _repProdListaAbrir(){
  var el=document.getElementById('_repContenido'); if(!el)return;
  el.innerHTML="<div class='loading' style='padding:2rem;text-align:center'><div class='spin'></div>Cargando todos los productos...</div>";
  Promise.all([
    apiGetAll('ventas','select=producto_id,cantidad,total,created_at&estado=in.(confirmada,archivada_periodo)&limit=20000').catch(function(){return[];}),
    apiGet('productos','select=id,nombre,empresa,ml,stock_actual,en_viaje,reserva,costo_ind,costo_log,costo_ars,gan_usd_may,gan_usd_med,precio_may_ars,precio_med_ars,precio_min_ars,precio_ml,cotiz_hist,activo&activo=is.true&order=empresa,nombre&limit=3000').catch(function(){return[];})
  ]).then(function(data){
    var ventas=data[0]||[], productos=data[1]||[];
    var agg={};
    ventas.forEach(function(v){
      if(!v.producto_id)return;
      var a=agg[v.producto_id]=agg[v.producto_id]||{u:0,f:0,ultima:null,primera:null};
      a.u+=parseInt(v.cantidad)||0; a.f+=parseFloat(v.total)||0;
      var d=new Date(v.created_at);
      if(!a.ultima||d>a.ultima)a.ultima=d; if(!a.primera||d<a.primera)a.primera=d;
    });
    window._repProdListaRows=productos.map(function(p){
      var a=agg[p.id]||{u:0,f:0,ultima:null,primera:null};
      var meses=(a.primera&&a.ultima)?Math.max(1,(a.ultima.getFullYear()*12+a.ultima.getMonth())-(a.primera.getFullYear()*12+a.primera.getMonth())+1):1;
      var rr=(typeof calcP==='function')?calcP(p):{rM:0};
      return {p:p, u:a.u, f:a.f, prom:a.u/meses, dias:a.ultima?Math.floor((Date.now()-a.ultima.getTime())/86400000):null, rM:rr.rM||0, stock:(p.stock_actual||0)};
    });
    _repProdListaRender();
  }).catch(function(e){ el.innerHTML="<div style='color:var(--red);padding:1rem'>Error: "+(e&&e.message||'')+"</div>"; });
}
function _repProdListaSetSort(v){ window._repProdListaSort=v; _repProdListaRender(); }
function _repProdListaCmp(){
  var s=window._repProdListaSort;
  return function(a,b){
    if(s==='rentables')return b.rM-a.rM;
    if(s==='promedio')return b.prom-a.prom;
    if(s==='facturado')return b.f-a.f;
    if(s==='reciente')return (a.dias===null?1e9:a.dias)-(b.dias===null?1e9:b.dias);
    if(s==='antigua')return (b.dias===null?-1:b.dias)-(a.dias===null?-1:a.dias);
    if(s==='stock')return b.stock-a.stock;
    if(s==='nombre')return String(a.p.nombre||'').localeCompare(String(b.p.nombre||''));
    return b.u-a.u; // vendidos
  };
}
function _repProdListaRender(){
  var el=document.getElementById('_repContenido'); if(!el)return;
  var rows=(window._repProdListaRows||[]).slice().sort(_repProdListaCmp());
  var s=window._repProdListaSort;
  var h='';
  h+="<div style='display:flex;gap:.5rem;align-items:center;margin-bottom:.7rem;flex-wrap:wrap'>";
  h+="<button class='btn btn-g' onclick='_repCargarProductos()' style='font-size:.75rem'>← Resumen</button>";
  h+="<span style='font-size:.82rem;font-weight:700'>📋 Todos los productos ("+rows.length+")</span>";
  h+="<span style='flex:1'></span>";
  h+="<label style='font-size:.7rem;color:var(--tx3)'>Ordenar por</label>";
  h+="<select class='sel' onchange='_repProdListaSetSort(this.value)' style='font-size:.75rem'>";
  [['vendidos','Más vendidos'],['rentables','Más rentables'],['promedio','Promedio mensual'],['facturado','Más facturado'],['reciente','Venta más reciente'],['antigua','Hace más que no vende'],['stock','Más stock'],['nombre','Nombre (A-Z)']].forEach(function(o){ h+="<option value='"+o[0]+"'"+(s===o[0]?' selected':'')+">"+o[1]+"</option>"; });
  h+="</select>";
  h+="<button class='btn btn-g' onclick='_repProdListaExport()' style='font-size:.72rem'>⬇ Excel</button>";
  h+="</div>";
  h+="<div class='tbl-wrap'><div class='tbl-scroll'><table style='min-width:740px;font-size:.72rem'><thead><tr>";
  ['#','Producto','Vendidos','Prom/mes','Última venta','Rent.','Stock','Facturado'].forEach(function(th){ h+="<th style='white-space:nowrap;text-align:"+(th==='Producto'||th==='#'?'left':'center')+"'>"+th+"</th>"; });
  h+="</tr></thead><tbody>";
  rows.forEach(function(x,i){
    var ultTxt=x.dias===null?'—':('hace '+x.dias+'d');
    var ultCol=x.dias===null?'var(--tx3)':(x.dias>60?'#ef4444':(x.dias>30?'#f59e0b':'var(--tx)'));
    var margCol=x.rM>=25?'var(--green)':(x.rM>=0?'var(--yel)':'var(--red)');
    h+="<tr class='row-hl' style='border-bottom:1px solid var(--bd)'>";
    h+="<td style='color:var(--tx3)'>"+(i+1)+"</td>";
    h+="<td><button class='ib' onclick='_prodStatsAbrir("+x.p.id+")' title='Ver estadísticas' style='background:linear-gradient(135deg,#6366f1,#22c55e);color:#fff;border:none;margin-right:.3rem'>📊</button>"+_admEsc((x.p.empresa?x.p.empresa+' · ':'')+_prodMl(x.p))+"</td>";
    h+="<td style='text-align:center;font-weight:700'>"+x.u+"u</td>";
    h+="<td style='text-align:center'>"+x.prom.toFixed(1)+"</td>";
    h+="<td style='text-align:center;color:"+ultCol+"'>"+ultTxt+"</td>";
    h+="<td style='text-align:center;color:"+margCol+";font-weight:600'>"+Math.round(x.rM)+"%</td>";
    h+="<td style='text-align:center'>"+x.stock+"u</td>";
    h+="<td style='text-align:right'>"+fmt(x.f)+"</td>";
    h+="</tr>";
  });
  h+="</tbody></table></div></div>";
  el.innerHTML=h;
}
function _repProdListaExport(){
  try{
    var rows=(window._repProdListaRows||[]).slice().sort(_repProdListaCmp());
    var aoa=[['Producto','Marca','ML','Vendidos','Prom/mes','Ultima venta (dias)','Rentabilidad %','Stock','Facturado']];
    rows.forEach(function(x){ aoa.push([x.p.nombre||'', x.p.empresa||'', x.p.ml||'', x.u, +x.prom.toFixed(1), (x.dias===null?'':x.dias), Math.round(x.rM), x.stock, Math.round(x.f)]); });
    var ws=XLSX.utils.aoa_to_sheet(aoa); var wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,'Productos');
    XLSX.writeFile(wb,'productos_reporte.xlsx');
  }catch(e){ toast('Error exportando','terr'); }
}

// ════════════════════════════════════════════════════════════════════
// SECCIÓN 5: OPERATIVA
// ════════════════════════════════════════════════════════════════════
function _repCargarOperativa(){
  var r = _repCalcRango(window._repPeriodo);
  apiGetAll("pedidos_catalogo", "select=id,nro_orden,total,estado,created_at,confirmado_at,entregado_at,cobrado_at,modo_entrega,origen,forma_pago,es_cc,vendedor_id,transferida_por_id,costo_envio,cliente_id&created_at=gte."+r.desde.toISOString()+"&created_at=lt."+r.hasta.toISOString()+"&limit=5000")
  .catch(function(){return [];})
  .then(function(pedidos){
    pedidos = pedidos || [];
    var porEstado = {}, porEntrega = {}, porPago = {}, porOrigen = {};
    var validos = pedidos.filter(function(p){ return p.estado !== "cancelado"; });
    var cancelados = pedidos.length - validos.length;
    var factValida = 0; validos.forEach(function(p){ factValida += parseFloat(p.total)||0; });
    pedidos.forEach(function(p){
      var e = p.estado || "sin_estado"; porEstado[e] = (porEstado[e]||0) + 1;
      if(p.estado === "cancelado") return;
      var me = p.modo_entrega || "sin dato"; porEntrega[me] = (porEntrega[me]||0) + 1;
      var fp = p.es_cc ? "cuenta corriente" : (p.forma_pago || "sin dato"); porPago[fp] = (porPago[fp]||0) + (parseFloat(p.total)||0);
      var og = p.transferida_por_id ? "transferido" : (p.origen || "directo"); porOrigen[og] = (porOrigen[og]||0) + 1;
    });
    function prom(arr){ return arr.length ? arr.reduce(function(s,t){return s+t;},0)/arr.length : 0; }
    function mediana(arr){ if(!arr.length) return 0; var a=arr.slice().sort(function(x,y){return x-y;}); var m=Math.floor(a.length/2); return a.length%2 ? a[m] : (a[m-1]+a[m])/2; }
    // Tiempos: pedido → cobro y pedido → entrega (en días)
    var tCobro = [], tEntrega = [];
    pedidos.forEach(function(p){
      if(p.estado === "cobrado" && (p.cobrado_at || p.confirmado_at) && p.created_at){
        var d = (new Date(p.cobrado_at || p.confirmado_at) - new Date(p.created_at)) / 86400000; if(d >= 0 && d < 365) tCobro.push(d);
      }
      if(p.entregado_at && p.created_at && p.estado !== "cancelado"){
        var d2 = (new Date(p.entregado_at) - new Date(p.created_at)) / 86400000; if(d2 >= 0 && d2 < 365) tEntrega.push(d2);
      }
    });
    var tk = { pedidos: validos.length, ticket: validos.length ? factValida/validos.length : 0 };
    var tasaCancel = pedidos.length ? cancelados/pedidos.length*100 : 0;
    var enCurso = validos.filter(function(p){ return p.estado !== "cobrado"; });

    var h = "";
    h += _repHeaderSeccion("🚚 Operativa", "operativa");

    // KPIs
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.7rem;margin-bottom:1rem'>";
    h += _repKPI("📋 Pedidos", String(pedidos.length), {sub: validos.length+" válidos · "+cancelados+" cancelado"+(cancelados===1?"":"s")});
    h += _repKPI("🧾 Ticket promedio", fmt(tk.ticket), {sub: "por pedido válido · "+fmt(factValida)+" en total"});
    h += _repKPI("❌ Tasa de cancelación", tasaCancel.toFixed(1)+"%", {color: tasaCancel>15?"var(--red)":tasaCancel>8?"var(--yel)":"var(--green)", sub: cancelados+" de "+pedidos.length});
    h += _repKPI("⏱ Pedido → cobro", tCobro.length ? mediana(tCobro).toFixed(1)+" días" : "—", {sub: tCobro.length ? "mediana · promedio "+prom(tCobro).toFixed(1)+" d · "+tCobro.length+" pedidos" : "sin pedidos cobrados"});
    if(tEntrega.length) h += _repKPI("🚚 Pedido → entrega", mediana(tEntrega).toFixed(1)+" días", {sub: "mediana · promedio "+prom(tEntrega).toFixed(1)+" d · "+tEntrega.length+" con fecha de entrega"});
    h += _repKPI("🕓 En curso ahora", String(enCurso.length), {color: enCurso.length?"var(--yel)":"var(--tx)", sub: fmt(enCurso.reduce(function(s,p){return s+(parseFloat(p.total)||0);},0))+" sin cerrar"});
    h += "</div>";

    // Evolución: pedidos por tramo (barras) + facturación (línea, eje derecho)
    h += (function(){
      var s1 = _repSerieTiempo(validos, r, function(){ return 1; });
      var s2 = _repSerieTiempo(validos, r, function(p){ return parseFloat(p.total)||0; });
      var s3 = _repSerieTiempo(pedidos.filter(function(p){return p.estado==="cancelado";}), r, function(){ return 1; });
      var chart = _repChartXY(s1.labels, [
        {nombre:"Pedidos válidos", color:"#5a9fd4", datos:s1.datos, tipo:"bar", fmt:"unid"},
        {nombre:"Cancelados", color:"#e0655a", datos:s3.datos, tipo:"bar", fmt:"unid"},
        {nombre:"Facturación", color:"#c9963a", datos:s2.datos, eje:"der", fmt:"money"}
      ], {fmtIzq:"unid", h:300});
      return "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'><div style='font-size:.85rem;font-weight:700;color:var(--tx);margin-bottom:.2rem'>📈 Pedidos en el tiempo</div><div style='font-size:.66rem;color:var(--tx3);margin-bottom:.8rem'>Cantidad de pedidos por tramo (barras, eje izquierdo) y lo que facturaron (línea, eje derecho).</div>"+chart+"</div>";
    })();

    // Donas: estado, forma de entrega, forma de pago, origen
    var colEst = { pendiente:"#e0b43c", reservado:"#c9963a", en_preparacion:"#c9963a", en_reparto:"#3990d4", entregado:"#4caf82", cobrado:"#4caf82", cobrado_parcial:"#9a8fd4", cancelado:"#e0655a", sin_estado:"#777" };
    var PALO = ["#5a9fd4","#4caf82","#c9963a","#9a8fd4","#e0655a","#d4b13c","#46918d","#b07fd4"];
    function dona(titulo, sub, obj, colores, esPlata){
      var items = Object.keys(obj).sort(function(a,b){return obj[b]-obj[a];}).map(function(k,i){ return {label:k.replace(/_/g," "), valor:obj[k], color:(colores&&colores[k])||PALO[i%PALO.length]}; });
      var cuerpo = items.length ? (esPlata ? _repChartDona(items,150) : _repChartDonaN(items,150)) : "<div style='color:var(--tx3);font-size:.75rem;padding:1rem;text-align:center'>Sin datos</div>";
      return "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem'><div style='font-size:.85rem;font-weight:700;margin-bottom:.15rem'>"+titulo+"</div><div style='font-size:.66rem;color:var(--tx3);margin-bottom:.7rem'>"+sub+"</div>"+cuerpo+"</div>";
    }
    h += "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:1rem;margin-bottom:1rem'>";
    h += dona("📊 Pedidos por estado", "Todos los pedidos del período, cancelados incluidos.", porEstado, colEst, false);
    h += dona("🚚 Cómo se entregaron", "Pedidos válidos según el modo de entrega.", porEntrega, null, false);
    h += dona("💳 Cómo pagaron", "Facturación de pedidos válidos según la forma de pago.", porPago, {efectivo:"#4caf82",transferencia:"#c9963a","cuenta corriente":"#9a8fd4","sin dato":"#777"}, true);
    h += dona("🧭 De dónde vinieron", "Pedidos válidos: directos, transferidos entre vendedores, etc.", porOrigen, null, false);
    h += "</div>";

    var el = document.getElementById("_repContenido"); if(el) el.innerHTML = h;
  }).catch(function(e){
    console.error("[belle] _repCargarOperativa error:", e);
    var el = document.getElementById("_repContenido");
    if(el) el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>Error al cargar operativa</div>";
  });
}
// Dona para cantidades (no plata): misma dona, con los números en unidades
function _repChartDonaN(items, size){ return _repChartDona(items, size, function(n){ return _repMiles(n); }); }

// ════════════════════════════════════════════════════════════════════
// EXPORTAR A EXCEL (CSV en realidad, abre con Excel)
// ════════════════════════════════════════════════════════════════════
function _repCSV(rows){
  return rows.map(function(row){
    return row.map(function(cell){
      var s = String(cell == null ? "" : cell);
      if(s.indexOf(",")>=0 || s.indexOf('"')>=0 || s.indexOf("\n")>=0){
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    }).join(",");
  }).join("\n");
}

function _repDescargarCSV(nombre, rows){
  var csv = "\ufeff" + _repCSV(rows); // BOM para que Excel detecte UTF-8
  var blob = new Blob([csv], {type: "text/csv;charset=utf-8;"});
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = nombre + "_" + _hoyAR() + ".csv";
  link.click();
  setTimeout(function(){URL.revokeObjectURL(link.href);}, 100);
}

function _repExportFinanciero(){
  var d = window._repFinancieroData; if(!d){toast("Sin datos para exportar","twarn"); return;}
  var rows = [["Fecha","Tipo","Monto","Forma","Vendedor","Detalle"]];
  d.todosCobros.forEach(function(c){
    rows.push([_admFmtFechaCorta(c.fecha), c.tipo, c.monto, c.forma||"", _repNombreVendedor(c.vendedor).replace(/<[^>]+>/g,""), c.nota||""]);
  });
  _repDescargarCSV("reporte_financiero", rows);
  toast("Excel descargado","tok");
}

function _repExportVendedores(){
  var d = window._repVendedoresData; if(!d){toast("Sin datos","twarn"); return;}
  var rows = [["Vendedor","Cobros CC","Monto CC","Ventas Directas","Monto Ventas","Total","Gastos sin aprobar"]];
  d.forEach(function(v){
    rows.push([v.nombre, v.cobrosCC, v.montoCC, v.ventas, v.montoVentas, v.montoCC+v.montoVentas, v.comisionPendiente]);
  });
  _repDescargarCSV("reporte_vendedores", rows);
  toast("Excel descargado","tok");
}

function _repExportClientes(){
  var d = window._repClientesData; if(!d){toast("Sin datos","twarn"); return;}
  var rows = [["Top Clientes del Período"], ["Cliente","Pedidos","Total"]];
  d.topClientes.forEach(function(c){ rows.push([c.nombre, c.count, c.total]); });
  rows.push([], ["Inactivos +30 días"], ["Cliente","Último pedido"]);
  d.inactivos30.slice(0,50).forEach(function(c){
    rows.push([((c.nombre||"")+" "+(c.apellido||"")).trim(), c.ultimo_pedido_at ? _admFmtFechaCorta(c.ultimo_pedido_at) : "Nunca"]);
  });
  _repDescargarCSV("reporte_clientes", rows);
  toast("Excel descargado","tok");
}

function _repExportProductos(){
  var d = window._repProductosData; if(!d){toast("Sin datos","twarn"); return;}
  var rows = [["Top Vendidos del Período"], ["Producto","Cantidad","Monto"]];
  d.topVendidos.forEach(function(p){ rows.push([_nomMl(p.nombre,p.id), p.cantidad, p.monto]); });
  rows.push([], ["Stock Crítico"], ["Producto","Stock Actual","En depósito de Marcela"]);
  d.stockCritico.forEach(function(p){ rows.push([_prodMl(p), p.stock_actual||0, p.deposito_m||0]); });
  _repDescargarCSV("reporte_productos", rows);
  toast("Excel descargado","tok");
}
