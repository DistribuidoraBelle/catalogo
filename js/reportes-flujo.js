// ══════════════════════════════════════════════════════════════════════════════════════════════════
// 💵 REPORTES › FLUJO PROYECTADO (2026-12-12, pedido de Ger)
// Lo que tiene que ENTRAR por cobranzas en las próximas semanas. Solo entradas: los pedidos en viaje ya están pagos.
// No hace su propia cuenta de la deuda: usa la de Cobranzas (_cbzCargar → window._cbz.items, con el vencimiento
// efectivo: pedido sin fecha = plazo por defecto). Si el cliente prometió una fecha, manda la promesa.
// El selector de período de Reportes no aplica acá: esto mira para adelante.
// ══════════════════════════════════════════════════════════════════════════════════════════════════
(function(){
  var SEMANAS = 6;                                   // esta + 5 más, después "más adelante"
  var PESO = { 1:1, 2:1, 3:0.8, 4:0.3, 5:0 };        // estimación según el puntaje del cliente (se aclara en pantalla)

  function e(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function hoy0(){ var d = new Date(); d.setHours(0,0,0,0); return d; }
  function fechaDe(iso){ return iso ? new Date(String(iso).slice(0,10) + 'T00:00:00') : null; }
  function lunesDe(d){ var x = new Date(d); var dow = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dow); x.setHours(0,0,0,0); return x; }
  function dm(d){ return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function vendNombre(id){ try{ return (typeof _cbzVendNombre === 'function') ? _cbzVendNombre(id) : ('Vendedor ' + id); }catch(_e){ return 'Vendedor ' + id; } }

  // espera a que Cobranzas termine de juntar la deuda (misma cuenta que esa pantalla)
  function juntar(){
    return new Promise(function(ok, mal){
      if(typeof _cbzCargar !== 'function' || !document.getElementById('cbzBody')) return mal(new Error('Cobranzas no está disponible'));
      var antes = window._cbz, t0 = Date.now();
      _cbzCargar();
      (function mirar(){
        if(window._cbz && window._cbz !== antes && Array.isArray(window._cbz.items)) return ok(window._cbz);
        var c = document.getElementById('cbzBody');
        if(c && /Error al cargar cobranzas/.test(c.textContent || '')) return mal(new Error('No se pudo leer la deuda'));
        if(Date.now() - t0 > 20000) return mal(new Error('La deuda tardó demasiado en cargar'));
        setTimeout(mirar, 150);
      })();
    });
  }

  function armar(st){
    var hoy = hoy0(), lun = lunesDe(hoy), promesaDe = {};
    (st.grupos || []).forEach(function(g){ if(g.cid && g.promesa) promesaDe[g.cid] = g.promesa; });
    var cubos = [{ k:'atr', nombre:'Atrasado', sub:'ya tendría que haber entrado', total:0, real:0, items:[], cli:{} }];
    for(var i = 0; i < SEMANAS; i++){
      var a = new Date(lun); a.setDate(a.getDate() + i * 7);
      var b = new Date(a); b.setDate(b.getDate() + 6);
      cubos.push({ k:'s' + i, nombre: i === 0 ? 'Esta semana' : (i === 1 ? 'Semana que viene' : 'Semana del ' + dm(a)), sub: dm(a) + ' al ' + dm(b), total:0, real:0, items:[], cli:{} });
    }
    cubos.push({ k:'mas', nombre:'Más adelante', sub:'después de esas semanas', total:0, real:0, items:[], cli:{} });
    var T = { total:0, real:0, atr:0, d7:0, d30:0, n:0, porVend:{}, conPromesa:0, sinFecha:0 };
    var en7 = new Date(hoy); en7.setDate(en7.getDate() + 7);
    var en30 = new Date(hoy); en30.setDate(en30.getDate() + 30);
    (st.items || []).forEach(function(it){
      var monto = parseFloat(it.total) || 0; if(!(monto > 1)) return;
      var f = fechaDe(it.venceEfec || it.vence), prom = it.cid ? fechaDe(promesaDe[it.cid]) : null, porPromesa = false;
      // prometió pagar tal día: se espera ese día — pero solo lo ya vencido o lo que vence antes de la promesa.
      // (2026-12-19: antes la promesa adelantaba también las cuotas que vencen meses después y todo el plan caía en "esta semana")
      if(prom && prom >= hoy && (!f || f <= prom)){ f = prom; porPromesa = true; }
      var sc = null; try{ if(typeof _scoreDe === 'function' && it.cid) sc = _scoreDe(it.cid); }catch(_e){}
      var peso = (sc && PESO[sc.score] != null) ? PESO[sc.score] : 1;
      var idx;
      if(!f){ idx = cubos.length - 1; T.sinFecha++; }
      else if(f < hoy) idx = 0;
      else { var w = Math.floor((lunesDe(f) - lun) / (7 * 864e5)); idx = w < SEMANAS ? (1 + w) : (cubos.length - 1); }
      var c = cubos[idx];
      c.total += monto; c.real += monto * peso; c.cli[it.cid || it.cliente] = 1;
      c.items.push({ cliente: it.cliente, cid: it.cid, ref: it.ref, tipo: it.tipo, fecha: f, monto: monto, promesa: porPromesa, estimado: !!it.estimado, atraso: it.atraso || 0, score: sc ? sc.score : null });
      T.total += monto; T.real += monto * peso; T.n++;
      if(idx === 0) T.atr += monto;
      if(f && f >= hoy && f < en7) T.d7 += monto;
      if(f && f >= hoy && f < en30) T.d30 += monto;
      if(porPromesa) T.conPromesa++;
      var v = it.vend || 0; if(!T.porVend[v]) T.porVend[v] = { total:0, atr:0, d30:0 };
      T.porVend[v].total += monto; if(idx === 0) T.porVend[v].atr += monto; if(f && f >= hoy && f < en30) T.porVend[v].d30 += monto;
    });
    cubos.forEach(function(c){ c.items.sort(function(x, y){ return y.monto - x.monto; }); c.nCli = Object.keys(c.cli).length; });
    return { cubos: cubos, T: T };
  }

  function kpi(tit, val, sub, color){
    return "<div style='flex:1;min-width:165px;background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.75rem .9rem'>" +
      "<div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em'>" + tit + "</div>" +
      "<div style='font-size:1.3rem;font-weight:800;line-height:1.2;color:" + (color || 'var(--tx)') + "'>" + val + "</div>" +
      (sub ? "<div style='font-size:.68rem;color:var(--tx3)'>" + sub + "</div>" : "") + "</div>";
  }

  function html(d){
    var T = d.T, cubos = d.cubos, tipos = (typeof _CBZ_TIPOS !== 'undefined') ? _CBZ_TIPOS : {};
    var max = 1; cubos.forEach(function(c){ if(c.total > max) max = c.total; });
    var h = "<div style='max-width:1180px'>";
    h += "<div style='font-size:.74rem;color:var(--tx3);margin-bottom:.8rem;line-height:1.5'>Lo que tiene que <b>entrar</b> por cobranzas, según cuándo vence cada cosa (o el día que el cliente prometió pagar). " +
         "Es la misma deuda que ves en Cobranzas, ordenada en el tiempo. Los pedidos en viaje no figuran: ya están pagos. El selector de período de arriba no cambia esta pestaña.</div>";
    if(!T.n){
      return h + "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:2rem;text-align:center;color:var(--tx3)'>No hay nada pendiente de cobro. 🎉</div></div>";
    }
    h += "<div style='display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:1rem'>";
    h += kpi("Total a cobrar", fmt(T.total), T.n + " concepto" + (T.n === 1 ? "" : "s"));
    h += kpi("Atrasado", fmt(T.atr), T.total > 0 ? (Math.round(T.atr / T.total * 100) + " % del total") : "", T.atr > 0 ? "var(--red)" : "var(--green)");
    h += kpi("Entra en 7 días", fmt(T.d7), "si pagan en fecha", "var(--green)");
    h += kpi("Entra en 30 días", fmt(T.d30), "si pagan en fecha", "var(--green)");
    h += kpi("Estimado realista", fmt(T.real), "según el puntaje de cada cliente");
    h += "</div>";

    h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
    h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.7rem'>📅 Semana por semana</div>";
    cubos.forEach(function(c, i){
      var ancho = Math.max(c.total > 0 ? 2 : 0, Math.round(c.total / max * 100));
      var col = c.k === 'atr' ? 'var(--red)' : (c.k === 'mas' ? 'var(--tx3)' : 'var(--green)');
      h += "<div class='rfl-fila' onclick=\"_repFlujoTog(" + i + ")\" style='display:grid;grid-template-columns:minmax(120px,190px) 1fr minmax(96px,auto);gap:.7rem;align-items:center;padding:.5rem .2rem;border-top:" + (i ? "1px solid var(--bd)" : "none") + ";cursor:" + (c.items.length ? "pointer" : "default") + "'>";
      h += "<div><div style='font-size:.8rem;font-weight:700;color:" + (c.k === 'atr' && c.total > 0 ? 'var(--red)' : 'var(--tx)') + "'>" + e(c.nombre) + "</div><div style='font-size:.66rem;color:var(--tx3)'>" + e(c.sub) + "</div></div>";
      h += "<div style='background:var(--sur2);border-radius:6px;height:18px;overflow:hidden'><div style='height:100%;width:" + ancho + "%;background:" + col + ";opacity:.85;border-radius:6px'></div></div>";
      h += "<div style='text-align:right'><div style='font-size:.86rem;font-weight:800'>" + fmt(c.total) + "</div><div style='font-size:.64rem;color:var(--tx3)'>" + (c.items.length ? (c.nCli + " cliente" + (c.nCli === 1 ? "" : "s") + " ▾") : "—") + "</div></div>";
      h += "</div>";
      h += "<div id='_rflDet" + i + "' style='display:none;padding:.2rem .2rem .7rem'>" + detalle(c, tipos) + "</div>";
    });
    h += "</div>";

    var vs = Object.keys(T.porVend).sort(function(a, b){ return T.porVend[b].total - T.porVend[a].total; });
    if(vs.length){
      h += "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
      h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.6rem'>👥 Quién lo tiene que cobrar</div>";
      h += "<div style='overflow-x:auto'><table style='width:100%;font-size:.78rem;border-collapse:collapse'><thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.66rem;text-transform:uppercase'>" +
           "<th style='padding:.45rem'>Vendedor</th><th style='text-align:right'>Total</th><th style='text-align:right'>Atrasado</th><th style='text-align:right'>Entra en 30 días</th></tr></thead><tbody>";
      vs.forEach(function(v){
        var x = T.porVend[v];
        h += "<tr style='border-bottom:1px solid var(--bd)'><td style='padding:.45rem'>" + e(vendNombre(+v || null)) + "</td><td style='text-align:right;font-weight:700'>" + fmt(x.total) + "</td>" +
             "<td style='text-align:right;color:" + (x.atr > 0 ? 'var(--red)' : 'var(--tx3)') + "'>" + fmt(x.atr) + "</td><td style='text-align:right;color:var(--green)'>" + fmt(x.d30) + "</td></tr>";
      });
      h += "</tbody></table></div></div>";
    }

    h += "<div style='font-size:.68rem;color:var(--tx3);line-height:1.6;padding:.5rem .7rem;background:var(--sur2);border:1px solid var(--bd);border-radius:7px'>" +
         "<b>Cómo se arma:</b> un pedido sin fecha de pago se espera a los " + ((typeof _cbzPlazoDef === 'function' && _cbzPlazoDef()) || 15) + " días de cargado (lo mismo que en Cobranzas; va marcado como “estimado”). " +
         (T.conPromesa ? T.conPromesa + " concepto" + (T.conPromesa === 1 ? " va" : "s van") + " por la fecha que prometió el cliente. " : "") +
         "<b>Estimado realista:</b> clientes con puntaje 1 y 2 cuentan entero, los de 3 al 80 %, los de 4 al 30 % y los de 5 no cuentan. Es una estimación para planificar, no un dato de caja.</div>";
    return h + "</div>";
  }

  function detalle(c, tipos){
    if(!c.items.length) return "";
    var h = "<div style='overflow-x:auto'><table style='width:100%;font-size:.74rem;border-collapse:collapse;background:var(--sur2);border-radius:8px'><thead><tr style='text-align:left;color:var(--tx3);font-size:.62rem;text-transform:uppercase'>" +
            "<th style='padding:.4rem .55rem'>Cliente</th><th>Qué es</th><th>Fecha esperada</th><th style='text-align:right;padding-right:.55rem'>Monto</th></tr></thead><tbody>";
    c.items.slice(0, 60).forEach(function(it){
      var t = tipos[it.tipo] || {}, chip = '';
      try{ if(it.cid && typeof _scoreChip === 'function') chip = ' ' + _scoreChip(it.cid, true); }catch(_e){}
      var fe = it.fecha ? (dm(it.fecha) + '/' + String(it.fecha.getFullYear()).slice(-2)) : 'sin fecha';
      var nota = it.promesa ? " <span style='color:var(--green)'>· prometió</span>" : (it.estimado ? " <span style='color:var(--tx3)'>· estimado</span>" : "");
      if(it.atraso > 0 && !it.promesa) nota += " <span style='color:var(--red)'>· " + it.atraso + " día" + (it.atraso === 1 ? "" : "s") + " de atraso</span>";
      h += "<tr style='border-top:1px solid var(--bd)'><td style='padding:.4rem .55rem'>" + e(it.cliente) + chip + "</td><td>" + (t.ico ? t.ico + ' ' : '') + e(it.ref) + "</td><td style='white-space:nowrap'>" + fe + nota + "</td>" +
           "<td style='text-align:right;font-weight:700;padding-right:.55rem'>" + fmt(it.monto) + "</td></tr>";
    });
    h += "</tbody></table></div>";
    if(c.items.length > 60) h += "<div style='font-size:.66rem;color:var(--tx3);margin-top:.3rem'>Se muestran los 60 más grandes de " + c.items.length + ".</div>";
    return h;
  }

  window._repFlujoTog = function(i){
    var d = document.getElementById('_rflDet' + i); if(!d || !d.innerHTML) return;
    d.style.display = (d.style.display === 'none') ? 'block' : 'none';
  };

  window._repCargarFlujo = function(){
    var el = document.getElementById('_repContenido'); if(!el) return;
    el.innerHTML = "<div class='loading'><div class='spin'></div>Juntando lo que tiene que entrar...</div>";
    var espera = Promise.resolve();
    try{ var _ps = (typeof _scoreCargar === 'function') ? _scoreCargar() : null; if(_ps && _ps.then) espera = _ps.then(function(){}, function(){}); }catch(_e){}
    Promise.all([juntar(), espera]).then(function(r){
      if(window._repTab !== 'flujo') return;                    // se fue a otra pestaña mientras cargaba
      var d = armar(r[0]); window._repFlujo = d;
      el.innerHTML = html(d);
      var c0 = d.cubos[0]; if(c0 && c0.items.length) window._repFlujoTog(0);          // lo atrasado, abierto de entrada
    }).catch(function(err){
      console.error('[flujo proyectado]', err);
      if(window._repTab !== 'flujo') return;
      el.innerHTML = "<div style='color:var(--red);padding:2rem;text-align:center'>No se pudo armar el flujo proyectado: " + e(err && err.message || err) + "<br><button class='btn btn-g' style='margin-top:.8rem' onclick='_repCargarFlujo()'>Reintentar</button></div>";
    });
  };
})();
