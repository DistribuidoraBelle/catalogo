/* ═══════════════════════════════════════════════════════════════════════════════
   ROTACIÓN DE STOCK · panel admin (Ofertas → ♻️ Rotación de stock) · 2026-12-12, pedido de Ger
   Archivo aparte a propósito. La base hace todo (docs/sql/2026-12-12-rotacion-stock.sql):
     · rotacion_estado()            → configuración, título, plan por categoría, lo publicado y lo vendido
     · rotacion_guardar({…})        → guarda la configuración; prende / apaga; {republicar:true} cambia las ofertas ya
     · rotacion_simular(ciclos)     → qué saldría en los próximos cambios (no guarda nada)
     · rotacion_parados(límite)     → lo que hace más que no se vende
   Lo que ve el cliente (tarjetas con tema, tira con el título) está en rotacion/ (temas.js, rotacion.js, rotacion.css, t/<tema>.css).
   Acá no se calcula ningún precio: todo sale de la base. Los temas se ajustan acá (colores, tamaños, qué se muestra, formas del
   frasco) y se ven en vivo en la vista previa: un marco con el catálogo de verdad en index.html?rtprevia=1 (productos y precios de
   ejemplo, en memoria) al que se le manda RT.previa({tema, aj, titulo, frecuencia}). Lo guardado va en rotacion_config.ajustes.
   ═══════════════════════════════════════════════════════════════════════════════ */
