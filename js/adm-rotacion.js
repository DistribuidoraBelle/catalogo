/* ═══════════════════════════════════════════════════════════════════════════════
   ROTACIÓN DE STOCK · panel admin (Ofertas → ♻️ Rotación de stock) · 2026-12-12, pedido de Ger
   Archivo aparte a propósito. La base hace todo (docs/sql/2026-12-12-rotacion-stock.sql):
     · rotacion_estado()            → configuración, título, plan por categoría, lo publicado y lo vendido
     · rotacion_guardar({…})        → guarda la configuración; prende / apaga; {republicar:true} cambia las ofertas ya
     · rotacion_simular(ciclos)     → qué saldría en los próximos cambios (no guarda nada)
     · rotacion_parados(límite)     → lo que hace más que no se vende
   Lo que ve el cliente (tarjetas con tema, tira con el título) está en rotacion/rotacion.js + rotacion.css.
   Acá no se calcula ningún precio: todo sale de la base.
   ═══════════════════════════════════════════════════════════════════════════════ */
(function(){
  var TEMAS=[['cupon','Cupón','Cupón troquelado, rojo'],['etiqueta','Etiqueta','Etiqueta colgante, amarillo'],['sticker','Calcomanía','Calcomanía, fucsia'],['toldo','Vidriera','Vidriera con toldo, verde'],['pase','Pase','Pase de abordar, azul']];
  var FREC=[['diaria','Todos los días','Ofertas del día'],['semanal','Una vez por semana','Ofertas de la semana'],['mensual','Una vez por mes','Ofertas del mes']];
  var DIAS=['','lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
  var CATN={N:'N · clavados',3:'3 · rotación baja',2:'2 · rotación media',1:'1 · se vende bien',S:'S'};
  var E=null, P=null, F=null, cargando=false, V='26121201';

  function $(i){ return document.getElementById(i); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function plata(n){ try{ return fmt(n); }catch(e){ return '$'+Math.round(n||0).toLocaleString('es-AR'); } }
  function aviso(m,t){ try{ toast(m,t||'tok'); }catch(e){ alert(m); } }
  function fechaHora(d){ try{ var x=new Date(d), z='America/Argentina/Cordoba'; return x.toLocaleDateString('es-AR',{timeZone:z,weekday:'long'})+' '+x.toLocaleDateString('es-AR',{timeZone:z,day:'numeric',month:'numeric'})+' a las '+x.toLocaleTimeString('es-AR',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:false}); }catch(e){ return ''; } }
  function rpc(fn, args){ return apiPost('rpc/'+fn, args||{}).then(function(o){ if(o && typeof o==='object' && !Array.isArray(o) && (o.code||o.message) && !o.config) throw new Error(o.message||o.code); return o; }); }
  function pct(antes, ahora){ return (antes>0 && ahora>0 && antes>ahora) ? Math.round((1-ahora/antes)*100) : 0; }

  function caja(t, h, extra){ return "<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:12px;padding:.9rem 1rem;margin-bottom:.8rem"+(extra||'')+"'>"+(t?"<div style='font-size:.8rem;font-weight:700;margin-bottom:.6rem'>"+t+"</div>":'')+h+"</div>"; }
  function inp(id, val, ancho, extra){ return "<input id='"+id+"' value='"+esc(val)+"' "+(extra||'')+" style='width:"+(ancho||70)+"px;padding:.38rem .5rem;background:var(--sur);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.78rem'>"; }

  // ── pantalla ────────────────────────────────────────────────────────────────────────────────
  function tituloAuto(fr){ for(var i=0;i<FREC.length;i++){ if(FREC[i][0]===fr) return FREC[i][2]; } return 'Ofertas de la semana'; }
  function dibujar(){
    var c=$('of-tab-rotacion'); if(!c) return;
    if(!E){ c.innerHTML="<div class='loading'><div class='spin'></div>Cargando…</div>"; return; }
    var cfg=F, pub=E.publicados||[], on=!!E.config.activa, h='';
    var tit=(cfg.titulo_manual||'').trim()||tituloAuto(cfg.frecuencia);
    var totalPlan=0; (cfg.plan||[]).forEach(function(p){ totalPlan+=Number(p.cantidad)||0; });

    // estado
    h+="<div style='display:flex;gap:.9rem;align-items:center;flex-wrap:wrap;background:"+(on?'rgba(76,175,130,.1)':'var(--sur2)')+";border:1px solid "+(on?'rgba(76,175,130,.5)':'var(--bd)')+";border-radius:12px;padding:.9rem 1rem;margin-bottom:.8rem'>"+
       "<div style='font-size:1.6rem'>"+(on?'🟢':'⚪')+"</div>"+
       "<div style='flex:1;min-width:220px'><div style='font-weight:700;font-size:.92rem'>"+(on?'Prendida':'Apagada')+"</div>"+
       "<div style='font-size:.74rem;color:var(--tx3);line-height:1.5'>"+(on
          ? "El cliente ve <b style='color:var(--tx)'>«"+esc(E.titulo)+"»</b> con <b style='color:var(--tx)'>"+pub.length+"</b> productos, primeros en cada pestaña. Cambian solas el "+esc(fechaHora(E.proximo))+"."
          : "El catálogo no muestra nada de esto. Al prenderla se publican las ofertas en el momento y después cambian solas.")+"</div></div>"+
       "<button class='btn "+(on?'btn-g':'btn-a')+"' onclick='rotAdmPrender("+(on?'false':'true')+")' style='font-size:.8rem'>"+(on?'⏸ Apagar':'▶ Prender')+"</button></div>";
    if((E.otras_campanias||[]).length) h+="<div style='font-size:.72rem;color:var(--tx3);margin:-.3rem 0 .8rem;line-height:1.5'>ℹ️ Ahora también está al aire: <b>"+esc(E.otras_campanias.join(', '))+"</b>. Conviven: la rotación no usa productos que ya estén en otra campaña, y los de la otra campaña se muestran primero.</div>";

    // cada cuánto + título
    var fr="<div style='display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.7rem'>";
    FREC.forEach(function(f){ var a=cfg.frecuencia===f[0]; fr+="<button onclick=\"rotAdmSet('frecuencia','"+f[0]+"')\" style='padding:.5rem .8rem;border-radius:9px;cursor:pointer;font-size:.76rem;text-align:left;border:1.5px solid "+(a?'var(--acc)':'var(--bd)')+";background:"+(a?'rgba(201,150,58,.12)':'var(--sur)')+";color:var(--tx)'><b>"+f[1]+"</b><br><span style='font-size:.68rem;color:var(--tx3)'>se llama «"+f[2]+"»</span></button>"; });
    fr+="</div>";
    if(cfg.frecuencia==='semanal'){ fr+="<div style='font-size:.76rem;margin-bottom:.7rem'>Cambian los <select onchange=\"rotAdmSet('dia_semana',this.value)\" style='padding:.32rem .45rem;background:var(--sur);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.76rem'>";
      for(var d=1;d<=7;d++) fr+="<option value='"+d+"'"+(Number(cfg.dia_semana)===d?' selected':'')+">"+DIAS[d]+"</option>"; fr+="</select> a las 00:00.</div>"; }
    else fr+="<div style='font-size:.72rem;color:var(--tx3);margin-bottom:.7rem'>"+(cfg.frecuencia==='diaria'?'Cambian todos los días a las 00:00.':'Cambian el día 1 de cada mes a las 00:00.')+"</div>";
    fr+="<div style='font-size:.76rem;display:flex;gap:.5rem;align-items:center;flex-wrap:wrap'>Título que ve el cliente: "+
        "<input id='rotTit' value='"+esc(cfg.titulo_manual||'')+"' maxlength='40' placeholder='"+esc(tituloAuto(cfg.frecuencia))+" (automático)' oninput=\"rotAdmSet('titulo_manual',this.value,1)\" style='flex:1;min-width:200px;max-width:320px;padding:.4rem .55rem;background:var(--sur);border:1px solid var(--bd);border-radius:6px;color:var(--tx);font-size:.78rem'>"+
        "<span id='rotTitV' style='font-size:.72rem;color:var(--tx3)'>"+(cfg.titulo_manual?"Sale «"+esc(tit)+"». Vacío = vuelve al automático.":"Vacío = se pone solo según cada cuánto cambian.")+"</span></div>";
    h+=caja('🗓 Cada cuánto cambian y cómo se llama', fr);

    // tema
    var tm="<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:.6rem'>";
    TEMAS.forEach(function(t){ var a=cfg.tema===t[0]; tm+="<div onclick=\"rotAdmSet('tema','"+t[0]+"')\" style='cursor:pointer;border-radius:10px;padding:.4rem;border:2px solid "+(a?'var(--acc)':'var(--bd)')+";background:"+(a?'rgba(201,150,58,.12)':'var(--sur)')+"'>"+
      "<img src='rotacion/temas/"+t[0]+".webp?v="+V+"' alt='' loading='lazy' style='display:block;width:100%;border-radius:6px;background:#f4f1ea'>"+
      "<div style='font-size:.74rem;margin-top:.35rem;display:flex;gap:.4rem;align-items:center'><span>"+(a?'🔘':'⚪')+"</span><b>"+t[1]+"</b><span style='color:var(--tx3);font-size:.68rem'>"+t[2]+"</span></div></div>"; });
    tm+="</div><div style='font-size:.7rem;color:var(--tx3);margin-top:.5rem'>Es la forma de la tarjeta de cada producto en oferta. Con la rotación prendida podés mirar otro tema sin cambiarlo: abrí el catálogo con <code>?rtema=sticker</code> al final (cupon, etiqueta, sticker, toldo, pase).</div>";
    h+=caja('🎨 Diseño de las tarjetas', tm);

    // plan
    var pl="<div class='tblw' style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;font-size:.76rem'><tr style='color:var(--tx3);text-align:left'><th style='padding:.3rem .4rem'>Categoría</th><th>Cuántos</th><th>Ganancia sobre el costo</th><th>Hoy podrían entrar</th></tr>";
    (cfg.plan||[]).forEach(function(p,i){ var pocos=Number(p.disponibles)<Number(p.cantidad);
      pl+="<tr style='border-top:1px solid var(--bd)'><td style='padding:.4rem'><b>"+esc(CATN[p.cat]||p.cat)+"</b></td>"+
          "<td>"+inp('rotPc'+i, p.cantidad, 56, "type='number' min='0' max='40' onchange=\"rotAdmPlan("+i+",'cantidad',this.value)\"")+"</td>"+
          "<td>"+inp('rotPg'+i, p.ganancia_pct, 56, "type='number' min='0' max='200' step='0.5' onchange=\"rotAdmPlan("+i+",'ganancia_pct',this.value)\"")+" %</td>"+
          "<td style='color:"+(pocos?'#e0722c':'var(--tx3)')+"'>"+p.disponibles+(pocos?' ⚠ no alcanza':'')+"</td></tr>"; });
    pl+="</table></div><div style='font-size:.72rem;color:var(--tx3);margin-top:.5rem;line-height:1.5'>En total salen <b style='color:var(--tx)'>"+totalPlan+"</b> ofertas por vez. Precio = costo × (1 + ganancia), redondeado para arriba a $500. Siempre entra primero lo que hace más que no se vende; si uno se agota, entra otro de la misma categoría.</div>"+
        "<div style='display:flex;gap:1.2rem;flex-wrap:wrap;margin-top:.7rem;font-size:.76rem;align-items:center'>"+
        "<span>Rebaja mínima sobre la lista "+inp('rotReb', cfg.rebaja_min_pct, 52, "type='number' min='0' max='90' onchange=\"rotAdmSet('rebaja_min_pct',this.value,1)\"")+" % <span style='color:var(--tx3);font-size:.68rem'>(la categoría N entra igual)</span></span>"+
        "<span>Stock mínimo para entrar "+inp('rotStk', cfg.min_stock, 52, "type='number' min='1' max='50' onchange=\"rotAdmSet('min_stock',this.value,1)\"")+" u.</span></div>"+
        "<div style='margin-top:.6rem;font-size:.76rem'>Marcas que nunca entran (separadas por coma): "+inp('rotMar', (cfg.marcas_excluidas||[]).join(', '), 320, "onchange=\"rotAdmSet('marcas_excluidas',this.value,1)\"")+"</div>";
    h+=caja('📦 Qué entra en cada cambio', pl);

    // botones
    var sucio=JSON.stringify(F)!==JSON.stringify(base());
    h+="<div style='display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem;align-items:center'>"+
       "<button class='btn btn-a' onclick='rotAdmGuardar()' style='font-size:.8rem'"+(cargando?' disabled':'')+">💾 Guardar cambios</button>"+
       "<button class='btn btn-g' onclick='rotAdmSimular()' style='font-size:.78rem'>👁 Ver qué saldría (no publica nada)</button>"+
       (on?"<button class='btn btn-g' onclick='rotAdmCambiarYa()' style='font-size:.78rem'>🔄 Cambiar las ofertas ahora</button>":'')+
       (on?"<a class='btn btn-g' href='index.html' target='_blank' rel='noopener' style='font-size:.78rem;text-decoration:none'>🛍 Ver en el catálogo</a>":'')+
       (sucio?"<span style='font-size:.72rem;color:#e0a23c'>● Hay cambios sin guardar</span>":'')+"</div>";
    h+="<div id='rotSim'></div>";

    // publicadas
    if(on){ var t="";
      if(!pub.length) t="<div style='font-size:.76rem;color:var(--tx3)'>Todavía no hay nada publicado (se arma en unos minutos, o tocá «Cambiar las ofertas ahora»).</div>";
      else { var vend=0; pub.forEach(function(x){ vend+=Number(x.vendidas)||0; });
        t="<div class='tblw' style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;font-size:.75rem'><tr style='color:var(--tx3);text-align:left'><th style='padding:.3rem .4rem'>Producto</th><th>Cat.</th><th style='text-align:right'>Oferta</th><th style='text-align:right'>Lista</th><th style='text-align:right'>Rebaja</th><th style='text-align:right'>Stock</th><th style='text-align:right'>Parado</th><th style='text-align:right'>Vendidas</th></tr>";
        pub.forEach(function(x){ t+="<tr style='border-top:1px solid var(--bd)'><td style='padding:.4rem'>"+esc(x.nombre)+(x.motivo==='reemplazo'?" <span style='font-size:.62rem;color:var(--tx3)'>(entró de reemplazo)</span>":'')+"</td><td>"+esc(x.cat)+"</td>"+
          "<td style='text-align:right;font-weight:700'>"+plata(x.precio)+"</td><td style='text-align:right;color:var(--tx3)'>"+plata(x.precio_lista)+"</td><td style='text-align:right'>"+pct(x.precio_lista,x.precio)+"%</td>"+
          "<td style='text-align:right'>"+(x.stock==null?'-':x.stock)+"</td><td style='text-align:right;color:var(--tx3)'>"+(x.dias_parado==null?'-':x.dias_parado+' d')+"</td><td style='text-align:right;font-weight:700;color:"+(Number(x.vendidas)>0?'#4caf82':'var(--tx3)')+"'>"+(Number(x.vendidas)||0)+"</td></tr>"; });
        t+="</table></div><div style='font-size:.72rem;color:var(--tx3);margin-top:.5rem'>Vendidas = unidades cobradas desde que el producto entró en la rotación. En total: <b style='color:var(--tx)'>"+vend+"</b>."+((E.historico&&E.historico.productos)?" Desde que existe la rotación pasaron "+E.historico.productos+" productos en "+E.historico.ciclos+" cambios.":'')+"</div>"; }
      h+=caja('🔥 Publicadas ahora', t); }

    // parados
    var pa="";
    if(!P) pa="<div style='font-size:.76rem;color:var(--tx3)'>Cargando…</div>";
    else if(!P.length) pa="<div style='font-size:.76rem;color:var(--tx3)'>No hay productos parados con stock.</div>";
    else { var cap=0; P.forEach(function(x){ cap+=Number(x.capital)||0; });
      pa="<div style='font-size:.72rem;color:var(--tx3);margin-bottom:.5rem'>Los "+P.length+" que hace más que no se venden (con stock). Plata parada en estos, a costo: <b style='color:var(--tx)'>"+plata(cap)+"</b>.</div>"+
         "<div class='tblw' style='overflow-x:auto;max-height:420px;overflow-y:auto'><table style='width:100%;border-collapse:collapse;font-size:.75rem'><tr style='color:var(--tx3);text-align:left;position:sticky;top:0;background:var(--sur2)'><th style='padding:.3rem .4rem'>Producto</th><th>Cat.</th><th style='text-align:right'>Sin venderse</th><th style='text-align:right'>Stock</th><th style='text-align:right'>A costo</th><th style='text-align:right'>Lista</th><th style='text-align:right'>Saldría a</th><th>¿Entra?</th></tr>";
      P.forEach(function(x){ pa+="<tr style='border-top:1px solid var(--bd)'><td style='padding:.4rem'>"+esc(x.nombre)+"</td><td>"+esc(x.cat)+"</td><td style='text-align:right'>"+(x.dias==null?'nunca':x.dias+' d')+"</td><td style='text-align:right'>"+x.stock+"</td><td style='text-align:right;color:var(--tx3)'>"+plata(x.capital)+"</td><td style='text-align:right;color:var(--tx3)'>"+plata(x.lista)+"</td>"+
        "<td style='text-align:right'>"+(x.precio_oferta?plata(x.precio_oferta)+" <span style='color:var(--tx3);font-size:.66rem'>("+pct(x.lista,x.precio_oferta)+"%)</span>":'-')+"</td><td>"+(x.publicado?"<span style='color:#4caf82'>● publicado</span>":(x.entra?'✔ sí':"<span style='color:var(--tx3)'>no (reglas)</span>"))+"</td></tr>"; });
      pa+="</table></div>"; }
    h+=caja('🧊 Lo que más tiempo lleva sin venderse', pa);
    c.innerHTML=h;
  }

  // ── datos ───────────────────────────────────────────────────────────────────────────────────
  function base(){ var c=E.config; return { frecuencia:c.frecuencia, dia_semana:Number(c.dia_semana)||1, titulo_manual:c.titulo_manual||'', tema:c.tema, rebaja_min_pct:Number(c.rebaja_min_pct), min_stock:Number(c.min_stock),
      marcas_excluidas:(c.marcas_excluidas||[]).slice(), plan:(E.plan||[]).map(function(p){ return { cat:p.cat, cantidad:Number(p.cantidad), ganancia_pct:Number(p.ganancia_pct), disponibles:p.disponibles }; }) }; }
  function tomar(o){ E=o; F=base(); }
  function cargar(){ var c=$('of-tab-rotacion'); if(c && !E) c.innerHTML="<div class='loading'><div class='spin'></div>Cargando…</div>";
    return rpc('rotacion_estado').then(function(o){ if(!o||!o.config) throw new Error('sin datos'); tomar(o); dibujar();
      return rpc('rotacion_parados',{p_limite:40}).then(function(p){ P=Array.isArray(p)?p:[]; dibujar(); }).catch(function(){ P=[]; dibujar(); });
    }).catch(function(e){ if(c) c.innerHTML="<div class='empty' style='padding:2rem;text-align:center;color:var(--tx3);background:var(--sur2);border-radius:10px'>No se pudo cargar la rotación de stock.<br><span style='font-size:.72rem'>"+esc(e&&e.message||'')+"</span><br><button class='btn btn-g' onclick='rotAdmAbrir(true)' style='margin-top:.7rem;font-size:.76rem'>Reintentar</button></div>"; }); }
  function mandar(extra, okMsg){ if(cargando) return Promise.resolve(); cargando=true;
    var p={ frecuencia:F.frecuencia, dia_semana:F.dia_semana, titulo_manual:(F.titulo_manual||'').trim(), tema:F.tema, rebaja_min_pct:F.rebaja_min_pct, min_stock:F.min_stock, marcas_excluidas:F.marcas_excluidas,
            plan:F.plan.map(function(x){ return { cat:x.cat, cantidad:x.cantidad, ganancia_pct:x.ganancia_pct }; }) };
    for(var k in (extra||{})) p[k]=extra[k];
    return rpc('rotacion_guardar',{p:p}).then(function(o){ cargando=false; if(!o||!o.config) throw new Error('sin respuesta'); tomar(o); dibujar(); aviso(okMsg||'Guardado');
        rpc('rotacion_parados',{p_limite:40}).then(function(x){ P=Array.isArray(x)?x:[]; dibujar(); }).catch(function(){});
        try{ if(typeof loadOfertasAdmin==='function') setTimeout(loadOfertasAdmin, 400); }catch(e){} })
      .catch(function(e){ cargando=false; aviso('No se pudo guardar: '+(e&&e.message||'error'),'terr'); dibujar(); }); }

  window.rotAdmAbrir=function(forzar){ if(E && !forzar){ dibujar(); return; } E=null; P=null; cargar(); };
  window.rotAdmSet=function(k, v, sinRedibujar){ if(!F) return;
    if(k==='dia_semana'||k==='min_stock') v=Math.max(1,parseInt(v,10)||1);
    if(k==='rebaja_min_pct') v=Math.max(0,Math.min(90,parseFloat(v)||0));
    if(k==='marcas_excluidas') v=String(v||'').split(',').map(function(x){ return x.trim().toUpperCase(); }).filter(Boolean);
    if(k==='titulo_manual') v=String(v||'').replace(/[<>"'`\\]/g,'').slice(0,40);
    F[k]=v;
    if(k==='titulo_manual'){ var s=$('rotTitV'); if(s) s.textContent=v.trim()?('Sale «'+v.trim()+'». Vacío = vuelve al automático.'):'Vacío = se pone solo según cada cuánto cambian.'; return; }
    if(!sinRedibujar) dibujar(); };
  window.rotAdmPlan=function(i, k, v){ if(!F||!F.plan[i]) return; F.plan[i][k]=(k==='cantidad')?Math.max(0,Math.min(40,parseInt(v,10)||0)):Math.max(0,Math.min(200,parseFloat(v)||0)); dibujar(); };
  window.rotAdmGuardar=function(){ if(!F) return; var tot=0; F.plan.forEach(function(p){ tot+=p.cantidad; }); if(E.config.activa && !tot){ aviso('Con todo en 0 no saldría ninguna oferta. Para frenarla usá «Apagar».','terr'); return; }
    mandar({}, E.config.activa?'Guardado. El catálogo ya muestra los cambios.':'Guardado (sigue apagada).'); };
  window.rotAdmPrender=function(si){ if(!F) return;
    var tot=0; F.plan.forEach(function(p){ tot+=p.cantidad; });
    if(si){ if(!tot){ aviso('Poné cuántos productos entran antes de prenderla.','terr'); return; }
      if(!confirm('¿Prender la rotación de stock?\n\nSe publican ahora '+tot+' ofertas («'+((F.titulo_manual||'').trim()||tituloAuto(F.frecuencia))+'») y después cambian solas. Los precios los calcula el sistema con la ganancia que pusiste.')) return;
      mandar({activa:true}, 'Rotación prendida: ofertas publicadas.'); }
    else { if(!confirm('¿Apagar la rotación?\n\nLos productos vuelven a su precio de siempre en el momento.')) return; mandar({activa:false}, 'Rotación apagada.'); } };
  window.rotAdmCambiarYa=function(){ if(!F||!E.config.activa) return; if(!confirm('¿Cambiar las ofertas ahora?\n\nSalen las que están publicadas y entran otras, sin esperar al próximo cambio.')) return; mandar({republicar:true}, 'Ofertas cambiadas.'); };
  window.rotAdmSimular=function(){ var d=$('rotSim'); if(!d) return;
    var sucio=JSON.stringify(F)!==JSON.stringify(base());
    d.innerHTML=caja('👁 Qué saldría', "<div class='loading'><div class='spin'></div>Calculando…</div>");
    rpc('rotacion_simular',{p_ciclos:3}).then(function(r){ r=Array.isArray(r)?r:[]; var h=sucio?"<div style='font-size:.72rem;color:#e0a23c;margin-bottom:.5rem'>Ojo: esto usa la configuración GUARDADA. Guardá primero si querés ver el efecto de lo que cambiaste.</div>":'';
      if(!r.length) h+="<div style='font-size:.76rem;color:var(--tx3)'>Con estas reglas no entra ningún producto.</div>";
      r.forEach(function(c){ var of=c.ofertas||[]; h+="<div style='font-size:.76rem;font-weight:700;margin:.5rem 0 .3rem'>Cambio "+c.ciclo+" · "+of.length+" ofertas</div><div class='tblw' style='overflow-x:auto'><table style='width:100%;border-collapse:collapse;font-size:.74rem'>";
        of.forEach(function(x){ var bajo=Number(x.precio)<Number(x.precio_may);
          h+="<tr style='border-top:1px solid var(--bd)'><td style='padding:.32rem .4rem'>"+esc(x.nombre)+"</td><td>"+esc(x.cat)+"</td><td style='text-align:right;font-weight:700'>"+plata(x.precio)+"</td><td style='text-align:right;color:var(--tx3)'>lista "+plata(x.precio_lista)+"</td><td style='text-align:right'>−"+pct(x.precio_lista,x.precio)+"%</td><td style='text-align:right;color:var(--tx3)'>"+(bajo?'bajo el x10':'')+"</td><td style='text-align:right;color:var(--tx3)'>stock "+x.stock+"</td><td style='text-align:right;color:var(--tx3)'>"+(x.dias_parado==null?'':x.dias_parado+' d parado')+"</td></tr>"; });
        h+="</table></div>"; });
      d.innerHTML=caja('👁 Qué saldría en los próximos 3 cambios (no publica nada)', h);
    }).catch(function(e){ d.innerHTML=caja('👁 Qué saldría', "<div style='font-size:.76rem;color:#e05c5c'>No se pudo simular: "+esc(e&&e.message||'')+"</div>"); }); };
})();
