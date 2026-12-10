/* ═══════════════════════════════════════════════════════════════════════════════════════════
   DASHBOARD · "PARA HACER HOY" (2026-12-10, tanda 2 de la auditoría del panel)
   Un solo bloque arriba de todo con lo que pide una acción. Junta lo que antes estaba repartido en
   tarjetas sueltas más abajo (comisiones, transferencias, pedidos sin tomar, abandonados, cuenta corriente)
   y suma lo que no se veía en el dashboard: cajas de ayer sin contar o con diferencia, y los dos controles
   automáticos (el de la mañana y el de cobros de la noche).
   · Los números los cargan las mismas funciones de siempre (loadDashboard) llamando a _dashHoySet: no hay
     una cuenta nueva. Lo de caja y controles sale de la función de la base dashboard_hoy() (solo admin).
   · La parte de arriba del dashboard (Dinero, Stock, Ventas, Ganancias, rendiciones y gastos) queda igual:
     pedido de Ger.
   · Se esconden (no se borran) las tarjetas de abajo que repetían lo mismo con otros números.
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
(function(){
  if(window._dashHoySet) return;
  var IT = {};            // clave -> { n, txt, sub, ic, tono, ir, ord }
  var cargado = false;    // ya llegó al menos un dato (para no mostrar "todo al día" antes de tiempo)
  var vend = { 1:'David', 2:'Facu', 3:'Marcela' };

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function plata(n){ try{ return fmt(n); }catch(e){ return '$'+Math.round(n||0).toLocaleString('es-AR'); } }

  function css(){
    if(document.getElementById('dashHoyCss')) return;
    var st = document.createElement('style'); st.id = 'dashHoyCss';
    st.textContent =
      '#dashHoy{margin:0 0 .8rem;padding:.85rem .9rem .9rem;border-radius:var(--r,14px);border:1px solid var(--bd);'+
        'background:linear-gradient(180deg,rgba(196,150,90,.07),rgba(196,150,90,.015));}'+
      '#dashHoy .dh-cab{display:flex;align-items:center;justify-content:space-between;gap:.6rem;margin-bottom:.65rem;flex-wrap:wrap}'+
      '#dashHoy .dh-tit{font-size:.95rem;font-weight:800;color:var(--tx);letter-spacing:.01em;display:flex;align-items:center;gap:.45rem}'+
      '#dashHoy .dh-tit small{font-size:.68rem;font-weight:600;color:var(--tx3);letter-spacing:0}'+
      '#dashHoy .dh-cuenta{font-size:.68rem;font-weight:700;padding:.2rem .55rem;border-radius:999px;background:rgba(240,180,41,.14);color:var(--yel)}'+
      '#dashHoy .dh-cuenta.ok{background:rgba(76,175,130,.14);color:var(--green)}'+
      '#dashHoy .dh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr));gap:.5rem}'+'#dashHoy .dh-it{min-width:0}'+
      '#dashHoy .dh-it{position:relative;display:flex;align-items:center;gap:.65rem;padding:.6rem .7rem;border-radius:12px;cursor:pointer;'+
        'background:var(--bg2,rgba(255,255,255,.03));border:1px solid var(--bd);transition:transform .15s ease,border-color .15s ease,background .15s ease;text-align:left;font:inherit;color:inherit;width:100%}'+
      '#dashHoy .dh-it:hover{transform:translateY(-1px);border-color:rgba(196,150,90,.55)}'+
      '#dashHoy .dh-it::before{content:"";position:absolute;left:0;top:.55rem;bottom:.55rem;width:3px;border-radius:3px;background:var(--dh-c,var(--yel))}'+
      '#dashHoy .dh-it.rojo{--dh-c:var(--red)} #dashHoy .dh-it.amb{--dh-c:var(--yel)} #dashHoy .dh-it.azul{--dh-c:var(--blue,#6b9cf5)}'+
      '#dashHoy .dh-ic{font-size:1.15rem;line-height:1;flex:0 0 auto}'+
      '#dashHoy .dh-n{font-size:1.3rem;font-weight:800;line-height:1;color:var(--dh-c,var(--yel));flex:0 0 auto;min-width:1.4rem;text-align:center}'+
      '#dashHoy .dh-tx{flex:1;min-width:0}'+
      '#dashHoy .dh-tx b{display:block;font-size:.74rem;font-weight:700;color:var(--tx);line-height:1.25}'+
      '#dashHoy .dh-tx span{display:block;font-size:.64rem;color:var(--tx3);margin-top:.12rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
      '#dashHoy .dh-fl{color:var(--tx3);font-size:.8rem;flex:0 0 auto}'+
      '#dashHoy .dh-ok{display:flex;align-items:center;gap:.6rem;padding:.55rem .2rem;font-size:.8rem;color:var(--tx2)}'+
      '#dashHoy .dh-ok i{font-style:normal;font-size:1.2rem}'+
      '#dashHoy .dh-esp{font-size:.72rem;color:var(--tx3);padding:.35rem .2rem}'+
      '@media(max-width:600px){#dashHoy{padding:.75rem .7rem}#dashHoy .dh-grid{grid-template-columns:repeat(2,minmax(0,1fr))}#dashHoy .dh-n{font-size:1.1rem;min-width:1rem}#dashHoy .dh-tx b{font-size:.7rem}#dashHoy .dh-it{padding:.55rem .55rem;gap:.45rem}#dashHoy .dh-ic{display:none}}'+
      /* tarjetas de abajo que repetían lo mismo (con otros números): quedan escondidas */
      '#page-dashboard .dh-oculto{display:none!important}'+
      /* pulido de la parte de arriba (pedido de Ger: se queda, a lo sumo mejorarla): en las columnas angostas de x10 / x3 / Lista
         la etiqueta se cortaba ("G…", "T…"); ahora va arriba del número y nunca se corta */
      '.v2-sc .cols.c3 .kv{flex-direction:column;align-items:flex-start;gap:0;padding:.22rem 0}'+
      '.v2-sc .cols.c3 .kv span{white-space:normal;overflow:visible;font-size:.58rem;text-transform:uppercase;letter-spacing:.04em;opacity:.85}'+
      '.v2-sc .cols.c3 .kv b{font-size:.78rem}';
    document.head.appendChild(st);
  }

  function caja(){
    var pg = document.getElementById('page-dashboard'); if(!pg) return null;
    var el = document.getElementById('dashHoy');
    if(!el){ el = document.createElement('section'); el.id = 'dashHoy'; el.setAttribute('aria-label','Para hacer hoy'); pg.insertBefore(el, pg.firstChild); }
    return el;
  }

  function fechaHoy(){
    try{ return new Date().toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',timeZone:'America/Argentina/Buenos_Aires'}); }catch(e){ return ''; }
  }

  function pintar(){
    css(); var el = caja(); if(!el) return;
    ocultarRepetidos();
    var lista = Object.keys(IT).map(function(k){ var o = IT[k]; o.k = k; return o; }).filter(function(o){ return o.n > 0; })
      .sort(function(a,b){ return (a.ord||50)-(b.ord||50); });
    var h = "<div class='dh-cab'><div class='dh-tit'>✅ Para hacer hoy <small>"+esc(fechaHoy())+"</small></div>";
    if(lista.length) h += "<span class='dh-cuenta'>"+lista.length+" cosa"+(lista.length===1?'':'s')+" para mirar</span>";
    else if(cargado) h += "<span class='dh-cuenta ok'>Todo al día</span>";
    h += "</div>";
    if(!lista.length){
      h += cargado ? "<div class='dh-ok'><i>✔</i>No hay nada pendiente: rendiciones, gastos, pedidos, cajas y controles están al día.</div>"
                   : "<div class='dh-esp'>Revisando pendientes…</div>";
    } else {
      h += "<div class='dh-grid'>"+lista.map(function(o){
        return "<button type='button' class='dh-it "+(o.tono||'amb')+"' data-dh='"+esc(o.k)+"'>"+
          "<span class='dh-ic'>"+o.ic+"</span><span class='dh-n'>"+esc(o.nTxt||o.n)+"</span>"+
          "<span class='dh-tx'><b>"+esc(o.txt)+"</b>"+(o.sub?"<span>"+esc(o.sub)+"</span>":"")+"</span><span class='dh-fl'>›</span></button>";
      }).join('')+"</div>";
    }
    el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('[data-dh]'), function(b){ b.onclick = function(){ ir(IT[b.getAttribute('data-dh')]); }; });
  }

  function ir(o){
    if(!o) return;
    if(typeof o.ir === 'function'){ try{ o.ir(); }catch(e){} return; }
    if(o.ir && o.ir.charAt(0) === '#'){   // algo del mismo dashboard (rendiciones / gastos pendientes)
      var t = document.querySelector(o.ir); if(t){ var w = t.closest('.tbl-wrap')||t; w.scrollIntoView({behavior:'smooth',block:'center'}); w.style.transition='box-shadow .3s'; w.style.boxShadow='0 0 0 2px var(--acc)'; setTimeout(function(){ w.style.boxShadow=''; },1600); }
      return;
    }
    if(o.ir && typeof navTo === 'function') navTo(o.ir, document.querySelector(".sb-item[onclick*=\"'"+o.ir+"'\"]"));
  }

  // tarjetas de abajo que ahora están en este bloque (se esconden, no se borran: el código que las llena sigue igual)
  function ocultarRepetidos(){
    var pg = document.getElementById('page-dashboard'); if(!pg || pg._dhOculto) return;
    var com = document.getElementById('dKpiComMonto');
    var grid = com && com.closest('.tbl-wrap') && com.closest('.tbl-wrap').parentNode;
    if(grid && grid !== pg) grid.classList.add('dh-oculto');
    [].forEach.call(pg.querySelectorAll('.db-sec-title'), function(t){
      var tx = t.textContent || '';
      if(/Acciones rápidas|Esta semana vs anterior/.test(tx)){ var w = t.closest('.tbl-wrap') || t.parentNode; if(w && w !== pg) w.classList.add('dh-oculto'); }
    });
    pg._dhOculto = true;
  }

  window._dashHoySet = function(k, o){
    cargado = true;
    if(!o || !(o.n > 0)) delete IT[k]; else IT[k] = o;
    pintar();
  };

  // lo que no se puede leer desde el panel (cajas y controles automáticos): una sola consulta a la base
  window._dashHoyCargar = function(){
    css(); pintar();
    if(typeof apiPost !== 'function') return;
    apiPost('rpc/dashboard_hoy', {}).then(function(d){
      if(!d || typeof d !== 'object') return;
      var sin = [], dif = [];
      (d.cajas||[]).forEach(function(c){
        if((c.n_movs||0) <= 0 && c.estado === 'sin_conteo') return;   // sin movimientos: no hay nada que contar
        var nom = vend[c.vendedor_id] || ('Vendedor '+c.vendedor_id);
        if(c.estado === 'sin_conteo') sin.push(nom);
        else if(c.estado === 'con_diferencia') dif.push(nom+' ('+plata(Math.abs(c.diferencia||0))+')');
      });
      window._dashHoySet('caja_dif', { n:dif.length, ic:'🧮', tono:'rojo', ord:5, txt:'caja'+(dif.length===1?'':'s')+' de ayer con diferencia', sub:dif.join(' · '), ir:'caja' });
      window._dashHoySet('caja_sin', { n:sin.length, ic:'🧾', tono:'amb', ord:40, txt:'caja'+(sin.length===1?'':'s')+' de ayer sin contar', sub:sin.join(' · '), ir:'caja' });
      var ch = d.chequeo, cb = d.cobros;
      window._dashHoySet('chequeo', { n:(ch && ch.ok===false) ? (ch.n||1) : 0, ic:'🩺', tono:'rojo', ord:3, txt:'aviso'+((ch&&ch.n===1)?'':'s')+' del control de la mañana', sub:'Revisión automática de plata y stock', ir:'diagnostico' });
      window._dashHoySet('cobros_chq', { n:(cb && cb.ok===false) ? (cb.n||1) : 0, ic:'🌙', tono:'rojo', ord:4, txt:'aviso'+((cb&&cb.n===1)?'':'s')+' del control de cobros', sub:'De la revisión de anoche', ir:'diagnostico' });
    }).catch(function(e){ console.warn('[dashHoy]', e); });
  };
})();