(function(){
  var M=window.RT_TEMAS||{orden:[],t:{},formas:[]};   // rotacion/temas.js (los mismos datos que usa el catálogo)
  var FREC=[['diaria','Todos los días','Ofertas del día'],['semanal','Una vez por semana','Ofertas de la semana'],['mensual','Una vez por mes','Ofertas del mes']];
  var DIAS=['','lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
  var CATN={N:'N · clavados',3:'3 · rotación baja',2:'2 · rotación media',1:'1 · se vende bien',S:'S'};
  var E=null, P=null, F=null, cargando=false, V='26121203', pvT=0, pvModo='cel', pvInt=0;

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

    h+='<!--IZQ-->';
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
    var tm="<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:.45rem'>";
    M.orden.forEach(function(t,k){ var a=cfg.tema===t, d=M.t[t], toc=!!(cfg.ajustes&&cfg.ajustes[t]&&Object.keys(M.limpiar(t,cfg.ajustes[t])).length);
      tm+="<div onclick=\"rotAdmSet('tema','"+t+"')\" title='"+esc(d.d)+"' style='cursor:pointer;border-radius:9px;padding:.3rem;border:2px solid "+(a?'var(--acc)':'var(--bd)')+";background:"+(a?'rgba(201,150,58,.14)':'var(--sur)')+"'>"+
      "<img src='rotacion/temas/"+t+".webp?v="+V+"' alt='' loading='lazy' style='display:block;width:100%;aspect-ratio:1050/250;object-fit:cover;object-position:left center;border-radius:5px;background:#f4f1ea'>"+
      "<div style='font-size:.7rem;margin-top:.28rem;display:flex;gap:.3rem;align-items:center;white-space:nowrap;overflow:hidden'><span style='color:var(--tx3)'>"+(k+1)+"</span><b style='overflow:hidden;text-overflow:ellipsis'>"+esc(d.n)+"</b>"+(toc?"<span title='Tiene ajustes tuyos' style='margin-left:auto;color:var(--acc)'>●</span>":'')+"</div></div>"; });
    tm+="</div>";
    h+=caja('🎨 Diseño de las tarjetas · '+M.orden.length+' temas', tm);

    // ajustes del tema elegido
    var T=M.t[cfg.tema]||{c:[]}, aj=(cfg.ajustes&&cfg.ajustes[cfg.tema])||{}, pal=M.paleta?M.paleta(cfg.tema,aj):{}, ed='';
    ed+="<div style='font-size:.72rem;color:var(--tx3);margin-bottom:.45rem'>Colores</div><div style='display:flex;flex-wrap:wrap;gap:.5rem .9rem;margin-bottom:.8rem'>";
    T.c.forEach(function(c){ var cam=pal[c[0]]!==c[2];
      ed+="<label style='display:flex;align-items:center;gap:.4rem;font-size:.74rem;cursor:pointer'><input type='color' value='"+esc(pal[c[0]])+"' oninput=\"rotAdmColor('"+c[0]+"',this.value)\" onchange='rotAdmAbrir()' style='width:34px;height:28px;padding:0;border:1px solid var(--bd);border-radius:6px;background:none;cursor:pointer'>"+esc(c[1])+
          (cam?" <span onclick=\"event.preventDefault();rotAdmColor('"+c[0]+"','');rotAdmAbrir()\" title='Volver al original' style='color:var(--acc);cursor:pointer'>↺</span>":'')+"</label>"; });
    ed+="</div><div style='font-size:.72rem;color:var(--tx3);margin-bottom:.45rem'>Tamaños</div><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:.45rem 2rem;margin-bottom:.8rem;max-width:760px'>";
    [['n','Nombre del perfume'],['p','Precio'],['s','Sello del descuento'],['c','Cinta con el título']].forEach(function(z){ var v=Math.round(((aj.z&&aj.z[z[0]])||1)*100);
      ed+="<label style='font-size:.74rem;display:flex;align-items:center;gap:.5rem'><span style='flex:0 0 118px'>"+z[1]+"</span><input type='range' min='60' max='160' step='5' value='"+v+"' oninput=\"rotAdmTam('"+z[0]+"',this.value)\" style='flex:1;min-width:0'><b id='rotZ"+z[0]+"' style='flex:0 0 40px;text-align:right'>"+v+"%</b></label>"; });
    ed+="</div><div style='font-size:.72rem;color:var(--tx3);margin-bottom:.45rem'>Qué se muestra</div><div style='display:flex;flex-wrap:wrap;gap:.4rem 1.1rem;margin-bottom:.8rem'>";
    [['tira','Tira de arriba (título y cuándo cambian)'],['cinta','Cinta con el título en cada tarjeta'],['sello','Sello del descuento'],['ahorro','«Ahorrás $…»']].forEach(function(v){ var si=!(aj.ver&&aj.ver[v[0]]===false);
      ed+="<label style='font-size:.74rem;display:flex;align-items:center;gap:.35rem;cursor:pointer'><input type='checkbox' "+(si?'checked':'')+" onchange=\"rotAdmVer('"+v[0]+"',this.checked)\">"+v[1]+"</label>"; });
    ed+="</div>";
    if(cfg.tema==='frasco' && M.formas){ var sel=M.formasDe(aj);
      ed+="<div style='font-size:.72rem;color:var(--tx3);margin-bottom:.45rem'>Formas del frasco · elegí una o varias (con varias, cada producto sale con una distinta)</div><div style='display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.8rem'>";
      M.formas.forEach(function(f){ var a=sel.indexOf(f.id)>=0;
        ed+="<div onclick=\"rotAdmForma('"+f.id+"')\" style='cursor:pointer;width:78px;text-align:center;padding:.35rem .2rem .3rem;border-radius:9px;border:2px solid "+(a?'var(--acc)':'var(--bd)')+";background:"+(a?'rgba(201,150,58,.14)':'var(--sur)')+"'>"+M.frascoSvg(f.id,pal)+"<div style='font-size:.64rem;margin-top:.15rem'>"+(a?'✔ ':'')+esc(f.n)+"</div></div>"; });
      ed+="</div>"; }
    var toca=Object.keys(M.limpiar?M.limpiar(cfg.tema,aj):{}).length>0;
    ed+="<button class='btn btn-g' onclick='rotAdmReset()' style='font-size:.72rem'"+(toca?'':' disabled')+">↺ Volver este tema a como viene</button> <span style='font-size:.68rem;color:var(--tx3)'>Cada tema recuerda sus propios ajustes. Se aplican al guardar.</span>";
    h+=caja('🎛 Ajustar «'+esc(T.n||cfg.tema)+'»', ed);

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
    var sucio=firmaDe(F)!==firmaDe(base());
    h+="<div style='display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem;align-items:center'>"+
       "<button class='btn btn-a' onclick='rotAdmGuardar()' style='font-size:.8rem'"+(cargando?' disabled':'')+">💾 Guardar cambios</button>"+
       "<button class='btn btn-g' onclick='rotAdmSimular()' style='font-size:.78rem'>👁 Ver qué saldría (no publica nada)</button>"+
       (on?"<button class='btn btn-g' onclick='rotAdmCambiarYa()' style='font-size:.78rem'>🔄 Cambiar las ofertas ahora</button>":'')+
       (on?"<a class='btn btn-g' href='index.html' target='_blank' rel='noopener' style='font-size:.78rem;text-decoration:none'>🛍 Ver en el catálogo</a>":'')+
       (sucio?"<span style='font-size:.72rem;color:#e0a23c'>● Hay cambios sin guardar</span>":'')+"</div>";
    h+="<div id='rotSim'></div>";

    h+='<!--ABAJO-->';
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
    var pz=h.split('<!--IZQ-->'), pz2=(pz[1]||'').split('<!--ABAJO-->');
    if(!$('rotIzq')){ c.innerHTML="<style>#rotGrid{display:grid;grid-template-columns:minmax(0,1fr) 336px;gap:1rem;align-items:start}#rotDer{position:sticky;top:64px}@media(max-width:1180px){#rotGrid{grid-template-columns:minmax(0,1fr) !important}#rotDer{position:static}}</style><div id='rotArriba'></div><div id='rotGrid'><div id='rotIzq'></div><div id='rotDer'></div></div><div id='rotAbajo'></div>"; previaArmar(); }
    $('rotArriba').innerHTML=pz[0]; $('rotIzq').innerHTML=pz2[0]; $('rotAbajo').innerHTML=pz2[1]||''; previa();
  }

  // ── vista previa en vivo: el catálogo de verdad en un marco, con productos y precios de ejemplo ──
  function previaArmar(){ var d=$('rotDer'); if(!d) return;
    d.innerHTML="<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:12px;padding:.7rem'>"+
      "<div style='display:flex;align-items:center;gap:.35rem;margin-bottom:.55rem'><b style='font-size:.8rem;flex:1'>👁 Vista previa</b>"+
      "<button class='btn btn-g' id='rotPvCel' onclick=\"rotAdmPv('cel')\" title='Como en el celular' style='font-size:.68rem;padding:.25rem .5rem'>📱</button><button class='btn btn-g' id='rotPvPc' onclick=\"rotAdmPv('pc')\" title='Como en la compu' style='font-size:.68rem;padding:.25rem .5rem'>🖥</button><button class='btn btn-g' onclick=\"rotAdmPv('')\" title='Recargar' style='font-size:.68rem;padding:.25rem .5rem'>↻</button></div>"+
      "<div id='rotMarco' style='overflow:hidden;border-radius:22px;border:6px solid #15120f;background:#fff;margin:0 auto'><iframe id='rotFr' title='Vista previa del catálogo' style='border:0;display:block;transform-origin:0 0'></iframe></div>"+
      "<div style='font-size:.66rem;color:var(--tx3);margin-top:.5rem;line-height:1.45'>Es el catálogo de verdad con productos y precios <b>de ejemplo</b>: muestra cómo quedan las tarjetas con lo que elegís, antes de guardar.</div></div>";
    pvTam(); $('rotFr').src='index.html?rtprevia=1&v='+V;
    if(!pvInt) pvInt=setInterval(function(){ var c=$('of-tab-rotacion'); if(c && c.style.display!=='none' && !document.hidden && F) previa(true); }, 2500); }
  function pvTam(){ var m=$('rotMarco'), f=$('rotFr'), d=$('rotDer'), g=$('rotGrid'); if(!m||!f) return;
    if(g) g.style.gridTemplateColumns=(pvModo==='pc' && window.innerWidth>1180)?'minmax(0,1fr) 560px':'';
    var ancho=Math.max(250, Math.min(((d&&d.clientWidth)||336)-28, pvModo==='pc'?640:310)), w=pvModo==='pc'?1280:390, hh=pvModo==='pc'?940:800, k=ancho/w;
    f.style.width=w+'px'; f.style.height=hh+'px'; f.style.transform='scale('+k+')'; m.style.width=ancho+'px'; m.style.height=Math.round(hh*k)+'px';
    var a=$('rotPvCel'), b=$('rotPvPc'); if(a) a.style.borderColor=pvModo==='cel'?'var(--acc)':''; if(b) b.style.borderColor=pvModo==='pc'?'var(--acc)':''; }
  function pvCfg(){ return { tema:F.tema, aj:(F.ajustes||{})[F.tema]||{}, titulo:(F.titulo_manual||'').trim()||tituloAuto(F.frecuencia), frecuencia:F.frecuencia }; }
  function previa(soloSiFalta){ if(!F) return; clearTimeout(pvT); pvT=setTimeout(function(){ try{ var f=$('rotFr'), w=f&&f.contentWindow; if(!w||!w.RT||!w.RT.previa) return; var cfg=pvCfg(), fi=JSON.stringify(cfg);
      if(soloSiFalta && w.__rtEnv===fi) return; w.__rtEnv=fi; w.RT.previa(cfg); }catch(e){} }, soloSiFalta?0:120); }
  window.rotAdmPv=function(m){ if(m){ pvModo=m; pvTam(); setTimeout(pvTam,60); } else { var f=$('rotFr'); if(f) f.src='index.html?rtprevia=1&v='+V+'&t='+Date.now(); } };
  function ajLimpio(a){ var o={}; a=a||{}; for(var t in a){ if(M.t[t] && M.limpiar){ var x=M.limpiar(t,a[t]); if(Object.keys(x).length) o[t]=x; } } return o; }
  function firmaDe(x){ var y=JSON.parse(JSON.stringify(x)); y.ajustes=ajLimpio(y.ajustes); return JSON.stringify(y); }
  function ajT(){ if(!F.ajustes) F.ajustes={}; if(!F.ajustes[F.tema]) F.ajustes[F.tema]={}; return F.ajustes[F.tema]; }
  window.rotAdmColor=function(k,v){ if(!F) return; var a=ajT(); a.c=a.c||{}; if(M.hex(v)) a.c[k]=M.hex(v); else delete a.c[k]; previa(); };
  window.rotAdmTam=function(k,v){ if(!F) return; var a=ajT(); a.z=a.z||{}; var x=Math.max(60,Math.min(160,parseInt(v,10)||100))/100; if(x===1) delete a.z[k]; else a.z[k]=x; var s=$('rotZ'+k); if(s) s.textContent=Math.round(x*100)+'%'; previa(); };
  window.rotAdmVer=function(k,si){ if(!F) return; var a=ajT(); a.ver=a.ver||{}; if(si) delete a.ver[k]; else a.ver[k]=false; previa(); };
  window.rotAdmForma=function(id){ if(!F) return; var a=ajT(), s=M.formasDe(a).slice(), i=s.indexOf(id); if(i>=0){ if(s.length>1) s.splice(i,1); } else s.push(id); a.formas=s; dibujar(); };
  window.rotAdmReset=function(){ if(!F||!F.ajustes) return; delete F.ajustes[F.tema]; dibujar(); };

  // ── datos ───────────────────────────────────────────────────────────────────────────────────
  function base(){ var c=E.config; return { frecuencia:c.frecuencia, dia_semana:Number(c.dia_semana)||1, titulo_manual:c.titulo_manual||'', tema:c.tema, rebaja_min_pct:Number(c.rebaja_min_pct), min_stock:Number(c.min_stock),
      marcas_excluidas:(c.marcas_excluidas||[]).slice(), ajustes:JSON.parse(JSON.stringify(c.ajustes||{})), plan:(E.plan||[]).map(function(p){ return { cat:p.cat, cantidad:Number(p.cantidad), ganancia_pct:Number(p.ganancia_pct), disponibles:p.disponibles }; }) }; }
  function tomar(o){ E=o; F=base(); }
  function cargar(){ var c=$('of-tab-rotacion'); if(c && !E) c.innerHTML="<div class='loading'><div class='spin'></div>Cargando…</div>";
    return rpc('rotacion_estado').then(function(o){ if(!o||!o.config) throw new Error('sin datos'); tomar(o); dibujar();
      return rpc('rotacion_parados',{p_limite:40}).then(function(p){ P=Array.isArray(p)?p:[]; dibujar(); }).catch(function(){ P=[]; dibujar(); });
    }).catch(function(e){ if(c) c.innerHTML="<div class='empty' style='padding:2rem;text-align:center;color:var(--tx3);background:var(--sur2);border-radius:10px'>No se pudo cargar la rotación de stock.<br><span style='font-size:.72rem'>"+esc(e&&e.message||'')+"</span><br><button class='btn btn-g' onclick='rotAdmAbrir(true)' style='margin-top:.7rem;font-size:.76rem'>Reintentar</button></div>"; }); }
  function mandar(extra, okMsg){ if(cargando) return Promise.resolve(); cargando=true;
    var p={ frecuencia:F.frecuencia, dia_semana:F.dia_semana, titulo_manual:(F.titulo_manual||'').trim(), tema:F.tema, rebaja_min_pct:F.rebaja_min_pct, min_stock:F.min_stock, marcas_excluidas:F.marcas_excluidas, ajustes:ajLimpio(F.ajustes),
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
    var sucio=firmaDe(F)!==firmaDe(base());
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
