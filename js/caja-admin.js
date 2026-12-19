/* ═══════════════════════════════════════════════════════════════════════
   CAJA DIARIA — panel admin (etapa 1: SOLO LECTURA)
   Todo sale de la función del servidor caja_ver(p_vendedor, p_fecha): este
   archivo no calcula plata, solo la muestra. No escribe nada en la base.
   Va en un archivo aparte a propósito: si algo de acá falla, el resto del
   panel sigue funcionando igual.
   ═══════════════════════════════════════════════════════════════════════ */
(function(){
  var ST = { vid:null, fecha:null, data:null, abiertas:{}, vista:'dia', mes:null, mesData:null };
  var DC = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  var DL = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  var EST = {
    abierta:        ['var(--blue)',  'Abierta ahora'],
    reconstruida:   ['var(--tx3)',   'Reconstruida'],
    sin_conteo:     ['var(--yel)',   'Cerró sola · sin conteo'],
    conteo_ok:      ['var(--green)', 'Conteo OK'],
    con_diferencia: ['var(--red)',   'Con diferencia']
  };

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function nomCli(s){ return String(s==null?'':s).replace(/\s*[—–-]+\s*$/,'').replace(/\s+/g,' ').trim() || 'Cliente'; }
  // plata de un envío que cobró el vendedor: venta 'ENV-<nro del pedido>' (docs/sql/2026-12-12-envio-cobrado-venta.sql)
  function esEnv(nro){ return /^ENV-/.test(String(nro||'')); }
  function envTxt(nro){ return '🚚 Envío del pedido '+String(nro||'').slice(4); }
  function num(n){ n=Number(n); return isNaN(n)?0:n; }
  function plata(n){ n=Math.round(num(n)); return (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('es-AR'); }
  function signo(n){ n=Math.round(num(n)); return (n<0?'−':'+')+'$'+Math.abs(n).toLocaleString('es-AR'); }
  function fObj(f){ var p=String(f).slice(0,10).split('-'); return new Date(+p[0], +p[1]-1, +p[2], 12); }
  function iso(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function mover(f,n){ var d=fObj(f); d.setDate(d.getDate()+n); return iso(d); }
  function fCorta(f){ var d=fObj(f); return DC[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1); }
  function fLarga(f){ var d=fObj(f); return DL[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1); }
  function lunesDe(f){ var d=fObj(f); var k=(d.getDay()+6)%7; d.setDate(d.getDate()-k); return iso(d); }

  function css(){
    if(document.getElementById('cjCss')) return;
    var s=document.createElement('style'); s.id='cjCss';
    s.textContent=
      '.cj{max-width:1320px}.cj .n{font-variant-numeric:tabular-nums}'+
      '.cj-top{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between;margin-bottom:.9rem}'+
      '.cj-top p{color:var(--tx3);font-size:.76rem;line-height:1.45;max-width:640px}'+
      '.cj-ctl{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center}'+
      '.cj-chip{border:1px solid var(--bd);background:var(--sur2);color:var(--tx2);border-radius:20px;padding:.36rem .8rem;font-size:.74rem;font-weight:700;cursor:pointer;font-family:inherit}'+
      '.cj-chip.on{border-color:var(--acc);color:var(--acc)}.cj-chip:disabled{opacity:.35;cursor:default}'+
      '.cj-dias{display:flex;gap:.6rem;overflow-x:auto;padding-bottom:.5rem;margin-bottom:.9rem;scroll-snap-type:x proximity}'+
      '.cj-dia{flex:0 0 190px;scroll-snap-align:end;background:var(--sur);border:1px solid var(--bd);border-radius:var(--r);padding:.75rem .85rem;cursor:pointer;text-align:left;color:var(--tx);font-family:inherit}'+
      '.cj-dia.sel{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}.cj-dia.sem{background:var(--sur2);cursor:default}'+
      '.cj-dia .f{font-size:.72rem;color:var(--tx2);font-weight:700}.cj-dia .c{font-size:1.12rem;font-weight:800;margin:.25rem 0 .2rem}'+
      '.cj-dia .e{font-size:.68rem;color:var(--tx2);display:flex;align-items:center;gap:.35rem}.cj-dia .m{font-size:.65rem;color:var(--tx3);margin-top:.3rem}'+
      '.cj-dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex:0 0 8px}'+
      '.cj-g{display:grid;grid-template-columns:minmax(300px,390px) minmax(0,1fr);gap:.9rem;align-items:start}'+
      '.cj-g>div{min-width:0}'+
      '.cj-b{background:var(--sur);border:1px solid var(--bd);border-radius:var(--r);padding:1rem 1.1rem;margin-bottom:.9rem}'+
      '.cj-b h3{font-size:.84rem;font-weight:800;margin:0 0 .7rem;display:flex;justify-content:space-between;align-items:center;gap:.5rem}'+
      '.cj-tag{font-size:.64rem;font-weight:700;padding:.12rem .45rem;border-radius:6px;background:var(--sur3);color:var(--tx2);white-space:nowrap}'+
      '.cj-l{display:flex;justify-content:space-between;gap:.8rem;padding:.42rem 0;font-size:.82rem;border-bottom:1px dashed var(--bd)}'+
      '.cj-l:last-child{border-bottom:0}.cj-l small{display:block;color:var(--tx3);font-size:.68rem;margin-top:.1rem;line-height:1.35}'+
      '.cj-l b{white-space:nowrap}.cj-l.tot{border-top:1px solid var(--bd2);border-bottom:0;margin-top:.25rem;padding-top:.65rem;font-size:.96rem;font-weight:800}'+
      '.cj-k{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:.5rem}'+
      '.cj-k>div{background:var(--sur2);border-radius:var(--rs);padding:.65rem .6rem;min-width:0}'+
      '.cj-k span{font-size:.62rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.07em;font-weight:700}'+
      '.cj-k b{display:block;font-size:1.08rem;margin-top:.15rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cj-k small{font-size:.65rem;display:block;margin-top:.15rem;color:var(--tx3)}'+
      '.cj-2{display:grid;grid-template-columns:1fr 1fr;gap:.9rem}.cj-2>div{min-width:0}'+
      '.cj-bar{display:grid;grid-template-columns:minmax(0,1fr) 64px 92px;gap:.5rem;align-items:center;font-size:.76rem;padding:.3rem 0}'+
      '.cj-bar span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cj-bar i{display:block;height:7px;border-radius:5px;background:linear-gradient(90deg,var(--blue),var(--green))}'+
      '.cj-bar b{text-align:right;white-space:nowrap}'+
      '.cj-tw{overflow-x:auto}.cj-t{width:100%;min-width:540px;border-collapse:collapse;font-size:.76rem}'+
      '.cj-t th{font-size:.62rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.07em;text-align:left;padding:.4rem .45rem;border-bottom:1px solid var(--bd);white-space:nowrap;background:transparent}'+
      '.cj-t td{padding:.45rem .45rem;border-bottom:1px solid var(--bd);vertical-align:top}.cj-t .r{text-align:right;white-space:nowrap}.cj-t .nw{white-space:nowrap}'+
      '.cj-t tr.cj-o{cursor:pointer}.cj-t tr.cj-o:hover td{background:var(--sur2)}'+
      '.cj-ok{border-radius:var(--rs);padding:.6rem .75rem;font-size:.76rem;line-height:1.45;border:1px solid}'+
      '.cj-nota{font-size:.74rem;color:var(--tx2);background:var(--sur2);border-radius:var(--rs);padding:.6rem .7rem;line-height:1.5}'+
      '@media(max-width:1100px){.cj-g{grid-template-columns:1fr}.cj-k{grid-template-columns:repeat(3,minmax(0,1fr))}}'+
      '@media(max-width:700px){.cj-2{grid-template-columns:1fr}.cj-k{grid-template-columns:repeat(2,minmax(0,1fr))}.cj-dia{flex-basis:160px}.cj-b{padding:.85rem .8rem}}';
    document.head.appendChild(s);
  }

  function caja(){ return document.getElementById('cajaBody'); }

  function cargar(vid, fecha){
    css();
    var box=caja(); if(!box) return;
    ST.vista='dia';
    if(vid!==undefined) ST.vid=vid;
    if(fecha!==undefined) ST.fecha=fecha;
    if(!ST.data) box.innerHTML="<div class='loading'><div class='spin'></div>Cargando la caja...</div>";
    else box.style.opacity='.55';
    var pedido={ p_vendedor: ST.vid||null, p_fecha: ST.fecha||null };
    // 2026-12-19: turno, para que una respuesta vieja (dos toques rápidos en días distintos) no pise la pantalla
    var turno=(ST.seq=(ST.seq||0)+1);
    Promise.resolve().then(function(){ return apiPost('rpc/caja_ver', pedido); }).then(function(o){
      if(turno!==ST.seq) return;
      box.style.opacity='';
      if(!o || typeof o!=='object' || Array.isArray(o) || o.code || (o.message && !o.vendedor && !o.sin_caja)){
        throw new Error((o && o.message) || 'respuesta vacía');
      }
      ST.data=o;
      if(o.vendedor) ST.vid=o.vendedor.id;
      pintar();
      // 2026-12-19: para un día puntual se piden las explicaciones alrededor de ESE día (sin fechas la base devuelve solo
      // los últimos 45 días y un día más viejo ya revisado volvía a verse "con diferencia")
      if(ST.fecha && o.fecha) traerExp(mover(o.fecha,-21), mover(o.fecha,7)); else traerExp();
    }).catch(function(e){
      if(turno!==ST.seq) return;
      box.style.opacity='';
      console.error('[caja]', e);
      box.innerHTML="<div style='color:var(--red);padding:1.5rem;text-align:center'>No se pudo cargar la caja<br><small style='color:var(--tx3)'>"+esc(e && e.message || e)+"</small><br><br><button class='btn btn-g' onclick='cajaCargar()'>Reintentar</button></div>";
    });
  }

  // ── 2026-12-11: por qué un día dio diferencia y si ya está resuelto ──
  // caja_explicaciones (base): cuánto de la diferencia eran gastos cargados antes de contar que se aprobaron después (o siguen
  // esperando), y la revisión del admin si la hay. Si la función no está o falla, la caja se ve como siempre.
  function traerExp(desde, hasta){
    var vid=ST.vid, turno=(ST.expSeq=(ST.expSeq||0)+1);
    Promise.resolve().then(function(){ return apiPost('rpc/caja_explicaciones',{ p_vendedor: vid||null, p_desde: desde||null, p_hasta: hasta||null }); }).then(function(o){
      if(turno!==ST.expSeq || !o || typeof o!=='object' || Array.isArray(o) || o.code || !o.dias) return;
      var firma=JSON.stringify(o); if(firma===ST.expFirma && ST.expVid===vid) return;
      ST.expFirma=firma; ST.expVid=vid; ST.exp=o.dias||{}; ST.pend=o.pendientes||null; ST.expAdmin=!!o.es_admin;
      pintar();
    }).catch(function(e){ console.warn('[caja] explicaciones', e && e.message || e); });
  }
  function expDe(f){ return (ST.exp && ST.expVid===ST.vid && ST.exp[String(f).slice(0,10)]) || null; }
  // null = sin novedad · 'rev' = la revisó el admin · 'exp' = la diferencia se explica sola
  function resuelta(f){ var x=expDe(f); if(!x) return null; if(x.revision) return 'rev'; if(x.explicada) return 'exp'; return null; }
  function estDe(d){
    var e=EST[d.estado]||['var(--tx3)',d.estado];
    if(d.estado==='con_diferencia'){ var r=resuelta(d.fecha); if(r==='rev') return ['var(--blue)','Revisada']; if(r==='exp') return ['var(--green)','Diferencia explicada']; }
    return e;
  }
  window.cajaRevAbrir=function(si){ ST.revAbierta=!!si; pintar(); if(si){ var t=document.getElementById('cjRevNota'); if(t){ try{ t.focus(); }catch(e){} } } };
  window.cajaRevGuardar=function(){
    var t=document.getElementById('cjRevNota'), b=document.getElementById('cjRevBtn'), nota=t?String(t.value||'').trim():'';
    if(nota.length<3){ toast('Escribí qué pasó con esa diferencia','twarn'); if(t){ try{ t.focus(); }catch(e){} } return; }
    if(ST.revEnviando) return; ST.revEnviando=true; if(b){ b.disabled=true; b.textContent='Guardando…'; }
    apiPost('rpc/caja_revisar',{ p_vendedor: ST.vid, p_fecha: String(ST.data.fecha).slice(0,10), p_nota: nota }).then(function(r){
      ST.revEnviando=false; if(Array.isArray(r)) r=r[0];
      if(!r || !r.ok) throw new Error((r && r.message) || 'no se guardó');
      ST.revAbierta=false; ST.expFirma=null; toast('✔ Día marcado como revisado','tok'); pintar(); traerExp();
    }).catch(function(e){ ST.revEnviando=false; if(b){ b.disabled=false; b.textContent='Guardar revisión'; } toast('No se pudo guardar: '+(e && e.message || e),'terr'); });
  };

  function delta(a,b,ayer){
    a=num(a); b=num(b); if(!b) return '';
    var p=Math.round((a-b)/b*100);
    return "<small style='color:"+(p>=0?'var(--green)':'var(--red)')+"'>"+(p>=0?'▲ +':'▼ ')+p+'% vs '+esc(ayer)+'</small>';
  }

  function tagsMov(m, D){
    var t='', x=m.extra||{};
    if(m.tipo==='ajuste'){
      t+=" <span class='cj-tag' style='color:var(--yel)'>corrección: "+esc(x.motivo||'cambió')+(x.fecha_original?' · era del '+esc(fCorta(x.fecha_original)):'')+"</span>";
    } else if(m.origen==='cc_pago'){
      if(x.completa){ if(num(x.pagado)>num(m.monto)+1) t+=" <span class='cj-tag'>completa el pedido</span>"; }
      else if(num(x.pedido_total)>0) t+=" <span class='cj-tag' style='color:var(--yel)'>parcial · "+plata(x.pagado)+" de "+plata(x.pedido_total)+"</span>";
    }
    if(m.tarde) t+=" <span class='cj-tag'>es del "+esc(m.dia)+"</span>";
    return t;
  }

  // ════════ ETAPA 3 (2026-12-05): el mes en calendario; cada semana (lunes a domingo) es la suma de sus cajas ════════
  var MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  function corto(n){ n=Math.round(num(n)); var s=n<0?'−':'', a=Math.abs(n); if(a>=1e6) return s+'$'+(Math.round(a/1e5)/10).toString().replace('.',',')+'M'; if(a>=1e4) return s+'$'+Math.round(a/1e3)+'K'; return s+'$'+a.toLocaleString('es-AR'); }
  function cssMes(){
    if(document.getElementById('cjCssMes')) return;
    var s=document.createElement('style'); s.id='cjCssMes';
    s.textContent=
      '.cj-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.4rem}'+
      '.cj-cal .dh{font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;color:var(--tx3);font-weight:700;text-align:center;padding:.2rem 0}'+
      '.cj-c{background:var(--sur);border:1px solid var(--bd);border-radius:12px;padding:.5rem .55rem;min-height:86px;text-align:left;color:var(--tx);font-family:inherit;cursor:pointer;display:flex;flex-direction:column;gap:.18rem;min-width:0}'+
      '.cj-c:hover{border-color:var(--acc)}.cj-c.fuera{opacity:.45}.cj-c.vac{cursor:default;background:transparent;border-style:dashed}.cj-c.vac:hover{border-color:var(--bd)}'+
      '.cj-c.hoy{border-color:var(--blue);box-shadow:0 0 0 1px var(--blue) inset}'+
      '.cj-c .d{display:flex;align-items:center;justify-content:space-between;font-size:.72rem;color:var(--tx2);font-weight:700}'+
      '.cj-c .v{font-size:.9rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cj-c .m{font-size:.64rem;color:var(--tx3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
      '.cj-sem{grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:.3rem 1.1rem;align-items:center;background:var(--sur2);border-radius:10px;padding:.5rem .75rem;font-size:.74rem;color:var(--tx2);margin-bottom:.35rem}'+
      '.cj-sem b{color:var(--tx)}.cj-sem .t{font-weight:800;color:var(--tx);margin-right:.2rem}'+
      '.cj-ley{display:flex;flex-wrap:wrap;gap:.3rem .9rem;font-size:.68rem;color:var(--tx3);margin:.7rem 0 0}.cj-ley span{display:inline-flex;align-items:center;gap:.35rem}'+
      '@media(max-width:760px){.cj-cal{gap:.25rem}.cj-c{min-height:64px;padding:.35rem .3rem;border-radius:9px}.cj-c .v{font-size:.7rem}.cj-c .m{display:none}.cj-c .d{font-size:.66rem}}';
    document.head.appendChild(s);
  }
  function cargarMes(mes){
    var box=caja(); if(!box) return; css(); cssMes();
    ST.vista='mes'; if(mes!==undefined) ST.mes=mes;
    if(!ST.mesData) box.innerHTML="<div class='loading'><div class='spin'></div>Cargando el mes...</div>"; else box.style.opacity='.55';
    Promise.resolve().then(function(){ return apiPost('rpc/caja_mes',{ p_vendedor: ST.vid||null, p_mes: ST.mes||null }); }).then(function(o){
      box.style.opacity='';
      if(!o || typeof o!=='object' || Array.isArray(o) || o.code || (o.message && !o.vendedor && !o.sin_caja)) throw new Error((o && o.message) || 'respuesta vacía');
      ST.mesData=o; if(o.vendedor) ST.vid=o.vendedor.id; ST.mes=String(o.mes||'').slice(0,10)||ST.mes;
      pintarMes(); traerExp(mover(ST.mes,-7), mover(ST.mes,38));
    }).catch(function(e){
      box.style.opacity=''; console.error('[caja mes]', e);
      box.innerHTML="<div style='color:var(--red);padding:1.5rem;text-align:center'>No se pudo cargar el mes<br><small style='color:var(--tx3)'>"+esc(e && e.message || e)+"</small><br><br><button class='btn btn-g' onclick='cajaMes()'>Reintentar</button> <button class='btn btn-g' onclick='cajaDia()'>Volver al día</button></div>";
    });
  }
  function pintarMes(){
    var M=ST.mesData, box=caja(); if(!M||!box) return; css(); cssMes();
    var h="<div class='cj'>";
    if(M.sin_caja){ box.innerHTML=h+"<div class='cj-b'>Este vendedor no tiene caja.</div></div>"; return; }
    var nom=(M.vendedor&&M.vendedor.nombre)||'el vendedor', mes=String(M.mes).slice(0,10), m0=fObj(mes), hoy=String(M.hoy).slice(0,10), tol=num(M.tolerancia)||1000;
    var porF={}; (M.dias||[]).forEach(function(d){ porF[String(d.fecha).slice(0,10)]=d; });
    var antes=iso(new Date(m0.getFullYear(),m0.getMonth()-1,1)), despues=iso(new Date(m0.getFullYear(),m0.getMonth()+1,1));
    var puedeAntes=String(M.desde||'').slice(0,7)<mes.slice(0,7), puedeDesp=mes.slice(0,7)<hoy.slice(0,7);
    h+="<div class='cj-top'><p><b style='color:var(--tx)'>"+MESES[m0.getMonth()].charAt(0).toUpperCase()+MESES[m0.getMonth()].slice(1)+" "+m0.getFullYear()+" · caja de "+esc(nom)+"</b><br>Cada día muestra con cuánto cerró y cuánto entró o salió. Cada semana (lunes a domingo) es la suma de sus cajas. Tocá un día para ver el detalle.</p><div class='cj-ctl'>";
    (M.vendedores||[]).forEach(function(v){ h+="<button class='cj-chip"+(v.id===M.vendedor.id?' on':'')+"' onclick='cajaMesVend("+v.id+")'>👤 "+esc(v.nombre)+"</button>"; });
    h+="<button class='cj-chip' "+(puedeAntes?'':'disabled')+" onclick='cajaMes(\""+antes+"\")'>◀</button>";
    h+="<button class='cj-chip' "+(puedeDesp?'':'disabled')+" onclick='cajaMes(\""+despues+"\")'>▶</button>";
    h+="<button class='cj-chip' onclick='cajaMes(null)'>Este mes</button>";
    h+="<button class='cj-chip on' onclick='cajaDia()'>← Volver al día</button></div></div>";

    // totales del mes (solo días del mes)
    var T={ef:0,tr:0,env:0,gas:0,ent:0,aj:0,n:0,ok:0,dif:0,sin:0,rec:0,sumDif:0,pri:null,ult:null};
    (M.dias||[]).forEach(function(d){ var f=String(d.fecha).slice(0,10); if(f.slice(0,7)!==mes.slice(0,7)) return;
      T.ef+=num(d.entro_efectivo); T.tr+=num(d.entro_transferencia); T.env+=num(d.enviado); T.gas+=num(d.gastos); T.ent+=num(d.entregado); T.aj+=num(d.ajustes); T.n++;
      if(d.estado==='conteo_ok') T.ok++; else if(d.estado==='con_diferencia'){ if(resuelta(d.fecha)) T.ok++; else { T.dif++; T.sumDif+=num(d.diferencia); } } else if(d.estado==='sin_conteo') T.sin++; else T.rec++;
      if(!T.pri) T.pri=d; T.ult=d; });
    h+="<div class='cj-b'><h3>El mes en números <span class='cj-tag'>"+T.n+" día"+(T.n===1?'':'s')+" cerrado"+(T.n===1?'':'s')+"</span></h3>";
    if(!T.n) h+="<div class='cj-nota'>Todavía no hay días cerrados en este mes.</div>";
    else h+="<div class='cj-k'>"
      +"<div><span>Cobró en efectivo</span><b class='n'>"+plata(T.ef)+"</b></div>"
      +"<div><span>Le transfirieron</span><b class='n'>"+plata(T.tr)+"</b></div>"
      +"<div><span>Gastos</span><b class='n'>"+plata(T.gas)+"</b></div>"
      +"<div><span>Entregó a la empresa</span><b class='n'>"+plata(T.ent)+"</b></div>"
      +"<div><span>Abrió / cerró</span><b class='n'>"+corto(T.pri.abre)+" → "+corto(T.ult.cierra)+"</b><small>"+fCorta(String(T.pri.fecha).slice(0,10))+" al "+fCorta(String(T.ult.fecha).slice(0,10))+"</small></div>"
      +"<div><span>Conteos</span><b class='n'>"+T.ok+" bien"+(T.dif?" · "+T.dif+" con dif.":"")+"</b><small>"+(T.sin?T.sin+" sin contar":"ninguno sin contar")+(T.dif?" · diferencias: "+signo(T.sumDif):"")+"</small></div>"
      +"</div>";
    h+="</div>";

    // calendario: semanas de lunes a domingo
    h+="<div class='cj-b'><div class='cj-cal'>";
    ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].forEach(function(x){ h+="<div class='dh'>"+x+"</div>"; });
    var ini=lunesDe(mes), finMes=iso(new Date(m0.getFullYear(),m0.getMonth()+1,0)), f=ini, guard=0;
    while(f<=finMes && guard++<7){
      var S={n:0,ef:0,tr:0,env:0,gas:0,ent:0,aj:0,abre:null,cierra:null,ok:0,dif:0,sin:0,sumDif:0}, lunes=f;
      for(var k=0;k<7;k++){
        var d=porF[f], dia=fObj(f), fuera=f.slice(0,7)!==mes.slice(0,7), esHoy=(f===hoy);
        if(d){
          var e=estDe(d), rs=(d.estado==='con_diferencia')?resuelta(d.fecha):null, neto=num(d.cierra)-num(d.abre);
          S.n++; S.ef+=num(d.entro_efectivo); S.tr+=num(d.entro_transferencia); S.env+=num(d.enviado); S.gas+=num(d.gastos); S.ent+=num(d.entregado); S.aj+=num(d.ajustes);
          if(S.abre===null) S.abre=num(d.abre); S.cierra=num(d.cierra);
          if(d.estado==='conteo_ok') S.ok++; else if(d.estado==='con_diferencia'){ if(rs){ S.res=(S.res||0)+1; } else { S.dif++; S.sumDif+=num(d.diferencia); } } else if(d.estado==='sin_conteo') S.sin++;
          h+="<button class='cj-c"+(fuera?' fuera':'')+"' onclick='cajaDia(\""+f+"\")' title='"+esc(fLarga(f)+' · '+e[1]+' · abrió '+plata(d.abre)+', cerró '+plata(d.cierra)+(d.diferencia!=null?' · diferencia del conteo '+signo(d.diferencia):''))+"'>"
            +"<span class='d'><span>"+dia.getDate()+"</span><i class='cj-dot' style='background:"+e[0]+"'></i></span>"
            +"<span class='v n'>"+corto(d.cierra)+"</span>"
            +"<span class='m n' style='color:"+(neto>=0?'var(--green)':'var(--acc)')+"'>"+(neto>=0?'+':'−')+corto(Math.abs(neto)).replace('−','')+"</span></button>";
        } else if(esHoy || (f>String(M.ultimo_cerrado||'').slice(0,10) && f<hoy && f>=String(M.desde||'').slice(0,10))){
          h+="<button class='cj-c hoy"+(fuera?' fuera':'')+"' onclick='cajaDia(null)' title='Caja abierta'><span class='d'><span>"+dia.getDate()+"</span><i class='cj-dot' style='background:var(--blue)'></i></span><span class='v' style='font-size:.72rem;color:var(--blue)'>"+(esHoy?'Hoy':'Abierta')+"</span><span class='m'>abierta</span></button>";
        } else {
          h+="<div class='cj-c vac"+(fuera?' fuera':'')+"'><span class='d'><span>"+dia.getDate()+"</span></span></div>";
        }
        f=mover(f,1);
      }
      if(S.n){
        var entro=S.ef+S.tr+S.env, salio=S.gas+S.ent;
        h+="<div class='cj-sem'><span class='t'>Semana del "+fObj(lunes).getDate()+"/"+(fObj(lunes).getMonth()+1)+"</span>"
          +"<span>abrió <b class='n'>"+plata(S.abre)+"</b></span><span>+ entró <b class='n' style='color:var(--green)'>"+plata(entro)+"</b></span><span>− salió <b class='n'>"+plata(salio)+"</b></span>"
          +(S.aj?"<span>± correcciones <b class='n'>"+signo(S.aj)+"</b></span>":"")
          +"<span>= cerró <b class='n'>"+plata(S.cierra)+"</b></span>"
          +(Math.abs((S.abre+entro-salio+S.aj)-S.cierra)>=1?"<span style='color:var(--red)'>⚠ la suma no cierra por "+signo((S.abre+entro-salio+S.aj)-S.cierra)+"</span>":"<span style='color:var(--green)'>✔ la suma de "+S.n+" caja"+(S.n===1?'':'s')+" cierra</span>")
          +"<span style='margin-left:auto'>"+(S.ok?S.ok+" contada"+(S.ok===1?'':'s'):"")+(S.dif?(S.ok?' · ':'')+"<b style='color:var(--red)'>"+S.dif+" con diferencia ("+signo(S.sumDif)+")</b>":"")+(S.res?((S.ok||S.dif)?' · ':'')+S.res+" con diferencia ya resuelta":"")+(S.sin?((S.ok||S.dif||S.res)?' · ':'')+S.sin+" sin contar":"")+"</span></div>";
      }
    }
    h+="</div><div class='cj-ley'>";
    ['conteo_ok','con_diferencia','sin_conteo','reconstruida'].forEach(function(k){ h+="<span><i class='cj-dot' style='background:"+EST[k][0]+"'></i>"+EST[k][1]+"</span>"; });
    h+="<span><i class='cj-dot' style='background:var(--blue)'></i>Abierta</span><span>· el número grande es con cuánto cerró el día; abajo, cuánto subió o bajó la caja ese día</span></div></div>";
    h+="</div>";
    box.innerHTML=h;
  }
  window.cajaMes=function(mes){ cargarMes(mes); };
  window.cajaMesVend=function(vid){ ST.vid=vid; ST.mesData=null; cargarMes(); };
  window.cajaDia=function(fecha){ ST.vista='dia'; cargar(ST.vid, fecha===undefined?ST.fecha:fecha); };

  function pintar(){
    if(ST.vista==='mes'){ pintarMes(); return; }
    var D=ST.data, box=caja(); if(!D||!box) return;
    var h="<div class='cj'>";

    if(D.sin_caja){
      h+="<div class='cj-b'>Este vendedor no tiene caja.</div></div>"; box.innerHTML=h; return;
    }
    var nom=(D.vendedor&&D.vendedor.nombre)||'el vendedor';
    var dias=D.dias||[], i, d;
    var idx=-1; for(i=0;i<dias.length;i++){ if(String(dias[i].fecha).slice(0,10)===String(D.fecha).slice(0,10)) idx=i; }
    var prev=idx>0?dias[idx-1]:null;

    // ── arriba: quién, qué día ──
    h+="<div class='cj-top'><p>Una caja por día: cada una abre con lo que cerró la anterior. Un día cerrado no se modifica; si después se corrige algo, aparece como corrección en el día siguiente. Si un conteo dio diferencia, abajo ves por qué (por ejemplo, gastos que aprobaste después) y podés dejarlo <b style='color:var(--tx2)'>marcado como revisado</b>.</p><div class='cj-ctl'>";
    (D.vendedores||[]).forEach(function(v){
      h+="<button class='cj-chip"+(v.id===D.vendedor.id?' on':'')+"' onclick='cajaCargar("+v.id+",null)'>👤 "+esc(v.nombre)+"</button>";
    });
    h+="<button class='cj-chip' "+(String(D.fecha)<=String(D.desde)?'disabled':'')+" onclick='cajaCargar(undefined,\""+mover(D.fecha,-1)+"\")'>◀</button>";
    h+="<button class='cj-chip' "+(D.abierta?'disabled':'')+" onclick='cajaCargar(undefined,\""+mover(D.fecha,1)+"\")'>▶</button>";
    h+="<button class='cj-chip"+(D.abierta?' on':'')+"' onclick='cajaCargar(undefined,null)'>Hoy</button>";
    h+="<button class='cj-chip' onclick='cajaMes(\""+String(D.fecha).slice(0,7)+"-01\")'>📅 Ver el mes</button>";   // 2026-12-19: el mes del día que se está mirando
    h+="<button class='cj-chip' onclick='cajaCargar()'>↻ Actualizar</button></div></div>";

    // ── tira de días + semana ──
    var lun=lunesDe(D.fecha), dom=mover(lun,6), sCob=0, sVen=0, sUni=0, sN=0;
    h+="<div class='cj-dias' id='cjDias'>";
    dias.slice(-21).forEach(function(x){
      var f=String(x.fecha).slice(0,10), e=estDe(x);
      if(f>=lun && f<=dom){ sCob+=num(x.entro); sVen+=num(x.vendido); sUni+=num(x.unidades); sN++; }
      h+="<button class='cj-dia"+(f===String(D.fecha).slice(0,10)?' sel':'')+"' onclick='cajaCargar(undefined,"+(x.abierta?'null':'"'+f+'"')+")'>"
        +"<div class='f'>"+esc(fCorta(f))+"</div><div class='c n'>"+plata(x.cierra)+"</div>"
        +"<div class='e'><i class='cj-dot' style='background:"+e[0]+"'></i>"+esc(e[1])+(x.estado==='con_diferencia'&&x.diferencia!=null&&!resuelta(x.fecha)?' '+signo(x.diferencia):'')+"</div>"
        +"<div class='m n'>Entró "+plata(x.entro)+" · salió "+plata(x.salio)+"</div></button>";
    });
    h+="<div class='cj-dia sem'><div class='f'>Semana del "+esc(fCorta(lun).split(' ')[1])+" ("+sN+(sN===1?' día':' días')+")</div><div class='c n'>"+plata(sCob)+"</div><div class='e'>cobrado en total</div><div class='m n'>Vendido "+plata(sVen)+" · "+sUni+" u.</div></div>";
    h+="</div>";

    h+="<div class='cj-g'><div>";

    // ── la cuenta del día ──
    var fin=num(D.cierra), ents=(D.movimientos||[]).filter(function(m){return m.tipo==='entrega';});
    h+="<div class='cj-b'><h3>Caja del "+esc(fLarga(D.fecha))+" <span class='cj-tag' style='"+(D.abierta?'color:var(--blue)':'')+"'>"+(D.abierta?'Abierta':'Cerrada')+"</span></h3>";
    h+="<div class='cj-l'><span>Abrió con"+(prev?"<small>"+(Math.abs(num(prev.cierra)-num(D.abre))<1?'✓ igual al cierre del '+esc(fLarga(prev.fecha)):'⚠ NO coincide con el cierre anterior ('+plata(prev.cierra)+')')+"</small>":"<small>saldo con el que arrancó la cadena</small>")+"</span><b class='n'>"+plata(D.abre)+"</b></div>";
    h+="<div class='cj-l'><span>+ Entró en efectivo</span><b class='n' style='color:var(--green)'>"+signo(D.entro_efectivo)+"</b></div>";
    h+="<div class='cj-l'><span>+ Entró por transferencia<small>a la cuenta de "+esc(nom)+"</small></span><b class='n' style='color:var(--green)'>"+signo(D.entro_transferencia)+"</b></div>";
    if(num(D.enviado)) h+="<div class='cj-l'><span>+ Plata que le mandó la empresa</span><b class='n' style='color:var(--green)'>"+signo(D.enviado)+"</b></div>";
    h+="<div class='cj-l'><span>− Gastos aprobados</span><b class='n' style='color:var(--red)'>"+signo(-num(D.gastos))+"</b></div>";
    h+="<div class='cj-l'><span>− Entregó a la empresa"+(ents.length?"<small>"+ents.map(function(m){return esc(m.detalle||'Entrega')+' '+plata(-num(m.monto));}).join(' · ')+"</small>":'')+"</span><b class='n' style='color:var(--acc)'>"+signo(-num(D.entregado))+"</b></div>";
    if(num(D.ajustes)) h+="<div class='cj-l'><span>± Correcciones de días anteriores</span><b class='n' style='color:var(--yel)'>"+signo(D.ajustes)+"</b></div>";
    h+="<div class='cj-l tot'><span>"+(D.abierta?'Tiene que tener':'Tenía que tener')+(fin<0?"<small style='font-weight:400'>en negativo = plata a favor de "+esc(nom)+" (puso de la suya)</small>":'')+"</span><span class='n' style='"+(fin<0?'color:var(--cyan)':'')+"'>"+plata(fin)+"</span></div></div>";

    // ── cruce con el saldo del sistema (control de la etapa de prueba) ──
    var c=D.cruce||{};
    h+="<div class='cj-b'><h3>Control contra el sistema</h3>";
    if(c.ok) h+="<div class='cj-ok' style='background:var(--gdim);border-color:var(--green);color:var(--tx)'><b style='color:var(--green)'>✓ Coincide al peso.</b> La caja de hoy da "+plata(c.caja)+" y el saldo que calcula el sistema para "+esc(nom)+" también.</div>";
    else h+="<div class='cj-ok' style='background:var(--rdim);border-color:var(--red);color:var(--tx)'><b style='color:var(--red)'>⚠ No coincide.</b> La caja da "+plata(c.caja)+" y el sistema "+(c.saldo_sistema==null?'no contestó':plata(c.saldo_sistema))+(c.dif!=null?" (diferencia "+signo(c.dif)+")":'')+". Avisá para revisarlo.</div>";
    h+="</div>";

    // ── conteo (etapa 2, 2026-12-05): lo que contó el vendedor contra lo que dice el sistema ──
    h+="<div class='cj-b'><h3>Conteo de "+esc(nom)+"</h3>";
    var cts=D.conteos||[], tol=num(D.tolerancia)||1000;
    function horaAR(ts){ try{ return new Date(ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'America/Argentina/Buenos_Aires'}); }catch(e){ return ''; } }
    if(D.conteo){
      h+="<div class='cj-l'><span>Efectivo que contó</span><b class='n'>"+plata(D.conteo.efectivo)+"</b></div><div class='cj-l'><span>En su cuenta</span><b class='n'>"+plata(D.conteo.cuenta)+"</b></div>"
        +"<div class='cj-l tot'><span>Diferencia contra el sistema</span><span class='n' style='color:"+(Math.abs(num(D.conteo.diferencia))<=tol?'var(--green)':'var(--red)')+"'>"+signo(D.conteo.diferencia)+"</span></div>"
        +(D.conteo.nota?"<div class='cj-nota' style='margin-top:.6rem'>📝 "+esc(D.conteo.nota)+"</div>":'');
      // 2026-12-11: por qué dio diferencia y si ya está resuelta
      var X=expDe(D.fecha), fuera=Math.abs(num(D.conteo.diferencia))>tol;
      if(X && fuera){
        var gd=num(X.gastos_despues), gs=num(X.gastos_sin_aprobar);
        if(gd>0) h+="<div class='cj-ok' style='margin-top:.6rem;background:var(--gdim);border-color:var(--green);color:var(--tx)'><b>"+plata(gd)+"</b> de esa diferencia eran gastos que "+esc(nom)+" había cargado antes de contar y se aprobaron después: ya están descontados en la caja del día siguiente.</div>";
        if(gs>0) h+="<div class='cj-nota' style='margin-top:.6rem'><b>"+plata(gs)+"</b> son gastos cargados antes de contar que <b>todavía esperan tu aprobación</b> (Dashboard → Gastos pendientes).</div>";
        if(gd>0||gs>0) h+="<div class='cj-l tot'><span>Diferencia que queda sin explicar</span><span class='n' style='color:"+(Math.abs(num(X.resto))<=tol?'var(--green)':'var(--red)')+"'>"+signo(X.resto)+(Math.abs(num(X.resto))<=tol?' ✔':'')+"</span></div>";
      }
      if(X && X.revision){
        h+="<div class='cj-ok' style='margin-top:.6rem;background:var(--gdim);border-color:var(--green);color:var(--tx)'><b>✔ Revisada</b>"+(X.revision.at?" el "+esc(new Date(X.revision.at).toLocaleDateString('es-AR',{day:'numeric',month:'numeric',timeZone:'America/Argentina/Buenos_Aires'})):'')+": "+esc(X.revision.nota)+"</div>";
      } else if(fuera && ST.expAdmin && !(X && X.explicada)){
        if(ST.revAbierta) h+="<div style='margin-top:.7rem'><textarea id='cjRevNota' maxlength='400' placeholder='Qué pasó con esta diferencia (queda guardado junto al día)' style='width:100%;box-sizing:border-box;min-height:64px;background:var(--sur2);border:1px solid var(--bd);border-radius:10px;color:var(--tx);font:inherit;font-size:.8rem;padding:.55rem .65rem;resize:vertical'></textarea>"
          +"<div style='display:flex;gap:.4rem;margin-top:.45rem'><button id='cjRevBtn' class='btn btn-a' style='font-size:.74rem' onclick='cajaRevGuardar()'>Guardar revisión</button><button class='btn btn-g' style='font-size:.74rem' onclick='cajaRevAbrir(false)'>Cancelar</button></div></div>";
        else h+="<button class='btn btn-g' style='font-size:.74rem;margin-top:.7rem' onclick='cajaRevAbrir(true)'>✔ Marcar como revisada</button>"
          +"<div class='cj-nota' style='margin-top:.45rem'>El día cerrado no se modifica: la revisión queda anotada al lado, con tu nota, y deja de figurar como pendiente.</div>";
      }
    } else if(D.abierta && cts.length){
      var u=cts[0], cambio=num(D.cierra)-num(u.sistema);
      h+="<div class='cj-l'><span>Efectivo que contó<small>a las "+esc(horaAR(u.ts))+(u.por_admin?' · lo cargó el admin':'')+"</small></span><b class='n'>"+plata(u.efectivo)+"</b></div><div class='cj-l'><span>En su cuenta</span><b class='n'>"+plata(u.cuenta)+"</b></div>"
        +"<div class='cj-l tot'><span>Diferencia contra el sistema</span><span class='n' style='color:"+(u.dentro?'var(--green)':'var(--red)')+"'>"+signo(u.diferencia)+"</span></div>"
        +(u.nota?"<div class='cj-nota' style='margin-top:.6rem'>📝 "+esc(u.nota)+"</div>":'')
        +(Math.abs(cambio)>=1?"<div class='cj-nota' style='margin-top:.6rem'>Después del conteo hubo movimientos por "+signo(cambio)+". Si vuelve a contar, vale el último.</div>":'')
        +(cts.length>1?"<div class='cj-nota' style='margin-top:.6rem'>Contó "+cts.length+" veces hoy: "+cts.map(function(c){ return esc(horaAR(c.ts))+' '+signo(c.diferencia); }).join(' · ')+"</div>":'');
    } else {
      if(D.abierta && ST.pend && ST.expVid===ST.vid && num(ST.pend.total)>0) h+="<div class='cj-l'><span>Gastos esperando tu aprobación<small>"+ST.pend.n+" gasto"+(ST.pend.n===1?'':'s')+" · esa plata ya salió de su mano: al contar se descuenta</small></span><b class='n' style='color:var(--yel)'>"+plata(ST.pend.total)+"</b></div>";
      h+="<div class='cj-nota'>"+(D.abierta?'Todavía no contó la caja de hoy. La cuenta desde su app (Mi caja). Si no lo hace, a las 00:00 el día se cierra solo dando por bueno el sistema y te llega un aviso.'
          :(D.estado==='reconstruida'?'Día armado con los movimientos que ya estaban en el sistema (es anterior a la caja diaria).':'No contó: el día se cerró solo a las 00:00, dando por bueno lo que dice el sistema.'))
        +" Se compara el total (efectivo + cuenta) y se aceptan hasta "+plata(tol)+" de diferencia.</div>";
    }
    h+="</div>";

    // ── pedidos con pago parcial ──
    var parc=D.parciales||[], tp=0; parc.forEach(function(p){ tp+=num(p.resta); });
    h+="<div class='cj-b'><h3>Pedidos con pago parcial <span class='n' style='color:var(--yel)'>"+(parc.length?plata(tp)+' por cobrar':'ninguno')+"</span></h3>";
    parc.forEach(function(p){
      h+="<div class='cj-l'><span>"+esc(nomCli(p.cliente))+"<small>"+esc(p.nro)+" · pagó "+plata(p.pagado)+" de "+plata(p.total)+"</small></span><b class='n'>"+plata(p.resta)+"</b></div>";
    });
    h+="</div>";

    h+="</div><div>";

    // ── lo vendido ──
    var S=D.stats||{}, ven=num(S.vendido), gan=ven-num(S.costo); if(D.abierta) prev=null; var ay=prev?fCorta(prev.fecha).split(' ')[0].toLowerCase():'', hoyD=idx>=0?dias[idx]:null;
    h+="<div class='cj-b'><h3>Lo que se vendió el "+esc(fLarga(D.fecha))+"</h3><div class='cj-k'>"
      +"<div><span>Vendido</span><b class='n'>"+plata(ven)+"</b>"+(prev?delta(ven,prev.vendido,ay):'')+"</div>"
      +(D.es_admin?"<div><span>Ganancia</span><b class='n' style='color:var(--green)'>"+plata(gan)+"</b><small>"+(ven?Math.round(gan/ven*100)+'% de margen':'—')+(num(S.sin_costo)?' · '+S.sin_costo+' sin costo':'')+"</small></div>":'')
      +"<div><span>Órdenes</span><b class='n'>"+num(S.ordenes)+"</b>"+(prev?delta(S.ordenes,prev.ordenes,ay):'')+"</div>"
      +"<div><span>Unidades</span><b class='n'>"+num(S.unidades)+"</b>"+(prev?delta(S.unidades,prev.unidades,ay):'')+"</div>"
      +"<div><span>Productos</span><b class='n'>"+num(S.productos)+"</b><small>distintos</small></div>"
      +"<div><span>Clientes</span><b class='n'>"+num(S.clientes)+"</b><small>"+(num(S.ordenes)?'ticket '+plata(ven/num(S.ordenes)):'—')+"</small></div>"
      +"</div></div>";

    // ── top productos + quién pagó ──
    var top=(D.top||[]).filter(function(t){ return String(t.nombre||'').indexOf('🚚 Envío')!==0; }).slice(0,8), mx=1; top.forEach(function(t){ if(num(t.total)>mx) mx=num(t.total); });
    var pg={}, pgl=[], mc=1;
    (D.movimientos||[]).forEach(function(m){ if(m.tipo==='cobro'){ var k=esEnv(m.nro_orden)?'🚚 Envíos cobrados':nomCli(m.detalle); pg[k]=(pg[k]||0)+num(m.monto); } });
    for(var k in pg){ if(Object.prototype.hasOwnProperty.call(pg,k)) pgl.push([k,pg[k]]); }
    pgl.sort(function(a,b){return b[1]-a[1];}); pgl=pgl.slice(0,8); pgl.forEach(function(p){ if(p[1]>mc) mc=p[1]; });
    h+="<div class='cj-2'><div class='cj-b'><h3>Productos más vendidos</h3>"+(top.length?'':"<div class='cj-nota'>Sin ventas ese día.</div>");
    top.forEach(function(t){
      h+="<div class='cj-bar'><span title='"+esc(t.nombre)+"'><b style='color:var(--acc)'>×"+num(t.unidades)+"</b> "+esc(t.nombre)+"</span><i style='width:"+Math.max(4,Math.round(num(t.total)/mx*100))+"%'></i><b class='n'>"+plata(t.total)+"</b></div>";
    });
    h+="</div><div class='cj-b'><h3>Quién pagó</h3>"+(pgl.length?'':"<div class='cj-nota'>Sin cobros ese día.</div>");
    pgl.forEach(function(p){
      h+="<div class='cj-bar'><span title='"+esc(p[0])+"'>"+esc(p[0])+"</span><i style='width:"+Math.max(4,Math.round(p[1]/mc*100))+"%;background:linear-gradient(90deg,#b79be8,var(--blue))'></i><b class='n'>"+plata(p[1])+"</b></div>";
    });
    h+="</div></div>";

    // ── órdenes del día ──
    var ords=D.ordenes||[];
    h+="<div class='cj-b'><h3>Órdenes del día <span class='cj-tag'>"+ords.length+" · tocá una para ver los productos</span></h3><div class='cj-tw'><table class='cj-t'><tr><th>Hora</th><th>Orden</th><th>Cliente</th><th class='r'>Unid.</th><th>Pago</th><th class='r'>Total</th></tr>";
    ords.forEach(function(o,n){
      var ab=!!ST.abiertas[o.nro];
      h+="<tr class='cj-o' onclick='cajaOrden(\""+esc(o.nro)+"\")'><td class='n nw' style='color:var(--tx3)'>"+esc(o.hora)+"</td><td class='nw'>"+esc(o.nro)+"</td><td>"+esc(esEnv(o.nro)?envTxt(o.nro):nomCli(o.cliente))+"</td><td class='r n'>"+(esEnv(o.nro)?'—':num(o.unidades))+"</td><td class='nw' style='color:var(--tx2)'>"+esc(o.medio)+"</td><td class='r n'><b>"+plata(o.total)+"</b></td></tr>";
      if(ab) h+="<tr><td></td><td colspan='5' style='color:var(--tx2);font-size:.72rem;line-height:1.55'>"+esc(o.productos).replace(/ · /g,'<br>')+"</td></tr>";
    });
    if(!ords.length) h+="<tr><td colspan='6' style='color:var(--tx3);text-align:center;padding:1rem'>Sin ventas ese día</td></tr>";
    h+="</table></div></div>";

    // ── movimientos de plata ──
    var movs=D.movimientos||[];
    h+="<div class='cj-b'><h3>Movimientos de plata <span class='cj-tag'>"+movs.length+" · cada peso que entró o salió</span></h3><div class='cj-tw'><table class='cj-t'><tr><th>Hora</th><th>Movimiento</th><th>Detalle</th><th>Medio</th><th class='r'>Monto</th><th class='r'>Saldo</th></tr>";
    movs.forEach(function(m){
      var col=num(m.monto)>0?'var(--green)':(m.tipo==='gasto'?'var(--red)':(m.tipo==='ajuste'?'var(--yel)':'var(--acc)'));
      var ic={cobro:'💵 Cobro',gasto:'🧾 Gasto',entrega:'📤 Entrega',envio:'📥 Envío',ajuste:'✏️ Corrección'}[m.tipo]||m.tipo;
      var sal=num(m.saldo);
      h+="<tr><td class='n nw' style='color:var(--tx3)'>"+esc(m.hora)+"</td><td class='nw'>"+ic+"</td><td>"+(esEnv(m.nro_orden)?esc(envTxt(m.nro_orden)):esc(m.tipo==='cobro'||m.tipo==='ajuste'?nomCli(m.detalle):(m.detalle||''))+(m.nro_orden?" <span style='color:var(--tx3)'>· "+esc(m.nro_orden)+"</span>":''))+tagsMov(m,D)+"</td>"
        +"<td class='nw' style='color:var(--tx2)'>"+(m.medio?esc(m.medio.charAt(0).toUpperCase()+m.medio.slice(1)):'—')+"</td>"
        +"<td class='r n' style='color:"+col+";font-weight:700'>"+signo(m.monto)+"</td><td class='r n' style='color:"+(sal<0?'var(--cyan)':'var(--tx2)')+"'>"+plata(sal)+"</td></tr>";
    });
    if(!movs.length) h+="<tr><td colspan='6' style='color:var(--tx3);text-align:center;padding:1rem'>Sin movimientos</td></tr>";
    h+="</table></div></div>";

    h+="</div></div></div>";
    box.innerHTML=h;
    var tira=document.getElementById('cjDias'), sel=tira&&tira.querySelector('.sel');
    if(tira && sel){ try{ tira.scrollLeft=Math.max(0, sel.offsetLeft - tira.clientWidth + sel.offsetWidth + 220); }catch(e){} }
  }

  window.cajaCargar=cargar;
  window.cajaOrden=function(nro){ ST.abiertas[nro]=!ST.abiertas[nro]; pintar(); };
})();
