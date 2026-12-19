/* Sale de belle.html (2026-12-10): se baja recién la primera vez que se abre (antes se bajaba y armaba siempre al entrar al panel). */

// ═══════════════════════════════════════════════════════════════════════════════
// 🧭 EDITOR DE CAMPAÑAS (2026-09-25, pedido de Ger): una sola pantalla con pasos
//    1 Datos · 2 Productos · 3 Combos · 4 Diseño · 5 Publicar
// Reemplaza al modal de campaña + selector de productos. Reutiliza lo que ya anda:
// _campLeerFechas/_campDuracion (fechas), campSubirLogo/campUploadFondo (subidas),
// campRefreshPreview (vista previa de la pestaña), _campPlantillaHTML (plantilla),
// abrirModalCombo (combos), toggleCampaniaActiva/toggleMostrarPestanaCamp (estado).
// Los productos y sus precios se guardan acá (ofertas_campania_productos).
// ═══════════════════════════════════════════════════════════════════════════════
var CE=null;   // estado del editor abierto
var CE_TIPOS=[
  {v:'x10_sin_minimo',ic:'⭐',n:'Precio VIP para todos',d:'Cada producto de la campaña se vende al precio de 10 o más, sin mínimo. Lo más simple y lo que más vende.'},
  {v:'x3_sin_minimo',ic:'✨',n:'Precio de 3 o más para todos',d:'Cada producto al precio de 3 unidades, aunque lleve una sola.'},
  {v:'descuento_pct',ic:'％',n:'Descuento por producto',d:'Le ponés un % de descuento a cada producto (o el mismo a todos de una).'},
  {v:'precio_unico',ic:'🏷️',n:'Precio fijo por producto',d:'Le escribís el precio exacto a cada producto de la campaña.'},
  {v:'multixmenos',ic:'🎁',n:'Promo lleva N paga M',d:'Ej. 3x2: lleva 3 y paga 2. Se define acá para toda la campaña.'}
];
var CE_TIPOS_PROD=[{v:'',n:'Según la campaña'},{v:'precio_unico',n:'Precio fijo'},{v:'descuento_pct',n:'% de descuento'},{v:'x10_sin_minimo',n:'Precio VIP'},{v:'x3_sin_minimo',n:'Precio 3 o más'},{v:'multixmenos',n:'Promo N×M'}];
var CE_PASOS=[{k:'datos',ic:'📝',n:'Datos'},{k:'productos',ic:'📦',n:'Productos'},{k:'combos',ic:'🧩',n:'Combos'},{k:'diseno',ic:'🎨',n:'Diseño'},{k:'publicar',ic:'🚀',n:'Publicar'}];
function _ceEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function _ceSlug(n){ return String(n||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').substring(0,40)||('campania-'+Date.now()); }
function _ceProd(pid){ return (prods||[]).find(function(p){ return Number(p.id)===Number(pid); }); }
function _ceNom(p){ try{ var n=_prodMl(p); if(n) return n; }catch(e){} return p.nombre||''; }
function _cePest(){ return (window._pestanasParaCampanias||[]).find(function(t){ return Number(t.id)===Number(CE.pestana_id); }); }

// ── abrir / cerrar ───────────────────────────────────────────────────────────
function campEditorAbrir(id, paso){
  var camp=id?(window._campaniasData||[]).find(function(c){ return c.id===id; }):null;
  if(id && !camp){ toast('No encontré la campaña, recargá','twarn'); return; }
  var of=camp?(window._ofertasDeCampanias||[]).find(function(o){ return o.campania_id===camp.id; }):null;
  var vals=(camp && window._ofertasCampaniaProductosVal && window._ofertasCampaniaProductosVal[camp.id])||{};
  var ids=(camp && window._ofertasCampaniaProductos && window._ofertasCampaniaProductos[camp.id])||[];
  var pr={}; ids.forEach(function(pid){ var d=vals[pid]||{}; pr[pid]=_ceDatoDesde(d); });
  CE={_activaInicial:!!(camp&&camp.activa), id:camp?camp.id:null, camp:camp||{}, oferta:of||{}, pestana_id:camp?camp.pestana_id:null, nuevaPestana:!camp,
      tipo:(of&&of.tipo)||'x10_sin_minimo', _tipoBD:(of&&of.tipo)||'x10_sin_minimo', multi_lleva:(of&&of.multi_lleva)||3, multi_paga:(of&&of.multi_paga)||2,
      prods:pr, prodsOrig:JSON.parse(JSON.stringify(pr)), paso:paso||'datos', q:'', combos:[], cf:null, sucio:false};
  var ov=document.getElementById('campEd'); if(!ov){ ov=document.createElement('div'); ov.id='campEd'; document.body.appendChild(ov); }
  ov.style.display='block'; document.body.classList.add('ce-abierto');
  _ceRender();
  _ceCargarCombos();
}
function _ceDatoDesde(d){
  return {tipo:d.tipo||'', precio_unico:d.precio_unico!=null?d.precio_unico:'', descuento_pct:d.descuento_pct!=null?d.descuento_pct:'', multi_paga:d.multi_paga||'', multi_lleva:d.multi_lleva||'',
          etiqueta:d.etiqueta||'', orden:d.orden||null, efecto:d.efecto||null, estructura:d.estructura||null, titulo:d.titulo||null, fondo:d.fondo||null, color:d.color||null, extra:d.extra||null};
}
function campEditorCerrar(fuerza){
  if(!CE) return;
  if(CE.sucio && !fuerza){ bellConfirm('Hay cambios sin guardar. ¿Cerrar igual?', function(){ campEditorCerrar(true); }); return; }
  var ov=document.getElementById('campEd'); if(ov) ov.style.display='none';
  document.body.classList.remove('ce-abierto'); CE=null;
  if(typeof loadOfertasAdmin==='function') loadOfertasAdmin();
}
function _ceIr(paso){ if(!CE) return; _ceLeerFormulario(); CE.paso=paso; _ceRender(); }
function _ceSucio(){ if(CE) CE.sucio=true; var b=document.getElementById('ceGuardar'); if(b) b.classList.add('ce-pulsa'); }

// ── render general ───────────────────────────────────────────────────────────
function _ceRender(){
  var ov=document.getElementById('campEd'); if(!ov||!CE) return;
  var c=CE.camp, of=CE.oferta;
  var estado=!CE.id?'Nueva':(c.activa===false?'Pausada':(c.mostrar_pestana===false?'Activa · pestaña oculta':'Activa'));
  var estCol=!CE.id?'#8a8a8a':(c.activa===false?'#d08b2f':'#3fa66b');
  var pest=_cePest();
  var h='<div class="ce-top">'+
    '<div class="ce-top-l"><button class="ce-x" onclick="campEditorCerrar()" title="Cerrar">✕</button>'+
      '<div><div class="ce-tit">'+(CE.id?'✏️ '+_ceEsc(c.nombre||'Campaña'):'➕ Nueva campaña')+'</div>'+
      '<div class="ce-sub"><span class="ce-pill" style="background:'+estCol+'">'+estado+'</span>'+(pest?' Pestaña: <b>'+_ceEsc(pest.nombre)+'</b>':' Sin pestaña todavía')+'</div></div></div>'+
    '<div class="ce-top-r">'+
      (pest?'<a class="btn btn-g" href="index.html?vista='+_ceEsc(pest.slug)+'" target="_blank" rel="noopener" style="font-size:.74rem" title="Abre el catálogo mostrando esta pestaña aunque esté oculta">👁 Vista previa</a>':'')+
      '<button class="btn btn-a" id="ceGuardar" onclick="campEditorGuardar()" style="font-size:.78rem;font-weight:700">💾 Guardar</button>'+
    '</div></div>'+
    '<div class="ce-pasos">'+CE_PASOS.map(function(p){ return '<div class="ce-paso'+(CE.paso===p.k?' act':'')+'" onclick="_ceIr(\''+p.k+'\')"><span>'+p.ic+'</span>'+p.n+_ceBadgePaso(p.k)+'</div>'; }).join('')+'</div>'+
    '<div class="ce-cuerpo" id="ceCuerpo">'+_ceCuerpo()+'</div>';
  ov.innerHTML=h;
  _ceDespues();
}
function _ceBadgePaso(k){
  if(k==='productos'){ var n=Object.keys(CE.prods).length; return n?'<i>'+n+'</i>':''; }
  if(k==='combos'){ return CE.combos.length?'<i>'+CE.combos.length+'</i>':''; }
  return '';
}
function _ceCuerpo(){
  switch(CE.paso){
    case 'datos': return _ceDatosHTML();
    case 'productos': return _ceProductosHTML();
    case 'combos': return _ceCombosHTML();
    case 'diseno': return _ceDisenoHTML();
    case 'publicar': return _cePublicarHTML();
  }
  return '';
}
function _ceDespues(){
  if(CE.paso==='datos'){ try{ _campFechasHintRefresh(); }catch(e){} }
  if(CE.paso==='diseno'){ try{ campRefreshPreview(); }catch(e){} try{ campPlantillaToggle(); }catch(e){} }
}

// ── paso 1: datos ────────────────────────────────────────────────────────────
function _ceDatosHTML(){
  var c=CE.camp, of=CE.oferta;
  var pests=(window._pestanasParaCampanias||[]);
  function f(iso){ if(!iso) return ['','']; var d=new Date(iso); if(isNaN(d)) return ['','']; var p=function(n){return (n<10?'0':'')+n;}; return [d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()), p(d.getHours())+':'+p(d.getMinutes())]; }
  var fd=f(of.fecha_desde), fh=f(of.fecha_hasta);
  var h='<div class="ce-grid2">'+
    '<div class="ce-caja"><div class="ce-h">1 · Nombre y pestaña</div>'+
      '<label class="ce-l">Nombre de la campaña</label><input class="fi" id="campNombre" maxlength="80" value="'+_ceEsc(c.nombre||'')+'" placeholder="Ej: Día de la Madre 2026" oninput="_ceSucio()">'+
      '<label class="ce-l">Descripción (solo para vos)</label><input class="fi" id="campDesc" maxlength="200" value="'+_ceEsc(c.descripcion||'')+'" oninput="_ceSucio()">'+
      '<label class="ce-l">Pestaña del catálogo donde se muestra</label>'+
      '<select class="fi" id="cePestana" onchange="_ceSucio()">'+
        '<option value="__nueva__"'+(!CE.pestana_id?' selected':'')+'>➕ Crear una pestaña nueva con el nombre de la campaña</option>'+
        pests.map(function(t){ return '<option value="'+t.id+'"'+(Number(CE.pestana_id)===Number(t.id)?' selected':'')+'>'+_ceEsc(t.nombre)+(t.activa===false?' (inactiva)':'')+'</option>'; }).join('')+
      '</select>'+
      '<label class="ce-chk"><input type="checkbox" id="campAbrirAlEntrar"'+(c.abrir_pestana_al_entrar?' checked':'')+' onchange="_ceSucio()"> Al entrar al catálogo, abrir esta pestaña directamente</label>'+
    '</div>'+
    '<div class="ce-caja"><div class="ce-h">2 · Cuándo</div>'+
      '<div class="ce-fechas"><div><label class="ce-l">Desde</label><div class="ce-fh"><input type="date" class="fi" id="campDesdeF" value="'+fd[0]+'" onchange="_ceSucio();_campFechasHintRefresh()"><input type="time" class="fi" id="campDesdeH" value="'+(fd[1]||'00:00')+'" onchange="_ceSucio();_campFechasHintRefresh()"></div></div>'+
      '<div><label class="ce-l">Hasta</label><div class="ce-fh"><input type="date" class="fi" id="campHastaF" value="'+fh[0]+'" onchange="_ceSucio();_campFechasHintRefresh()"><input type="time" class="fi" id="campHastaH" value="'+(fh[1]||'23:59')+'" onchange="_ceSucio();_campFechasHintRefresh()"></div></div></div>'+
      '<div class="ce-chips">'+[[1,'1 día'],[3,'3 días'],[7,'1 semana'],[15,'15 días'],[30,'1 mes'],[0,'Sin fin']].map(function(x){ return '<button type="button" class="ce-chip" onclick="_campDuracion('+x[0]+');_ceSucio()">'+x[1]+'</button>'; }).join('')+'</div>'+
      '<div id="campFechasHint" class="ce-hint"></div>'+
      '<div class="ce-hint">Sin fechas, la campaña queda vigente desde que la activás. Con fecha "desde" futura, arranca sola ese día.</div>'+
    '</div>'+
  '</div>'+
  '<div class="ce-caja" style="margin-top:.8rem"><div class="ce-h">3 · Cómo se descuenta</div>'+
    '<div class="ce-tipos">'+CE_TIPOS.map(function(t){ return '<label class="ce-tipo'+(CE.tipo===t.v?' act':'')+'"><input type="radio" name="ceTipo" value="'+t.v+'"'+(CE.tipo===t.v?' checked':'')+' onchange="_ceTipo(this.value)"><span class="ce-tipo-ic">'+t.ic+'</span><b>'+t.n+'</b><small>'+t.d+'</small></label>'; }).join('')+'</div>'+
    '<div id="ceMulti" style="display:'+(CE.tipo==='multixmenos'?'flex':'none')+';gap:.6rem;align-items:center;margin-top:.6rem;flex-wrap:wrap"><span class="ce-l" style="margin:0">Lleva</span><input class="fi" type="number" min="2" id="campMultiLleva" value="'+_ceEsc(CE.multi_lleva)+'" style="width:70px" oninput="_ceSucio()"><span class="ce-l" style="margin:0">y paga</span><input class="fi" type="number" min="1" id="campMultiPaga" value="'+_ceEsc(CE.multi_paga)+'" style="width:70px" oninput="_ceSucio()"></div>'+
    '<div class="ce-hint" style="margin-top:.5rem">Después, en <b>Productos</b>, podés cambiarle el precio a cualquiera por separado.</div>'+
    '<div class="ce-grid2" style="margin-top:.8rem">'+
      '<div><label class="ce-l">Etiqueta que sale en las tarjetas (opcional)</label><input class="fi" id="campEtiqueta" maxlength="30" value="'+_ceEsc(of.etiqueta||'')+'" placeholder="Ej: Día de la Madre · HOT SALE · 3x2" oninput="_ceSucio()"></div>'+
      '<div><label class="ce-l">Condiciones de pago (opcional)</label><input class="fi" id="campCondicionesPago" maxlength="120" value="'+_ceEsc(c.condiciones_pago||'')+'" placeholder="Ej: Precios de campaña abonando en efectivo" oninput="_ceSucio()"><label class="ce-chk"><input type="checkbox" id="campSoloEfectivoLocal"'+(c.solo_efectivo_local?' checked':'')+' onchange="_ceSucio()"> Solo efectivo / retiro en local</label></div>'+
    '</div>'+
  '</div>'+
  '<div class="ce-pie"><button class="btn btn-a" onclick="_ceIr(\'productos\')">Siguiente: elegir productos →</button></div>';
  return h;
}
function _ceTipo(v){ CE.tipo=v; _ceSucio(); document.querySelectorAll('.ce-tipo').forEach(function(l){ l.classList.toggle('act', l.querySelector('input').value===v); }); var m=document.getElementById('ceMulti'); if(m) m.style.display=(v==='multixmenos'?'flex':'none'); }

// lee lo que hay en el formulario del paso actual y lo guarda en CE (para cambiar de paso sin perder nada)
function _ceLeerFormulario(){
  if(!CE) return;
  var g=function(id){ var e=document.getElementById(id); return e?e.value:undefined; };
  var gc=function(id){ var e=document.getElementById(id); return e?!!e.checked:undefined; };
  if(CE.paso==='datos'){
    var c=CE.camp; if(g('campNombre')!==undefined) c.nombre=g('campNombre').trim(); if(g('campDesc')!==undefined) c.descripcion=g('campDesc').trim();
    var ps=g('cePestana'); if(ps!==undefined){ if(ps==='__nueva__'){ CE.pestana_id=null; CE.nuevaPestana=true; } else { CE.pestana_id=parseInt(ps); CE.nuevaPestana=false; } }
    if(gc('campAbrirAlEntrar')!==undefined) c.abrir_pestana_al_entrar=gc('campAbrirAlEntrar');
    try{ var fs=_campLeerFechas(); CE.oferta.fecha_desde=fs.desde; CE.oferta.fecha_hasta=fs.hasta; }catch(e){}
    if(g('campMultiLleva')!==undefined){ CE.multi_lleva=parseInt(g('campMultiLleva'))||0; CE.multi_paga=parseInt(g('campMultiPaga'))||0; }
    if(g('campEtiqueta')!==undefined) CE.oferta.etiqueta=g('campEtiqueta').trim();
    if(g('campCondicionesPago')!==undefined) c.condiciones_pago=g('campCondicionesPago').trim();
    if(gc('campSoloEfectivoLocal')!==undefined) c.solo_efectivo_local=gc('campSoloEfectivoLocal');
  }
  if(CE.paso==='diseno'){
    var c2=CE.camp;
    ['campTabLogoUrl','campTabColorFondo','campTabColorAcento','campTabColorTexto','campColorFondoPagina','campColorBotones','campImagenFondo','campTabPreset'].forEach(function(id){ var v=g(id); if(v!==undefined) c2[_ceCampoDe(id)]=v.trim()||null; });
    if(gc('campTabDestacada')!==undefined) c2.tab_destacada=gc('campTabDestacada');
    var pl=g('campPlantilla'); if(pl!==undefined){ c2.plantilla=pl||null; try{ c2.plantilla_textos=_campLeerPlantillaTextos(); }catch(e){} }
  }
}
function _ceCampoDe(id){ return {campTabLogoUrl:'tab_logo_url',campTabColorFondo:'tab_color_fondo',campTabColorAcento:'tab_color_acento',campTabColorTexto:'tab_color_texto',campColorFondoPagina:'color_fondo_pagina',campColorBotones:'color_botones',campImagenFondo:'imagen_fondo',campTabPreset:'tab_preset'}[id]; }

// ── paso 2: productos ────────────────────────────────────────────────────────
function _cePrecioNormal(p){ if(p&&parseFloat(p.precio_pestana)>0) return parseFloat(p.precio_pestana); try{ return calcP(p).pi||0; }catch(e){ return p.precio_min_ars||0; } }   // 2026-09-29: precio único primero
function _ceTipoEf(d){ return (d&&d.tipo)||CE.tipo; }
function _ceResultado(p,d){
  var r; try{ r=calcP(p); }catch(e){ r={pi:p.precio_min_ars||0,pe:p.precio_med_ars||0,pm:p.precio_may_ars||0}; }
  var t=_ceTipoEf(d), pi=r.pi||0, precio=null, txt='';
  if(t==='precio_unico'){ precio=parseFloat(d.precio_unico)||0; if(!precio){ return {precio:null,txt:'falta el precio',falta:true}; } }
  else if(t==='descuento_pct'){ var pct=parseFloat(d.descuento_pct)||0; if(!pct){ return {precio:null,txt:'falta el %',falta:true}; } precio=Math.round(pi*(1-pct/100)/100)*100; }
  else if(t==='x10_sin_minimo'){ precio=r.pm||pi; }
  else if(t==='x3_sin_minimo'){ precio=r.pe||pi; }
  else if(t==='multixmenos'){ var ll=parseInt(d.multi_lleva)||CE.multi_lleva, pa=parseInt(d.multi_paga)||CE.multi_paga; if(!ll||!pa||pa>=ll) return {precio:null,txt:'promo mal armada',falta:true}; precio=pi; txt='lleva '+ll+' paga '+pa+' · '+fmt(pi)+' c/u'; }
  if(!txt){ var dif=pi>0?Math.round((1-precio/pi)*100):0; txt=fmt(precio)+(dif>0?' <em>−'+dif+'%</em>':(dif<0?' <em style="color:#e06464">+'+(-dif)+'%</em>':'')); }
  return {precio:precio,txt:txt,falta:false};
}
// ventas, ritmo (por semana desde que llegó) y días desde la llegada
function _ceStats(p){
  var vend=(p.unidades_vendidas!=null)?(parseInt(p.unidades_vendidas)||0):((parseInt(p.vendido_david)||0)+(parseInt(p.vendido_facu)||0));
  var lleg=p.ultimo_ingreso_at||p.reingreso_at||p.created_at; var dias=null;
  if(lleg){ var t=new Date(lleg).getTime(); if(!isNaN(t)) dias=Math.max(0,Math.round((Date.now()-t)/86400000)); }
  var sem=dias==null?null:Math.max(1,dias/7);
  return {vend:vend, dias:dias, ritmo:sem?vend/sem:0, stock:parseInt(p.stock_actual)||0, reserva:parseInt(p.reserva)||0, precio:_cePrecioNormal(p), marca:(p.nombre||'').split(' - ')[0].trim(), cat:p.cat_catalogo||''};
}
var CE_ORDENES=[
  {v:'vend_desc',n:'🔥 Más vendidos'},{v:'vend_asc',n:'🧊 Menos vendidos'},
  {v:'ritmo_desc',n:'⚡ Se venden más rápido (por semana desde que llegaron)'},{v:'ritmo_asc',n:'🐢 Se venden más lento'},
  {v:'stock_desc',n:'📦 Más stock'},{v:'stock_asc',n:'📉 Menos stock'},
  {v:'llegada_desc',n:'🆕 Recién llegados'},{v:'llegada_asc',n:'⏳ Más tiempo en el local'},
  {v:'precio_desc',n:'💰 Precio más alto'},{v:'precio_asc',n:'🪙 Precio más bajo'},
  {v:'nombre',n:'🔤 Nombre A-Z'},{v:'marca',n:'🏷️ Marca A-Z'}
];
var CE_F_DEF={q:'',marca:'',cat:'',gen:'',stock:'con',lleg:'',orden:'vend_desc',estado:''};
function _ceF(k){ if(!CE[k]) CE[k]=JSON.parse(JSON.stringify(CE_F_DEF)); return CE[k]; }
function _ceFiltrosHTML(pref,f,esCamp){
  var marcas={}, cats={}; (prods||[]).forEach(function(p){ var st=_ceStats(p); if(st.marca) marcas[st.marca]=1; if(st.cat) cats[st.cat]=1; });
  var sel=function(id,opts,val,titulo){ return '<select class="fi ce-fsel" id="'+pref+id+'" title="'+titulo+'" onchange="_ceSetF(\''+pref+'\',\''+id+'\',this.value)">'+opts.map(function(o){ return '<option value="'+_ceEsc(o[0])+'"'+(String(val)===String(o[0])?' selected':'')+'>'+_ceEsc(o[1])+'</option>'; }).join('')+'</select>'; };
  var h='<div class="ce-ftxt"><input class="fi" id="'+pref+'Q" placeholder="'+(esCamp?'🔍 Buscar dentro de la campaña…':'🔍 Buscar por nombre o marca…')+'" value="'+_ceEsc(f.q)+'" oninput="_ceSetF(\''+pref+'\',\'q\',this.value)">'+(f.q?'<button class="ce-mini" onclick="_ceSetF(\''+pref+'\',\'q\',\'\')" title="Limpiar">✕</button>':'')+'</div>'+
    '<div class="ce-fbar">'+
      sel('Orden',CE_ORDENES.concat(esCamp?[['campana','📌 Fijados primero, después A-Z']]:[]).map(function(o){ return o.v?[o.v,o.n]:o; }),f.orden,'Ordenar por')+
      sel('Marca',[['','Todas las marcas']].concat(Object.keys(marcas).sort().map(function(m){ return [m,m]; })),f.marca,'Marca')+
      sel('Cat',[['','Todas las categorías']].concat(Object.keys(cats).sort().map(function(c){ return [c,c.charAt(0).toUpperCase()+c.slice(1)]; })),f.cat,'Categoría')+
      sel('Gen',[['','Todos los géneros'],['♀️','Femeninos'],['♂️','Masculinos'],['U','Unisex']],f.gen,'Género')+
      sel('Stock',[['','Cualquier stock'],['con','Con stock'],['sin','Sin stock'],['poco','Poco stock (1 a 3)'],['mucho','Mucho stock (10 o más)'],['reserva','Con reservas']],f.stock,'Stock')+
      sel('Lleg',[['','Llegaron cuando sea'],['15','Últimos 15 días'],['30','Últimos 30 días'],['90','Últimos 90 días'],['viejo','Más de 90 días']],f.lleg,'Llegada al local')+
      (esCamp?sel('Estado',[['','Todos los de la campaña'],['fijos','📌 Fijados arriba'],['propio','Con precio propio'],['campana','Según la campaña'],['sinprecio','⚠️ Sin precio cargado'],['etiqueta','Con etiqueta'],['sinstock','Sin stock']],f.estado,'Estado en la campaña'):'')+
      '<button class="ce-mini" onclick="_ceResetF(\''+pref+'\')" title="Borrar filtros">↺</button>'+
    '</div>';
  return h;
}
function _ceSetF(pref,k,v){ var f=_ceF(pref==='fc'?'fc':'fl'); f[k==='Q'?'q':k.toLowerCase()]=v; if(k==='q') f.q=v; if(pref==='fc') _ceBuscarRender(); else _ceRefrescarLista(); }
function _ceResetF(pref){ CE[pref==='fc'?'fc':'fl']=JSON.parse(JSON.stringify(CE_F_DEF)); if(pref==='fl') CE.fl.orden='campana'; if(pref==='fc') CE.fc.stock='con'; var b=document.getElementById(pref==='fc'?'ceFiltC':'ceFiltL'); if(b) b.innerHTML=_ceFiltrosHTML(pref,CE[pref==='fc'?'fc':'fl'],pref==='fl'); if(pref==='fc') _ceBuscarRender(); else _ceRefrescarLista(); }
function _cePasaFiltro(p,f,d){
  var st=_ceStats(p), q=(f.q||'').toLowerCase().trim();
  if(q && (p.nombre||'').toLowerCase().indexOf(q)<0 && st.marca.toLowerCase().indexOf(q)<0) return false;
  if(f.marca && st.marca!==f.marca) return false;
  if(f.cat && st.cat!==f.cat) return false;
  if(f.gen && p.genero!==f.gen) return false;
  if(f.stock==='con' && st.stock<=0) return false;
  if(f.stock==='sin' && st.stock>0) return false;
  if(f.stock==='poco' && !(st.stock>=1&&st.stock<=3)) return false;
  if(f.stock==='mucho' && st.stock<10) return false;
  if(f.stock==='reserva' && st.reserva<=0) return false;
  if(f.lleg){ if(st.dias==null) return false; if(f.lleg==='viejo'){ if(st.dias<=90) return false; } else if(st.dias>parseInt(f.lleg)) return false; }
  if(f.estado && d){
    if(f.estado==='fijos' && !d.orden) return false;
    if(f.estado==='propio' && !d.tipo) return false;
    if(f.estado==='campana' && d.tipo) return false;
    if(f.estado==='sinprecio' && !_ceResultado(p,d).falta) return false;
    if(f.estado==='etiqueta' && !(d.etiqueta||'').trim()) return false;
    if(f.estado==='sinstock' && st.stock>0) return false;
  }
  return true;
}
function _ceCmp(k){
  return function(a,b){
    var A=_ceStats(a.p||a), B=_ceStats(b.p||b);
    switch(k){
      case 'vend_desc': return B.vend-A.vend||A.marca.localeCompare(B.marca);
      case 'vend_asc': return A.vend-B.vend||A.marca.localeCompare(B.marca);
      case 'ritmo_desc': return B.ritmo-A.ritmo||B.vend-A.vend;
      case 'ritmo_asc': return A.ritmo-B.ritmo||A.vend-B.vend;
      case 'stock_desc': return B.stock-A.stock;
      case 'stock_asc': return A.stock-B.stock;
      case 'llegada_desc': return (A.dias==null?1e9:A.dias)-(B.dias==null?1e9:B.dias);
      case 'llegada_asc': return (B.dias==null?-1:B.dias)-(A.dias==null?-1:A.dias);
      case 'precio_desc': return B.precio-A.precio;
      case 'precio_asc': return A.precio-B.precio;
      case 'marca': return A.marca.localeCompare(B.marca)||_ceNom(a.p||a).localeCompare(_ceNom(b.p||b));
      case 'campana': { var oa=(a.d&&a.d.orden)||9999, ob=(b.d&&b.d.orden)||9999; if(oa!==ob) return oa-ob; return _ceNom(a.p||a).localeCompare(_ceNom(b.p||b)); }
      default: return _ceNom(a.p||a).localeCompare(_ceNom(b.p||b));
    }
  };
}
// productos de la campaña, en el orden que va a tener la pestaña (fijados primero)
function _ceOrdenados(){
  return Object.keys(CE.prods).map(function(pid){ return {pid:Number(pid), d:CE.prods[pid], p:_ceProd(pid)}; }).filter(function(x){ return !!x.p; }).sort(_ceCmp('campana'));
}
// productos de la campaña que pasan el filtro de la lista, en el orden elegido
function _ceListaFiltrada(){
  var f=_ceF('fl'); if(!CE.fl_init){ CE.fl_init=true; f.orden='campana'; f.stock=''; }
  return Object.keys(CE.prods).map(function(pid){ return {pid:Number(pid), d:CE.prods[pid], p:_ceProd(pid)}; }).filter(function(x){ return !!x.p && _cePasaFiltro(x.p,f,x.d); }).sort(_ceCmp(f.orden||'campana'));
}
function _ceStatsTxt(p){ var st=_ceStats(p); return 'vendidos '+st.vend+(st.dias!=null?' · '+(st.ritmo>=1?st.ritmo.toFixed(1):st.ritmo.toFixed(2))+'/sem · llegó hace '+st.dias+' d':'')+' · stock '+st.stock+(st.reserva?' (+'+st.reserva+' res.)':''); }
function _ceProductosHTML(){
  var fc=_ceF('fc'), fl=_ceF('fl'); if(!CE.fl_init){ CE.fl_init=true; fl.orden='campana'; fl.stock=''; }
  var lista=_ceListaFiltrada(), total=Object.keys(CE.prods).length;
  var tipoN=(CE_TIPOS.find(function(t){ return t.v===CE.tipo; })||{}).n||'';
  var h='<div class="ce-grid-prod">'+
    '<div class="ce-caja"><div class="ce-h">Agregar del catálogo</div>'+
      '<div id="ceFiltC">'+_ceFiltrosHTML('fc',fc,false)+'</div>'+
      '<div class="ce-hint">Tocá <b>+</b> para sumarlo a la campaña, o <b>＋ todos</b> para sumar todo lo que se ve. Salen hasta 80 resultados.</div>'+
      '<div id="ceBusca" class="ce-busca"></div>'+
    '</div>'+
    '<div class="ce-caja"><div class="ce-h" style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap">En la campaña <span class="ce-n" id="ceNTot">'+total+'</span>'+
      '<span style="font-size:.66rem;color:var(--tx3);font-weight:400">Precio general: <b>'+_ceEsc(tipoN)+'</b> (paso Datos)</span>'+
      '<span style="margin-left:auto;display:flex;gap:.3rem;flex-wrap:wrap">'+
        '<button class="ce-chip" onclick="_ceAplicarPctTodos()" title="Le pone el mismo % de descuento a todos los que se ven">％ a los que se ven</button>'+
        '<button class="ce-chip" onclick="_ceResetTodos()" title="Vuelven al precio general de la campaña">↺ Según campaña</button>'+
        '<button class="ce-chip" onclick="_ceQuitarTodos()" style="color:#e06464">✕ Quitar los que se ven</button></span></div>'+
      '<div id="ceFiltL">'+_ceFiltrosHTML('fl',fl,true)+'</div>'+
      '<div class="ce-hint">📌 <b>Arriba</b> los fija primeros en la pestaña, en el orden que elijas (⬆⬇). Los demás salen después, por nombre. <span id="ceNVis"></span></div>'+
      '<div id="ceLista">'+_ceListaHTML(lista,total)+'</div>'+
    '</div>'+
  '</div>'+
  '<div class="ce-pie"><button class="btn btn-g" onclick="_ceIr(\'datos\')">← Datos</button><button class="btn btn-a" onclick="_ceIr(\'combos\')">Siguiente: combos →</button></div>';
  setTimeout(_ceBuscarRender,0);
  return h;
}
function _ceListaHTML(lista,total){
  if(!total) return '<div class="ce-vacio">Todavía no hay productos. Buscá a la izquierda y tocá +.</div>';
  if(!lista.length) return '<div class="ce-vacio">Ninguno de los '+total+' cumple ese filtro.</div>';
  return lista.map(_ceFilaHTML).join('');
}
function _ceBuscarRender(){
  var box=document.getElementById('ceBusca'); if(!box||!CE) return;
  var f=_ceF('fc');
  if(!f.q && !f.marca && !f.cat && !f.gen && !f.lleg && (f.stock==='con'||!f.stock)){ box.innerHTML='<div class="ce-vacio">Escribí para buscar, o elegí una marca, categoría, género o llegada.<br>Después ordenalo por vendidos, ritmo, stock o precio.</div>'; return; }
  var res=(prods||[]).filter(function(p){ if(p.activo===false||p.oculto) return false; return _cePasaFiltro(p,f,null); }).sort(_ceCmp(f.orden||'vend_desc'));
  var n=res.length; res=res.slice(0,80);
  if(!n){ box.innerHTML='<div class="ce-vacio">Nada con ese filtro.</div>'; return; }
  var faltan=res.filter(function(p){ return !CE.prods[p.id]; }).map(function(p){ return p.id; });
  box.innerHTML='<div class="ce-bhead"><span>'+n+' resultado'+(n!==1?'s':'')+(n>80?' (se ven 80)':'')+'</span>'+(faltan.length?'<button class="ce-mini ce-mas" style="font-size:.66rem" onclick="_ceAgregarVarios(['+faltan.join(',')+'])">＋ todos ('+faltan.length+')</button>':'')+'</div>'+
    res.map(function(p){
    var en=!!CE.prods[p.id];
    return '<div class="ce-bfila'+(en?' en':'')+'">'+(p.imagen_url&&/^http/.test(p.imagen_url)?'<img src="'+_ceEsc(p.imagen_url)+'" loading="lazy">':'<span class="ce-noimg"></span>')+
      '<div class="ce-bnom"><b>'+_ceEsc(_ceNom(p))+'</b><small>'+fmt(_cePrecioNormal(p))+' · '+_ceStatsTxt(p)+'</small></div>'+
      (en?'<button class="ce-mini" onclick="_ceQuitar('+p.id+')" title="Quitar de la campaña">✓ en campaña</button>':'<button class="ce-mini ce-mas" onclick="_ceAgregar('+p.id+')">+</button>')+'</div>';
  }).join('');
}
function _ceFilaHTML(x){
  var p=x.p, d=x.d, pid=x.pid, res=_ceResultado(p,d), t=_ceTipoEf(d), propio=!!d.tipo;
  var val='';
  if(t==='precio_unico') val='<input class="fi ce-val" type="number" placeholder="precio" value="'+_ceEsc(d.precio_unico)+'" oninput="_ceVal('+pid+',\'precio_unico\',this.value)">';
  else if(t==='descuento_pct') val='<input class="fi ce-val" type="number" placeholder="%" min="1" max="90" value="'+_ceEsc(d.descuento_pct)+'" oninput="_ceVal('+pid+',\'descuento_pct\',this.value)">';
  else if(t==='multixmenos' && propio) val='<span class="ce-multi"><input class="fi ce-val" type="number" placeholder="lleva" value="'+_ceEsc(d.multi_lleva)+'" oninput="_ceVal('+pid+',\'multi_lleva\',this.value)">×<input class="fi ce-val" type="number" placeholder="paga" value="'+_ceEsc(d.multi_paga)+'" oninput="_ceVal('+pid+',\'multi_paga\',this.value)"></span>';
  return '<div class="ce-prod'+(d.orden?' fijo':'')+'" id="ceP'+pid+'">'+
    (p.imagen_url&&/^http/.test(p.imagen_url)?'<img src="'+_ceEsc(p.imagen_url)+'" loading="lazy">':'<span class="ce-noimg"></span>')+
    '<div class="ce-pinfo"><div class="ce-pnom">'+(d.orden?'<span class="ce-orden">#'+d.orden+'</span>':'')+_ceEsc(_ceNom(p))+'</div>'+
      '<div class="ce-pstats">'+_ceStatsTxt(p)+'</div>'+
      '<div class="ce-pprecio">Normal '+fmt(_cePrecioNormal(p))+' → <b class="'+(res.falta?'ce-falta':'')+'">'+res.txt+'</b></div>'+
      '<div class="ce-pctl">'+
        '<select class="fi ce-sel" onchange="_ceSetTipo('+pid+',this.value)">'+CE_TIPOS_PROD.map(function(o){ return '<option value="'+o.v+'"'+((d.tipo||'')===o.v?' selected':'')+'>'+o.n+'</option>'; }).join('')+'</select>'+val+
        '<input class="fi ce-etq" maxlength="18" placeholder="etiqueta" value="'+_ceEsc(d.etiqueta||'')+'" oninput="_ceVal('+pid+',\'etiqueta\',this.value)" title="Texto corto que sale en la tarjeta (ej: REGALO)">'+
      '</div></div>'+
    '<div class="ce-pacc">'+
      (d.orden?'<button class="ce-mini" onclick="_ceMover('+pid+',-1)" title="Subir">⬆</button><button class="ce-mini" onclick="_ceMover('+pid+',1)" title="Bajar">⬇</button><button class="ce-mini act" onclick="_ceFijar('+pid+',false)" title="Sacar de arriba">📌</button>'
              :'<button class="ce-mini" onclick="_ceFijar('+pid+',true)" title="Ponerlo arriba de todo">📌 Arriba</button>')+
      '<button class="ce-mini" onclick="_ceQuitar('+pid+')" title="Quitar de la campaña" style="color:#e06464">✕</button>'+
    '</div></div>';
}
function _ceRefrescarLista(){
  var l=document.getElementById('ceLista'); if(!l) return;
  var lista=_ceListaFiltrada(), total=Object.keys(CE.prods).length;
  l.innerHTML=_ceListaHTML(lista,total);
  var n=document.getElementById('ceNTot'); if(n) n.textContent=total;
  var v=document.getElementById('ceNVis'); if(v) v.textContent=(lista.length!==total)?('Se ven '+lista.length+' de '+total+'.'):'';
  _ceBuscarRender();
  var b=document.querySelector('.ce-paso:nth-child(2)'); if(b) b.innerHTML='<span>📦</span>Productos'+_ceBadgePaso('productos');
}
function _ceAgregar(pid){ if(CE.prods[pid]) return; CE.prods[pid]=_ceDatoDesde({}); _ceSucio(); _ceRefrescarLista(); }
function _ceAgregarVarios(ids){ (ids||[]).forEach(function(pid){ if(!CE.prods[pid]) CE.prods[pid]=_ceDatoDesde({}); }); _ceSucio(); _ceRefrescarLista(); toast('Se agregaron '+ids.length+' productos','tok'); }
function _ceQuitar(pid){ delete CE.prods[pid]; _ceCompactar(); _ceSucio(); _ceRefrescarLista(); }
function _ceQuitarTodos(){ var v=_ceListaFiltrada(); if(!v.length) return; bellConfirm('¿Sacar de la campaña los '+v.length+' productos que se ven?', function(){ v.forEach(function(x){ delete CE.prods[x.pid]; }); _ceCompactar(); _ceSucio(); _ceRefrescarLista(); }); }
function _ceResetTodos(){ _ceListaFiltrada().forEach(function(x){ var d=x.d; d.tipo=''; d.precio_unico=''; d.descuento_pct=''; d.multi_lleva=''; d.multi_paga=''; }); _ceSucio(); _ceRefrescarLista(); }
function _ceAplicarPctTodos(){ var v=_ceListaFiltrada(); if(!v.length) return; _bellePedir({titulo:'Descuento para '+v.length+' productos',label:'% de descuento',tipo:'number',valor:'20'}).then(function(r){ var pct=parseFloat(r); if(!pct) return; v.forEach(function(x){ x.d.tipo='descuento_pct'; x.d.descuento_pct=pct; }); _ceSucio(); _ceRefrescarLista(); }); }
function _ceSetTipo(pid,v){ var d=CE.prods[pid]; if(!d) return; d.tipo=v; if(v==='multixmenos'&&!d.multi_lleva){ d.multi_lleva=CE.multi_lleva; d.multi_paga=CE.multi_paga; } _ceSucio(); _ceRefrescarFila(pid); }
function _ceVal(pid,campo,v){ var d=CE.prods[pid]; if(!d) return; d[campo]=v; _ceSucio(); var f=document.getElementById('ceP'+pid); if(f){ var res=_ceResultado(_ceProd(pid),d); var b=f.querySelector('.ce-pprecio b'); if(b){ b.innerHTML=res.txt; b.className=res.falta?'ce-falta':''; } } }
function _ceRefrescarFila(pid){ var f=document.getElementById('ceP'+pid); if(!f) return; var tmp=document.createElement('div'); tmp.innerHTML=_ceFilaHTML({pid:pid,d:CE.prods[pid],p:_ceProd(pid)}); f.parentNode.replaceChild(tmp.firstChild,f); }
function _ceFijos(){ return _ceOrdenados().filter(function(x){ return x.d.orden; }); }
function _ceCompactar(){ _ceFijos().forEach(function(x,i){ x.d.orden=i+1; }); }
function _ceFijar(pid,si){ var d=CE.prods[pid]; if(!d) return; if(si){ d.orden=_ceFijos().length+1; } else { d.orden=null; } _ceCompactar(); _ceSucio(); _ceRefrescarLista(); }
function _ceMover(pid,dir){ var f=_ceFijos(); var i=f.findIndex(function(x){ return x.pid===Number(pid); }); var j=i+dir; if(i<0||j<0||j>=f.length) return; var a=f[i].d.orden; f[i].d.orden=f[j].d.orden; f[j].d.orden=a; _ceCompactar(); _ceSucio(); _ceRefrescarLista(); }

// ── paso 3: combos de la campaña ─────────────────────────────────────────────
// Un combo de campaña vive en la tabla combos con campania_id: así el carrito, la reserva de stock
// y el pedido funcionan igual que siempre. En la pestaña sale con las fotos de sus productos en
// abanico, los nombres juntos y un precio único; se puede fijar arriba de todo y darle un efecto.
var CE_EFECTOS=[{v:'abanico',n:'🪭 Abanico · una doblada para cada lado, se abren al pasar el mouse'},{v:'escalera',n:'🪜 Escalera · cada foto un escalón más arriba'},{v:'zigzag',n:'〽️ Zigzag · una arriba, una abajo'},{v:'flotar',n:'🎈 Flotar · suben y bajan suave'},{v:'latido',n:'💓 Latido · se agrandan de a una'},{v:'carrusel',n:'🔄 Carrusel · pasan al frente de a una'},{v:'balanceo',n:'🎐 Balanceo · se hamacan colgadas'},{v:'rebote',n:'🏀 Rebote · saltan de a una'},{v:'tambaleo',n:'👋 Tambaleo · se sacuden como saludando'},{v:'destello',n:'✨ Destello · se iluminan de a una'},{v:'entrada',n:'🚪 Entrada · aparecen deslizándose una tras otra'},{v:'zoom',n:'🔍 Zoom · se agranda la foto que tocás'}];
function _ceCargarCombos(){
  if(!CE) return;
  if(!CE.id){ CE.combos=[]; if(CE.paso==='combos') _ceRender(); return; }
  apiGet('combos','select=*,combo_items(id,producto_id,cantidad,producto_nombre,es_decan,precio_ref)&campania_id=eq.'+CE.id+'&order=orden.asc.nullslast,created_at.desc').then(function(rows){
    if(!CE) return;
    CE.combos=Array.isArray(rows)?rows:[];
    if(CE.paso==='combos') _ceRender(); else { var b=document.querySelector('.ce-paso:nth-child(3)'); if(b) b.innerHTML='<span>🧩</span>Combos'+_ceBadgePaso('combos'); }
  }).catch(function(){});
}
function _ceComboNombreCorto(p){ return _mPartesCE(p?p.nombre:'').nombre; }
function _mPartesCE(nombre){ var s=String(nombre||''); var i=s.indexOf(' - '); var resto=i>0?s.slice(i+3):s; return {nombre:(resto.split('|')[0]||resto).trim()}; }
function _ceComboTituloAuto(items){ return items.map(function(it){ var p=_ceProd(it.producto_id); return (it.cantidad>1?it.cantidad+'× ':'')+_ceComboNombreCorto(p).toUpperCase(); }).join(' + '); }
function _ceComboPorSeparado(items){ return items.reduce(function(s,it){ var p=_ceProd(it.producto_id); return s+(p?_cePrecioNormal(p):0)*(parseInt(it.cantidad)||1); },0); }
function _ceCombosHTML(){
  if(!CE.id) return '<div class="ce-caja"><div class="ce-h">Combos de la campaña</div><div class="ce-vacio">Primero guardá la campaña (paso Datos → Guardar). Después armás acá los combos.</div></div>'+
    '<div class="ce-pie"><button class="btn btn-g" onclick="_ceIr(\'productos\')">← Productos</button><button class="btn btn-a" onclick="_ceIr(\'diseno\')">Siguiente: diseño →</button></div>';
  var h='<div class="ce-grid2">'+
    '<div class="ce-caja"><div class="ce-h" style="display:flex;align-items:center;gap:.6rem;flex-wrap:wrap">Combos de la campaña <span class="ce-n">'+CE.combos.length+'</span>'+
      '<button class="btn btn-a" style="margin-left:auto;font-size:.74rem" onclick="_ceComboNuevo()">➕ Nuevo combo</button></div>'+
      '<div class="ce-hint">Salen <b>solo en esta campaña</b>, arriba de los productos, con las fotos de lo que incluyen. Podés fijar el orden y el efecto.</div>'+
      (CE.combos.length?'<div class="ce-combos" style="grid-template-columns:1fr">'+CE.combos.map(function(c){
        var items=(c.combo_items||[]); var fotos=items.map(function(i){ var p=_ceProd(i.producto_id); return p&&/^http/.test(p.imagen_url||'')?p.imagen_url:null; }).filter(Boolean).slice(0,3);
        var porSep=_ceComboPorSeparado(items.map(function(i){ return {producto_id:i.producto_id,cantidad:i.cantidad}; }));
        return '<div class="ce-combo'+(c.activo===false?' off':'')+(CE.cf&&CE.cf.id===c.id?' edit':'')+'">'+
          '<div class="ce-fanmini" data-n="'+(fotos.length||1)+'">'+(fotos.length?fotos.map(function(u,k){ return '<img src="'+_ceEsc(u)+'" style="--i:'+k+';--n:'+fotos.length+'">'; }).join(''):'<span class="ce-noimg"></span>')+'</div>'+
          '<div class="ce-cinfo"><b>'+(c.orden?'<span class="ce-orden">#'+c.orden+'</span>':'')+_ceEsc(c.nombre)+'</b>'+(c.etiqueta?' <span class="ce-etqv">'+_ceEsc(c.etiqueta)+'</span>':'')+
            '<div class="ce-cprecio"><b>'+fmt(c.precio)+'</b>'+(function(){ var sm=_ceComboSumas(items.map(function(i){ return {producto_id:i.producto_id,cantidad:i.cantidad}; })); return sm.pi?' <span style="color:var(--tx3)">· sep. lista '+fmt(sm.pi)+' / 3+ '+fmt(sm.pe)+' / VIP '+fmt(sm.pm)+'</span>':''; })()+(c.activo===false?' · <i style="color:#d08b2f">pausado</i>':'')+'</div>'+
            '<small>'+items.map(function(i){ return (i.cantidad>1?i.cantidad+'× ':'')+_ceEsc(_ceComboNombreCorto(_ceProd(i.producto_id))||i.producto_nombre||''); }).join(' · ')+' · efecto: '+_ceEsc(c.efecto||'abanico')+'</small>'+
            (c.pausado_por_stock?'<small style="display:block;color:#e06464;font-weight:700">⏸ Pausado solo por falta de stock'+(c.pausado_por_stock_motivo?' · '+_ceEsc(c.pausado_por_stock_motivo):'')+'. No vuelve hasta que lo actives.</small>':'')+'</div>'+
          '<div class="ce-pacc"><button class="ce-mini" onclick="_ceComboEditar('+c.id+')">✏ Editar</button><button class="ce-mini" onclick="_ceComboToggle('+c.id+','+(c.activo===false?'true':'false')+')">'+(c.activo===false?'▶ Activar':'⏸ Pausar')+'</button><button class="ce-mini" style="color:#e06464" onclick="_ceComboEliminar('+c.id+')">🗑</button></div></div>';
      }).join('')+'</div>':'<div class="ce-vacio">Todavía no hay combos. Tocá "Nuevo combo".</div>')+
    '</div>'+
    '<div class="ce-caja" id="ceComboForm">'+_ceComboFormHTML()+'</div>'+
  '</div>'+
  '<div class="ce-pie"><button class="btn btn-g" onclick="_ceIr(\'productos\')">← Productos</button><button class="btn btn-a" onclick="_ceIr(\'diseno\')">Siguiente: diseño →</button></div>';
  return h;
}
function _ceComboFormHTML(){
  var f=CE.cf;
  if(!f) return '<div class="ce-h">Armar un combo</div><div class="ce-vacio">Tocá <b>➕ Nuevo combo</b> o <b>✏ Editar</b> en uno de la lista.<br><br>Ejemplo: Angham + su Body Mist, con un precio único, fotos juntas y fijado arriba de todo.</div>';
  var enCamp=_ceOrdenados().filter(function(x){ return !f.items.some(function(it){ return Number(it.producto_id)===x.pid; }); });
  var precio=parseFloat(f.precio)||0;
  var h='<div class="ce-h">'+(f.id?'✏️ Editar combo':'➕ Nuevo combo')+'</div>'+
    '<label class="ce-l">1 · Qué incluye</label>'+
    (f.items.length?'<div class="ce-citems">'+f.items.map(function(it){ var p=_ceProd(it.producto_id); return '<div class="ce-citem">'+(p&&/^http/.test(p.imagen_url||'')?'<img src="'+_ceEsc(p.imagen_url)+'">':'<span class="ce-noimg"></span>')+'<div class="ce-bnom"><b>'+_ceEsc(p?_ceNom(p):('#'+it.producto_id))+'</b><small>'+(p?fmt(_cePrecioNormal(p))+' c/u · stock '+(p.stock_actual||0):'')+'</small></div><span class="ce-qty"><button class="ce-mini" onclick="_ceComboQty('+it.producto_id+',-1)">−</button><b>'+it.cantidad+'</b><button class="ce-mini" onclick="_ceComboQty('+it.producto_id+',1)">+</button></span><button class="ce-mini" style="color:#e06464" onclick="_ceComboQuitar('+it.producto_id+')">✕</button></div>'; }).join('')+'</div>':'<div class="ce-vacio" style="padding:.5rem">Todavía no elegiste nada.</div>')+
    (enCamp.length?'<div class="ce-l">De la campaña (tocá para sumar)</div><div class="ce-chips">'+enCamp.slice(0,30).map(function(x){ return '<button type="button" class="ce-chip" onclick="_ceComboAddProd('+x.pid+')">+ '+_ceEsc(_ceComboNombreCorto(x.p))+'</button>'; }).join('')+'</div>':'')+
    '<div class="ce-l">O buscá en todo el catálogo</div><input class="fi" id="ceCQ" placeholder="🔍 Ej: body mist angham" value="'+_ceEsc(f.q||'')+'" oninput="CE.cf.q=this.value;_ceComboBuscar()"><div id="ceCBusca" class="ce-busca" style="max-height:200px"></div>'+
    '<label class="ce-l">2 · Nombre del combo (sale grande como título; abajo va la lista de lo que trae)</label><input class="fi" id="ceCNombre" value="'+_ceEsc(f.nombre)+'" oninput="CE.cf.nombre=this.value;CE.cf.nombreAuto=false" placeholder="Ej: Dúo Angham · Kit Mamá Feliz">'+
    '<div class="ce-hint">Si lo dejás vacío se arma solo con los nombres (ANGHAM + BODY MIST). '+(f.nombreAuto?'':'<a href="#" onclick="CE.cf.nombreAuto=true;CE.cf.nombre=_ceComboTituloAuto(CE.cf.items);_ceComboFormRefrescar();return false">Volver al automático</a>')+'</div>'+
    '<div class="ce-grid2" style="margin-top:.2rem"><div><label class="ce-l">3 · Precio único del combo</label><input class="fi" type="number" id="ceCPrecio" value="'+_ceEsc(f.precio)+'" oninput="CE.cf.precio=this.value;_ceComboAhorro()"><div class="ce-hint" id="ceCAhorro">'+_ceComboAhorroTxt(f.items,precio)+'</div></div>'+
    '<div><label class="ce-l">Etiqueta (opcional)</label><input class="fi" id="ceCEtq" maxlength="22" value="'+_ceEsc(f.etiqueta)+'" oninput="CE.cf.etiqueta=this.value" placeholder="Ej: Regalo completo"></div></div>'+
    '<div class="ce-grid2"><div><label class="ce-l">4 · Efecto de las fotos</label><select class="fi" id="ceCEfecto" onchange="CE.cf.efecto=this.value">'+CE_EFECTOS.map(function(e){ return '<option value="'+e.v+'"'+(f.efecto===e.v?' selected':'')+'>'+e.n+'</option>'; }).join('')+'</select></div>'+
    '<div><label class="ce-l">5 · Posición arriba de todo</label><select class="fi" id="ceCOrden" onchange="CE.cf.orden=this.value"><option value="">Después de los otros combos</option>'+[1,2,3,4,5,6].map(function(n){ return '<option value="'+n+'"'+(String(f.orden)===String(n)?' selected':'')+'>'+(n===1?'Primero de todo':'Puesto '+n)+'</option>'; }).join('')+'</select></div></div>'+
    '<div class="ce-hint">Los combos siempre salen antes que los productos de la campaña; el puesto ordena entre combos.</div>'+
    '<div style="display:flex;gap:.5rem;margin-top:.8rem"><button class="btn btn-a" onclick="_ceComboGuardar()">💾 Guardar combo</button><button class="btn btn-g" onclick="_ceComboCancelar()">Cancelar</button></div>';
  setTimeout(_ceComboBuscar,0);
  return h;
}
// por separado en los tres precios (1 unidad, 3 o más, VIP) y cuánto ahorra el combo contra cada uno
function _ceComboSumas(items){ var s={pi:0,pe:0,pm:0}; items.forEach(function(it){ var p=_ceProd(it.producto_id); if(!p) return; var r; try{ r=calcP(p); }catch(e){ r={pi:p.precio_min_ars||0,pe:p.precio_med_ars||0,pm:p.precio_may_ars||0}; } if(parseFloat(p.precio_pestana)>0){ var _pu=parseFloat(p.precio_pestana); r={pi:_pu,pe:_pu,pm:_pu}; } var c=parseInt(it.cantidad)||1; s.pi+=(r.pi||0)*c; s.pe+=(r.pe||0)*c; s.pm+=(r.pm||0)*c; }); return s; }
function _ceComboAhorroTxt(items,precio){
  var s=_ceComboSumas(items); if(!s.pi) return '';
  var fila=function(n,v){ if(!precio) return '<div><span>'+n+'</span><b>'+fmt(v)+'</b></div>'; var d=v-precio; return '<div><span>'+n+'</span><b>'+fmt(v)+'</b>'+(d>0?'<em style="color:#3fa66b">ahorra '+fmt(d)+' ('+Math.round(d/v*100)+'%)</em>':'<em style="color:#e06464">no ahorra ('+(d===0?'igual':'+'+fmt(-d))+')</em>')+'</div>'; };
  return '<div class="ce-ahorro"><div class="ce-l" style="margin:0 0 .15rem">Por separado, según el precio que le toque al cliente:</div>'+fila('1 unidad',s.pi)+fila('3 o más',s.pe)+fila('Precio VIP (10+)',s.pm)+'</div>';
}
function _ceComboAhorro(){ var e=document.getElementById('ceCAhorro'); if(e&&CE.cf) e.innerHTML=_ceComboAhorroTxt(CE.cf.items,parseFloat(CE.cf.precio)||0); }
function _ceComboFormRefrescar(){ var box=document.getElementById('ceComboForm'); if(box) box.innerHTML=_ceComboFormHTML(); }
function _ceComboNuevo(){ CE.cf={id:null,nombre:'',nombreAuto:true,items:[],precio:'',etiqueta:'',efecto:'abanico',orden:'',q:''}; _ceComboFormRefrescar(); var q=document.getElementById('ceCQ'); if(q) q.focus(); }
function _ceComboEditar(id){ var c=CE.combos.find(function(x){ return x.id===id; }); if(!c) return; CE.cf={id:c.id,nombre:c.nombre||'',nombreAuto:false,items:(c.combo_items||[]).filter(function(i){ return !i.es_decan; }).map(function(i){ return {producto_id:i.producto_id,cantidad:parseInt(i.cantidad)||1}; }),precio:c.precio||'',etiqueta:c.etiqueta||'',efecto:c.efecto||'abanico',orden:c.orden||'',q:''}; _ceRender(); }
function _ceComboCancelar(){ CE.cf=null; _ceRender(); }
function _ceComboAddProd(pid){ if(!CE.cf) return; var it=CE.cf.items.find(function(x){ return Number(x.producto_id)===Number(pid); }); if(it) it.cantidad++; else CE.cf.items.push({producto_id:Number(pid),cantidad:1}); if(CE.cf.nombreAuto) CE.cf.nombre=_ceComboTituloAuto(CE.cf.items); CE.cf.q=''; _ceComboFormRefrescar(); }
function _ceComboQty(pid,d){ var it=CE.cf&&CE.cf.items.find(function(x){ return Number(x.producto_id)===Number(pid); }); if(!it) return; it.cantidad=Math.max(1,it.cantidad+d); if(CE.cf.nombreAuto) CE.cf.nombre=_ceComboTituloAuto(CE.cf.items); _ceComboFormRefrescar(); }
function _ceComboQuitar(pid){ if(!CE.cf) return; CE.cf.items=CE.cf.items.filter(function(x){ return Number(x.producto_id)!==Number(pid); }); if(CE.cf.nombreAuto) CE.cf.nombre=_ceComboTituloAuto(CE.cf.items); _ceComboFormRefrescar(); }
function _ceComboBuscar(){
  var box=document.getElementById('ceCBusca'); if(!box||!CE.cf) return;
  var q=(CE.cf.q||'').toLowerCase().trim(); if(q.length<2){ box.innerHTML=''; return; }
  var res=(prods||[]).filter(function(p){ return p.activo!==false && !p.oculto && (p.nombre||'').toLowerCase().indexOf(q)>=0; }).slice(0,20);
  box.innerHTML=res.length?res.map(function(p){ return '<div class="ce-bfila">'+(p.imagen_url&&/^http/.test(p.imagen_url)?'<img src="'+_ceEsc(p.imagen_url)+'">':'<span class="ce-noimg"></span>')+'<div class="ce-bnom"><b>'+_ceEsc(_ceNom(p))+'</b><small>'+fmt(_cePrecioNormal(p))+' · stock '+(p.stock_actual||0)+'</small></div><button class="ce-mini ce-mas" onclick="_ceComboAddProd('+p.id+')">+</button></div>'; }).join(''):'<div class="ce-vacio">Nada con ese nombre.</div>';
}
function _ceComboGuardar(){
  var f=CE.cf; if(!f) return;
  var nom=(document.getElementById('ceCNombre')||{}).value; if(nom!=null) f.nombre=nom.trim();
  var pr=parseFloat((document.getElementById('ceCPrecio')||{}).value)||parseFloat(f.precio)||0; f.precio=pr;
  if(!f.items.length){ toast('Elegí al menos un producto','terr'); return; }
  if(!f.nombre){ f.nombre=_ceComboTituloAuto(f.items); }
  if(!pr){ toast('Ponele el precio del combo','terr'); return; }
  var porSep=_ceComboPorSeparado(f.items);
  var _guardar=function(){
  var existente=f.id?CE.combos.find(function(x){ return x.id===f.id; }):null;
  var primera=null; f.items.forEach(function(it){ var p=_ceProd(it.producto_id); if(!primera && p && /^http/.test(p.imagen_url||'')) primera=p.imagen_url; });
  // 2026-09-29: al editar no se pisan la oferta, el "mostrar en inicio", las otras pestañas ni la foto que se hayan puesto desde la pestaña Combos
  var data={nombre:f.nombre, precio:Math.round(pr), activo:existente?(existente.activo!==false):false,
    campania_id:CE.id, orden:f.orden?parseInt(f.orden):null, efecto:f.efecto||'abanico', etiqueta:(f.etiqueta||'').trim()||null,
    descripcion:f.items.map(function(it){ var p=_ceProd(it.producto_id); return (it.cantidad>1?it.cantidad+'× ':'')+(p?p.nombre:''); }).join(' + ')};
  if(!existente){ data.precio_oferta=null; data.pestanas_ids=[Number(CE.pestana_id)]; data.mostrar_en_inicio=false; data.imagen_url=primera||null; }
  else { var _pids=(existente.pestanas_ids||[]).map(Number); if(_pids.indexOf(Number(CE.pestana_id))<0) data.pestanas_ids=_pids.concat([Number(CE.pestana_id)]); if(!existente.imagen_url) data.imagen_url=primera||null; }
  var btn=document.querySelector('#ceComboForm .btn-a'); if(btn){ btn.disabled=true; btn.textContent='Guardando…'; }
  var pC=f.id?apiPatch('combos',data,'id=eq.'+f.id):apiPost('combos',data);
  pC.then(function(res){
    var id=f.id||((Array.isArray(res)?res[0]:res)||{}).id; if(!id) throw new Error('No se pudo obtener el id del combo');
    f.id=id;   // 2026-12-19: si lo que sigue falla, "Reintentar" sigue con ESTE combo (antes creaba otro, vacío y con el mismo nombre)
    // 2026-09-29: primero se insertan los ítems nuevos y recién después se borran los viejos (antes al revés: si fallaba a mitad
    // quedaba un combo vacío y activo). Los decants que se hayan agregado desde la pestaña Combos se conservan.
    var viejos=(existente&&existente.combo_items||[]);
    var filas=f.items.map(function(it){ var p=_ceProd(it.producto_id); var pi=p?_cePrecioNormal(p):0; return {combo_id:id, producto_id:Number(it.producto_id), cantidad:parseInt(it.cantidad)||1, producto_nombre:p?p.nombre:('#'+it.producto_id), es_decan:false, precio_ref:Math.round(pi)}; });
    viejos.filter(function(v){ return v.es_decan; }).forEach(function(v){ filas.push({combo_id:id, producto_id:Number(v.producto_id), cantidad:parseInt(v.cantidad)||1, producto_nombre:v.producto_nombre||'', es_decan:true, precio_ref:Math.round(v.precio_ref||0)}); });
    // 2026-12-19: los renglones que había se leen de la BASE justo antes de insertar los nuevos. Antes se tomaban de la
    // lista en memoria, que no traía su id: al editar un combo no se borraba nada y quedaba cada producto DOS veces.
    return apiGet('combo_items','select=id&combo_id=eq.'+id).then(function(prev){
      if(!Array.isArray(prev)) throw new Error('No se pudieron leer los productos actuales del combo');
      var idsViejos=prev.map(function(v){ return v.id; }).filter(function(x){ return x!=null; });
      return apiPost('combo_items',filas).then(function(){
        if(idsViejos.length) return apiDelete('combo_items','id=in.('+idsViejos.join(',')+')');
      });
    }).then(function(){ if(!existente && f.activoInicial!==false) return apiPatch('combos',{activo:true},'id=eq.'+id); });
  }).then(function(){ toast('🧩 Combo guardado','tok'); CE.cf=null; _ceCargarCombos(); try{ if(typeof loadCombos==='function') loadCombos(); }catch(e){} })
  .catch(function(e){ console.error('[campEditor] combo:',e); toast('Error al guardar el combo: '+(e.message||e),'terr'); var b=document.querySelector('#ceComboForm .btn-a'); if(b){ b.disabled=false; b.textContent='💾 Guardar combo'; } });
  };
  // Sin ahorro respecto a comprar por separado: se pregunta con el modal propio
  if(porSep && pr>=porSep){ bellConfirm('El combo sale '+fmt(pr)+' y por separado '+fmt(porSep)+': no hay ahorro. ¿Guardar igual?', _guardar); }
  else _guardar();
}
function _ceComboToggle(id,activo){
  var _aplicar=function(){ apiPatch('combos',{activo:activo},'id=eq.'+id).then(function(){ toast(activo?'Combo activado':'Combo pausado','tok'); _ceCargarCombos(); }).catch(function(e){ toast('Error: '+e.message,'terr'); }); };
  if(activo){ var c=CE.combos.find(function(x){ return x.id===id; }); var arm=c?_ceComboArmables(c):1; if(arm<=0){ bellConfirm('A este combo no le alcanza el stock de algún producto: va a volver a pausarse solo con el próximo movimiento. ¿Activar igual?', _aplicar); return; } }
  _aplicar(); }
function _ceComboArmables(c){ var m=Infinity; (c.combo_items||[]).forEach(function(i){ if(i.es_decan)return; var p=_ceProd(i.producto_id); var cabe=p?Math.floor((p.stock_actual||0)/(parseInt(i.cantidad)||1)):0; if(cabe<m)m=cabe; }); return m===Infinity?0:m; }
function _ceComboEliminar(id){ var c=CE.combos.find(function(x){ return x.id===id; }); bellConfirm('¿Eliminar el combo "'+(c?c.nombre:id)+'"? No se puede deshacer.', function(){ _comboPedidosPendientes(id).then(function(pend){ if(pend.length){ toast('No se puede eliminar: lo tienen '+pend.length+' pedido(s) pendiente(s) ('+pend.slice(0,3).join(', ')+'). Pausalo en vez de borrarlo.','twarn',7000); return; } return apiDelete('combo_items','combo_id=eq.'+id).then(function(){ return apiDelete('combos','id=eq.'+id); }).then(function(){ toast('Combo eliminado','tok'); if(CE.cf&&CE.cf.id===id) CE.cf=null; _ceCargarCombos(); }).catch(function(e){ toast('Error: '+e.message,'terr'); }); }); }); }

// ── paso 4: diseño ───────────────────────────────────────────────────────────
function _ceDisenoHTML(){
  var c=CE.camp;
  var presets=CAMP_PRESETS_VISUAL||{}; var cats={}; Object.keys(presets).forEach(function(k){ var p=presets[k]; (cats[p.cat||'Otros']=cats[p.cat||'Otros']||[]).push(k); });
  var h='<div class="ce-grid2">'+
    '<div class="ce-caja"><div class="ce-h">Cómo se ve la pestaña</div>'+
      '<div class="ce-l">Estilos listos (tocá uno y después ajustá lo que quieras)</div>'+
      Object.keys(cats).map(function(cat){ return '<div class="ce-cat">'+_ceEsc(cat)+'</div><div class="ce-chips">'+cats[cat].map(function(k){ var p=presets[k]; return '<button type="button" class="ce-chip" style="background:linear-gradient(135deg,'+p.fondo+','+p.acento+');color:'+(p.texto||'#fff')+';border-color:transparent" onclick="campAplicarPreset(\''+k+'\');_ceSucio()">'+_ceEsc(p.nombre||k)+'</button>'; }).join('')+'</div>'; }).join('')+
      '<div class="ce-fila-f" style="margin-top:.6rem">'+
        '<div><label class="ce-l">Fondo</label><input type="color" id="campTabColorFondoPicker" value="'+_ceEsc(c.tab_color_fondo||'#ff5722')+'" oninput="campSyncColor(\'fondo\',this.value);_ceSucio()"><input type="hidden" id="campTabColorFondo" value="'+_ceEsc(c.tab_color_fondo||'')+'"></div>'+
        '<div><label class="ce-l">Acento</label><input type="color" id="campTabColorAcentoPicker" value="'+_ceEsc(c.tab_color_acento||'#e64a19')+'" oninput="campSyncColor(\'acento\',this.value);_ceSucio()"><input type="hidden" id="campTabColorAcento" value="'+_ceEsc(c.tab_color_acento||'')+'"></div>'+
        '<div><label class="ce-l">Texto</label><input type="color" id="campTabColorTextoPicker" value="'+_ceEsc(c.tab_color_texto||'#ffffff')+'" oninput="campSyncColor(\'texto\',this.value);_ceSucio()"><input type="hidden" id="campTabColorTexto" value="'+_ceEsc(c.tab_color_texto||'')+'"></div>'+
      '</div>'+
      '<label class="ce-l">Logo de la pestaña (PNG con fondo transparente, opcional)</label>'+
      '<div class="ce-fila-f"><input class="fi" id="campTabLogoUrl" value="'+_ceEsc(c.tab_logo_url||'')+'" placeholder="Subí un PNG o pegá una URL" oninput="campRefreshPreview();_ceSucio()" style="flex:1"><label class="btn btn-g" style="cursor:pointer;font-size:.72rem">📷 Subir<input type="file" id="campLogoFile" accept="image/png" style="display:none" onchange="campSubirLogo(this);_ceSucio()"></label></div>'+
      '<span id="campLogoUploadStatus" class="ce-hint"></span>'+
      '<label class="ce-chk"><input type="checkbox" id="campTabDestacada"'+(c.tab_destacada?' checked':'')+' onchange="campRefreshPreview();_ceSucio()"> ⭐ Pestaña destacada (va primera y late)</label>'+
      '<div class="ce-l">Así se ve en la barra</div><div id="campPreviewWrap" class="ce-preview"></div>'+
      '<input type="hidden" id="campTabPreset" value="'+_ceEsc(c.tab_preset||'')+'">'+
    '</div>'+
    '<div class="ce-caja"><div class="ce-h">Cómo se ve el contenido</div>'+
      _campPlantillaHTML(c)+
      '<details class="ce-det"><summary>Colores de la página y fondo (avanzado)</summary>'+
        '<div class="ce-fila-f"><div><label class="ce-l">Fondo de la página</label><input class="fi" id="campColorFondoPagina" value="'+_ceEsc(c.color_fondo_pagina||'')+'" placeholder="auto" oninput="_ceSucio()"></div><div><label class="ce-l">Botones</label><input class="fi" id="campColorBotones" value="'+_ceEsc(c.color_botones||'')+'" placeholder="auto" oninput="_ceSucio()"></div></div>'+
        '<label class="ce-l">Imagen de fondo (1920×1080, fija al scrollear)</label>'+
        '<div class="ce-fila-f"><input class="fi" id="campImagenFondo" value="'+_ceEsc(c.imagen_fondo||'')+'" placeholder="Subí una imagen o pegá una URL" oninput="_ceSucio()" style="flex:1"><label class="btn btn-g" style="cursor:pointer;font-size:.72rem">📷 Subir<input type="file" accept="image/*" style="display:none" onchange="campUploadFondo(this);_ceSucio()"></label></div>'+
        '<span id="campFondoStatus" class="ce-hint" style="display:none"></span><div id="campFondoPrev"></div>'+
        '<input type="hidden" id="campColorFondoFiltros" value="'+_ceEsc(c.color_fondo_filtros||'')+'"><input type="hidden" id="campColorFondoCards" value="'+_ceEsc(c.color_fondo_cards||'')+'"><input type="hidden" id="campColorBordeCards" value="'+_ceEsc(c.color_borde_cards||'')+'">'+
      '</details>'+
    '</div>'+
  '</div>'+
  '<div class="ce-pie"><button class="btn btn-g" onclick="_ceIr(\'combos\')">← Combos</button><button class="btn btn-a" onclick="_ceIr(\'publicar\')">Siguiente: publicar →</button></div>';
  return h;
}

// ── paso 5: publicar ─────────────────────────────────────────────────────────
function _cePublicarHTML(){
  var c=CE.camp, of=CE.oferta, pest=_cePest();
  var n=Object.keys(CE.prods).length, faltan=_ceOrdenados().filter(function(x){ return _ceResultado(x.p,x.d).falta; }).length;
  var fechas=(of.fecha_desde||of.fecha_hasta)?((of.fecha_desde?'desde '+new Date(of.fecha_desde).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'desde ya')+(of.fecha_hasta?' hasta '+new Date(of.fecha_hasta).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):' sin fin')):'sin fechas (vigente desde que se activa)';
  var tipoN=(CE_TIPOS.find(function(t){ return t.v===CE.tipo; })||{}).n||CE.tipo;
  var avisos=[];
  if(!c.nombre) avisos.push('Falta el nombre.');
  if(!n) avisos.push('No hay productos en la campaña.');
  if(faltan) avisos.push(faltan+' producto'+(faltan>1?'s':'')+' sin precio o % cargado.');
  if(!CE.id) avisos.push('Todavía no está guardada: tocá Guardar.');
  var h='<div class="ce-grid2">'+
    '<div class="ce-caja"><div class="ce-h">Resumen</div>'+
      '<div class="ce-res"><div><span>Campaña</span><b>'+_ceEsc(c.nombre||'—')+'</b></div>'+
      '<div><span>Pestaña</span><b>'+(pest?_ceEsc(pest.nombre):(CE.nuevaPestana?'se crea al guardar':'—'))+'</b></div>'+
      '<div><span>Vigencia</span><b>'+_ceEsc(fechas)+'</b></div>'+
      '<div><span>Descuento</span><b>'+_ceEsc(tipoN)+(CE.tipo==='multixmenos'?' ('+CE.multi_lleva+'×'+CE.multi_paga+')':'')+'</b></div>'+
      '<div><span>Productos</span><b>'+n+(faltan?' <i class="ce-falta">('+faltan+' sin precio)</i>':'')+'</b></div>'+
      '<div><span>Combos</span><b>'+CE.combos.length+'</b></div>'+
      '<div><span>Plantilla</span><b>'+(c.plantilla==='madre'?'💐 Día de la Madre':c.plantilla==='cyber'?'⚡ CyberMonday (todo el catálogo)':'Lista normal')+'</b></div></div>'+
      (avisos.length?'<div class="ce-avisos">'+avisos.map(function(a){ return '<div>⚠️ '+_ceEsc(a)+'</div>'; }).join('')+'</div>':'<div class="ce-ok">✅ Todo listo para publicar.</div>')+
    '</div>'+
    '<div class="ce-caja"><div class="ce-h">Estado</div>'+
      (CE.id?(
        '<label class="ce-sw"><input type="checkbox" '+(c.activa!==false?'checked':'')+' onchange="_ceEstado(\'activa\',this.checked)"><span></span> Campaña activa <small>Pausada no se ve en ningún lado, aunque tenga fechas.</small></label>'+
        '<label class="ce-sw"><input type="checkbox" '+(c.mostrar_pestana!==false?'checked':'')+' onchange="_ceEstado(\'pestana\',this.checked)"><span></span> Mostrar la pestaña en el catálogo <small>Apagada, solo la ves con la vista previa.</small></label>'+
        (pest?'<a class="btn btn-g" href="index.html?vista='+_ceEsc(pest.slug)+'" target="_blank" rel="noopener" style="font-size:.76rem;margin-top:.5rem;display:inline-block">👁 Abrir la vista previa</a><div class="ce-hint">La vista previa muestra la pestaña aunque esté oculta o pausada. Nadie más la ve.</div>':'')
      ):'<div class="ce-vacio">Guardá la campaña para poder activarla.</div>')+
    '</div>'+
  '</div>'+
  '<div class="ce-pie"><button class="btn btn-g" onclick="_ceIr(\'diseno\')">← Diseño</button><button class="btn btn-a" onclick="campEditorGuardar()">💾 Guardar</button></div>';
  return h;
}
function _ceEstado(que,val){
  if(!CE||!CE.id) return;
  var fn=que==='activa'?toggleCampaniaActiva:toggleMostrarPestanaCamp;
  try{ fn(CE.id,val); }catch(e){ toast('Error: '+e.message,'terr'); return; }
  if(que==='activa') CE.camp.activa=val; else CE.camp.mostrar_pestana=val;
  setTimeout(function(){ if(CE){ var c=(window._campaniasData||[]).find(function(x){ return x.id===CE.id; }); if(c){ CE.camp.activa=c.activa; CE.camp.mostrar_pestana=c.mostrar_pestana; } _ceRender(); } },900);   // 2026-12-19: solo esos dos datos (antes se reemplazaba todo y se perdía lo editado sin guardar en Datos y Diseño)
}

// ── guardar todo ─────────────────────────────────────────────────────────────
function campEditorGuardar(){
  if(!CE) return;
  _ceLeerFormulario();
  var c=CE.camp;
  if(!c.nombre){ toast('Ponele un nombre a la campaña','terr'); CE.paso='datos'; _ceRender(); return; }
  if(CE.tipo==='multixmenos' && (!(CE.multi_lleva>CE.multi_paga) || !(CE.multi_paga>0))){ toast('Promo: "lleva" tiene que ser mayor que "paga"','terr'); CE.paso='datos'; _ceRender(); return; }
  if(CE.oferta.fecha_desde && CE.oferta.fecha_hasta && CE.oferta.fecha_desde>=CE.oferta.fecha_hasta){ toast('La fecha "hasta" tiene que ser posterior a "desde"','terr'); CE.paso='datos'; _ceRender(); return; }
  var faltan=_ceOrdenados().filter(function(x){ return _ceResultado(x.p,x.d).falta; });
  var _guardar=function(){
  var btn=document.getElementById('ceGuardar'); if(btn){ btn.disabled=true; btn.textContent='Guardando…'; }
  var pPest=Promise.resolve(CE.pestana_id);
  if(!CE.pestana_id){
    var base=_ceSlug(c.nombre), slugs=(window._pestanasParaCampanias||[]).map(function(t){ return t.slug; }), slug=base, k=2; while(slugs.indexOf(slug)>=0){ slug=base+'-'+(k++); }
    var maxO=Math.max.apply(null,[0].concat((window._pestanasParaCampanias||[]).map(function(t){ return parseInt(t.orden)||0; })));
    pPest=apiPost('pestanas_catalogo',{nombre:c.nombre,slug:slug,orden:maxO+1,activa:true}).then(function(res){ var row=Array.isArray(res)?res[0]:res; if(!row||!row.id) throw new Error('No se pudo crear la pestaña'); (window._pestanasParaCampanias=window._pestanasParaCampanias||[]).push(row); return row.id; });
  }
  pPest.then(function(pestId){
    CE.pestana_id=pestId; CE.nuevaPestana=false;
    var esNueva=!CE.id;
    var campData={nombre:c.nombre, descripcion:c.descripcion||null, pestana_id:pestId, abrir_pestana_al_entrar:!!c.abrir_pestana_al_entrar,
      activa:esNueva?false:(c.activa!==false), mostrar_pestana:esNueva?false:(c.mostrar_pestana!==false),
      tab_logo_url:c.tab_logo_url||null, tab_color_fondo:c.tab_color_fondo||null, tab_color_acento:c.tab_color_acento||null, tab_color_texto:c.tab_color_texto||null,
      tab_destacada:!!c.tab_destacada, tab_preset:c.tab_preset||null,
      color_fondo_pagina:c.color_fondo_pagina||null, color_fondo_filtros:c.color_fondo_filtros||null, color_fondo_cards:c.color_fondo_cards||null, color_borde_cards:c.color_borde_cards||null, color_botones:c.color_botones||null,
      imagen_fondo:c.imagen_fondo||null, plantilla:c.plantilla||null, plantilla_textos:c.plantilla_textos||null,
      solo_efectivo_local:!!c.solo_efectivo_local, condiciones_pago:c.condiciones_pago||null};
    // 2026-12-19: en una campaña que ya existe NO se mandan "activa" ni "mostrar pestaña" (los cambian sus interruptores y el
    // reloj de la base: mandarlos acá pisaba un cierre o una activación hechos con la pantalla abierta), y de plantilla_textos
    // se conserva lo que escribe la base (rot = ajustes de la rotación de stock; arbol).
    var _pre=Promise.resolve(null);
    if(!esNueva){
      delete campData.activa; delete campData.mostrar_pestana;
      _pre=apiGet('ofertas_campanias','select=plantilla_textos&id=eq.'+CE.id).then(function(rw){
        if(!Array.isArray(rw)) throw new Error('No se pudo leer la campaña antes de guardar');
        var act=rw[0]&&rw[0].plantilla_textos; try{ if(typeof act==='string') act=JSON.parse(act); }catch(e){ act=null; }
        if(act && typeof act==='object'){
          var nuevo=campData.plantilla_textos; try{ if(typeof nuevo==='string') nuevo=JSON.parse(nuevo); }catch(e){ nuevo=null; }
          var out=(nuevo && typeof nuevo==='object')?JSON.parse(JSON.stringify(nuevo)):null;
          ['rot','arbol'].forEach(function(k){ if(act[k]!==undefined){ out=out||{}; out[k]=act[k]; } });
          campData.plantilla_textos=out;
        }
      });
    }
    return _pre.then(function(){ return CE.id?apiPatch('ofertas_campanias',campData,'id=eq.'+CE.id):apiPost('ofertas_campanias',campData); }).then(function(res){
      var id=CE.id||((Array.isArray(res)?res[0]:res)||{}).id; if(!id) throw new Error('No se pudo obtener el id de la campaña');
      CE.id=id; Object.assign(CE.camp,campData,{id:id});
      var ofData={campania_id:id, producto_id:null, tipo:CE.tipo, precio_unico:null, descuento_pct:null,
        multi_lleva:CE.tipo==='multixmenos'?CE.multi_lleva:null, multi_paga:CE.tipo==='multixmenos'?CE.multi_paga:null,
        fecha_desde:CE.oferta.fecha_desde||null, fecha_hasta:CE.oferta.fecha_hasta||null, etiqueta:CE.oferta.etiqueta||null};
      var ofEx=CE.oferta&&CE.oferta.id;
      if(!ofEx) ofData.activa=true;
      var pOf=ofEx?apiPatch('ofertas',ofData,'id=eq.'+ofEx):apiPost('ofertas',ofData);
      return pOf.then(function(r2){ if(!ofEx){ var o=(Array.isArray(r2)?r2[0]:r2)||{}; CE.oferta=Object.assign({},ofData,o); } else Object.assign(CE.oferta,ofData); return _ceGuardarProductos(id); });
    });
  }).then(function(){
    CE.sucio=false; CE.prodsOrig=JSON.parse(JSON.stringify(CE.prods));
    try{ if(CE && CE.id && !CE._activaInicial && CE.camp && CE.camp.activa!==false){ _campLogPublicada(CE.id, CE.camp.nombre||''); CE._activaInicial=true; } }catch(e){}
    toast('💾 Campaña guardada','tok');
    if(typeof loadOfertasAdmin==='function') loadOfertasAdmin();
    setTimeout(function(){ if(CE){ var cc=(window._campaniasData||[]).find(function(x){ return x.id===CE.id; }); if(cc) CE.camp=cc; _ceRender(); _ceCargarCombos(); } },700);
  }).catch(function(e){
    console.error('[campEditor] guardar:',e); toast('Error al guardar: '+(e.message||e),'terr');
    var b=document.getElementById('ceGuardar'); if(b){ b.disabled=false; b.textContent='💾 Guardar'; }
  });
  };
  // Productos sin precio/% cargado: se avisa con el modal propio; si cancela vuelve al paso de productos
  if(faltan.length){ bellConfirm(faltan.length+' producto(s) no tienen precio o % cargado y se guardan sin descuento propio (van con el general). ¿Seguir?', _guardar, function(){ CE.paso='productos'; _ceRender(); }); }
  else _guardar();
}
function _ceFilaDB(campId,pid){
  var d=CE.prods[pid], t=_ceTipoEf(d);
  return {campania_id:campId, producto_id:Number(pid), tipo:d.tipo||null,
    precio_unico:(t==='precio_unico'&&parseFloat(d.precio_unico))?parseFloat(d.precio_unico):null,
    descuento_pct:(t==='descuento_pct'&&parseFloat(d.descuento_pct))?parseFloat(d.descuento_pct):null,
    multi_paga:(t==='multixmenos'&&d.tipo)?(parseInt(d.multi_paga)||null):null, multi_lleva:(t==='multixmenos'&&d.tipo)?(parseInt(d.multi_lleva)||null):null,
    efecto:d.efecto||null, etiqueta:(d.etiqueta||'').trim()||null, orden:d.orden?parseInt(d.orden):null,
    estructura:d.estructura||null, titulo:d.titulo||null, fondo:d.fondo||null, color:d.color||null, extra:d.extra||null};
}
function _ceGuardarProductos(campId){
  var ahora=Object.keys(CE.prods), antes=Object.keys(CE.prodsOrig);
  var agregar=ahora.filter(function(pid){ return antes.indexOf(pid)<0; }).map(function(pid){ return _ceFilaDB(campId,pid); });
  var quitar=antes.filter(function(pid){ return ahora.indexOf(pid)<0; });
  // 2026-12-19: si cambió el "cómo se descuenta" general, se reescriben TODOS los productos. Antes el "antes" se calculaba
  // con el tipo nuevo, daba igual y no se mandaba nada: en la base quedaban el precio fijo o el % viejos y el catálogo los seguía cobrando.
  var _cambioTipo=(CE._tipoBD!==undefined && CE._tipoBD!==CE.tipo);
  var cambiar=ahora.filter(function(pid){ return antes.indexOf(pid)>=0 && (_cambioTipo || JSON.stringify(_ceFilaDB(campId,pid))!==JSON.stringify(_ceFilaDBDe(campId,pid,CE.prodsOrig[pid]))); });
  var ops=[];
  // 2026-12-19: alta "o actualización": si un guardado anterior quedó a medias, reintentar no choca con lo que ya había entrado
  if(agregar.length) ops.push(apiUpsert('ofertas_campania_productos',agregar,'campania_id,producto_id'));
  cambiar.forEach(function(pid){ var row=_ceFilaDB(campId,pid); delete row.campania_id; delete row.producto_id; ops.push(apiPatch('ofertas_campania_productos',row,'campania_id=eq.'+campId+'&producto_id=eq.'+pid)); });
  quitar.forEach(function(pid){ ops.push(apiDelete('ofertas_campania_productos','campania_id=eq.'+campId+'&producto_id=eq.'+pid)); });
  return Promise.all(ops).then(function(r){ CE._tipoBD=CE.tipo; return r; });
}
function _ceFilaDBDe(campId,pid,d){ var g=CE.prods[pid]; CE.prods[pid]=d; var r=_ceFilaDB(campId,pid); CE.prods[pid]=g; return r; }
