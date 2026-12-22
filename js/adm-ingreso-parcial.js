/* ═══════════════════════════════════════════════════════════════════════════
   📥 INGRESO PARCIAL de un pedido en viaje (2026-12-22, pedido de Ger)
   Por Navidad Vía Cargo llega de a pedazos. Antes, para ingresar lo que llegó había que controlar el pedido entero
   y todo lo que faltaba se iba a Reclamos. Ahora: se marca SOLO lo que llegó → entra al stock en el momento y el resto
   sigue "en viaje" (sin reclamos). Cuando llega lo demás, se controla como siempre (lo que ya entró se saltea).
   Todo lo hace la base en una sola llamada: rpc/pedido_ingreso_parcial (docs/sql/2026-12-22-pedido-ingreso-parcial.sql).
   Entrada: botón "📥 Ingreso parcial" en las tarjetas de Pedidos en viaje que están en camino.
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
  var S = null;   // estado de la ventana abierta

  function E(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  function prodDe(id){ try{ return (window.prods||prods||[]).find(function(p){ return p.id===id; })||null; }catch(e){ return null; } }
  // 2026-12-22 (Ger): ml y género al lado del nombre, para no confundir un 100 ml con un 200 ml ni el de hombre con el de mujer
  function mlDe(pr){ var ml=0; try{ ml=pr&&pr.ml?Number(pr.ml):0; if(!(ml>0)&&pr&&typeof _mlDe==='function') ml=_mlDe(pr.id)||0; }catch(e){ ml=0; } return ml>0?ml:0; }
  function genDe(pr){ var k=''; try{ k=(typeof _genKey==='function')?_genKey(pr):''; }catch(e){} return k==='fem'?['\u2640\ufe0f','Femenino','#e0569b']:k==='mas'?['\u2642\ufe0f','Masculino','#3b8fe0']:k==='U'?['\u26a5','Unisex','#9b7be0']:null; }
  function pill(txt,col){ return "<span style='display:inline-block;font-size:.64rem;font-weight:700;padding:.04rem .42rem;border-radius:999px;border:1px solid "+(col||'var(--bd)')+";color:"+(col||'var(--tx2)')+";margin-left:.3rem;white-space:nowrap;vertical-align:1px'>"+txt+"</span>"; }
  function datosHTML(pr){ if(!pr) return ''; var ml=/\d+\s*ml\b/i.test(pr.nombre||'')?0:mlDe(pr), g=genDe(pr); return (ml?pill(ml+' ml'):'')+(g?pill(g[0]+' '+g[1],g[2]):pill('sin género','var(--yel)')); }
  function datosTxt(pr){ if(!pr) return ''; var ml=mlDe(pr), g=genDe(pr); return (ml?' · '+ml+' ml':'')+(g?' · '+g[1]:''); }
  function cerrar(){ var o=document.getElementById('ipOv'); if(o&&o.parentNode) o.parentNode.removeChild(o); S=null; }
  function procesado(it){ return ['en_stock','cancelado','recibido','parcial','faltante','fallado','controlado'].indexOf(it.estado_item)>=0; }

  window._ingParcialAbrir = function(pedidoId){
    cerrar();
    S = { id:pedidoId, ped:null, items:[], cant:{}, token:'ip-'+pedidoId+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,8), enviando:false, filtro:'' };
    var ov=document.createElement('div'); ov.id='ipOv';
    ov.style.cssText='position:fixed;inset:0;z-index:99980;background:rgba(5,7,12,.72);display:flex;align-items:center;justify-content:center;padding:.8rem';
    ov.innerHTML="<div id='ipCaja' style='background:var(--sur);border:1px solid var(--bd);border-radius:16px;max-width:680px;width:100%;max-height:90vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.55)'>"
      +"<div style='padding:1.4rem;text-align:center;color:var(--tx3)'><div class='spin'></div> Cargando el pedido…</div></div>";
    // 2026-12-22 (Ger): un clic afuera NO cierra (se perdía lo cargado). Solo la × o Cancelar.
    document.body.appendChild(ov);
    Promise.all([
      apiGet('pedidos_proveedor','select=id,nro_pedido,proveedor,estado&id=eq.'+pedidoId+'&limit=1'),
      apiGet('pedidos_proveedor_items','select=id,producto_id,nombre_proveedor,codigo_proveedor,cantidad_pedida,cantidad_recibida,estado_item&pedido_id=eq.'+pedidoId+'&estado_item=neq.cancelado&order=id')
    ]).then(function(r){
      if(!S || S.id!==pedidoId) return;
      if(!Array.isArray(r[0]) || !r[0][0] || !Array.isArray(r[1])) throw new Error('No se pudo leer el pedido');
      S.ped=r[0][0]; S.items=r[1];
      pintar();
    }).catch(function(e){
      var c=document.getElementById('ipCaja'); if(!c) return;
      c.innerHTML="<div style='padding:1.2rem'><b style='color:var(--red)'>No se pudo cargar el pedido.</b><div style='color:var(--tx2);font-size:.8rem;margin-top:.4rem'>"+E((e&&e.message)||e)+"</div>"
        +"<div style='text-align:right;margin-top:1rem'><button class='btn btn-g' onclick='_ingParcialCerrar()'>Cerrar</button></div></div>";
    });
  };
  window._ingParcialCerrar = function(){
    if(S&&S.enviando) return;
    var u=0; if(S) Object.keys(S.cant).forEach(function(k){ u+=S.cant[k]||0; });
    if(u){ var msg='Tenés cargadas '+u+' unidad'+(u===1?'':'es')+' sin ingresar. ¿Cerrar igual? (se pierden)';
      if(typeof bellConfirm==='function'){ bellConfirm(msg, cerrar); return; } if(!confirm(msg)) return; }
    cerrar();
  };

  function totales(){
    var n=0,u=0; Object.keys(S.cant).forEach(function(k){ var q=S.cant[k]||0; if(q>0){ n++; u+=q; } }); return {n:n,u:u};
  }
  function pie(){
    var t=totales(), el=document.getElementById('ipTot'), b=document.getElementById('ipOk');
    if(el) el.innerHTML = t.u ? ("<b style='color:var(--green)'>"+t.u+"</b> unidad"+(t.u===1?'':'es')+" de <b>"+t.n+"</b> producto"+(t.n===1?'':'s')) : "<span style='color:var(--tx3)'>Marcá lo que llegó</span>";
    if(b){ b.disabled=!t.u || S.enviando; b.style.opacity=b.disabled?'.5':'1'; }
  }

  function pintar(){
    var c=document.getElementById('ipCaja'); if(!c||!S) return;
    var p=S.ped;
    if(p.estado!=='pendiente'){
      c.innerHTML="<div style='padding:1.2rem'><b>"+E(p.nro_pedido)+"</b> ya no está en camino (está \""+E(p.estado)+"\"). El ingreso parcial es solo para pedidos en camino."
        +"<div style='text-align:right;margin-top:1rem'><button class='btn btn-g' onclick='_ingParcialCerrar()'>Cerrar</button></div></div>";
      return;
    }
    var vivos=S.items.filter(function(it){ return it.producto_id && !procesado(it) && (it.cantidad_pedida||0)>0; });
    var sinProd=S.items.filter(function(it){ return !it.producto_id && !procesado(it); });
    var ya=S.items.filter(function(it){ return it.estado_item==='en_stock'; });

    var h="<div style='padding:1rem 1.2rem .75rem;border-bottom:1px solid var(--bd)'>"
      +"<div style='display:flex;align-items:center;gap:.6rem'><div style='font-size:1.02rem;font-weight:800'>📥 Ingreso parcial · <span style='color:var(--acc)'>"+E(p.nro_pedido)+"</span> <span style='color:var(--tx3);font-weight:600;font-size:.82rem'>"+E(p.proveedor||'')+"</span></div>"
      +"<button onclick='_ingParcialCerrar()' style='margin-left:auto;background:none;border:0;color:var(--tx3);font-size:1.3rem;cursor:pointer;line-height:1'>×</button></div>"
      +"<div style='font-size:.76rem;color:var(--tx2);margin-top:.35rem;line-height:1.45'>Marcá <b>solo lo que llegó</b>: entra al stock ahora. Lo que falta <b>sigue en viaje</b> (no va a Reclamos). Cuando llegue el resto, lo controlás como siempre con <b>Controlar</b>.</div>"
      +"<div style='display:flex;gap:.4rem;margin-top:.6rem'><input id='ipBus' placeholder='Buscar en el pedido…' value='"+E(S.filtro)+"' style='flex:1;min-width:0;padding:.45rem .6rem;border-radius:9px;border:1px solid var(--bd);background:var(--sur2);color:var(--tx)'>"
      +"<button class='btn btn-g' style='font-size:.7rem;white-space:nowrap' onclick='_ingParcialLimpiar()'>Poner todo en 0</button></div></div>";

    h+="<div id='ipLista' style='padding:.35rem 1.2rem;overflow:auto;flex:1'>";
    if(!vivos.length) h+="<div style='padding:1rem 0;color:var(--tx3);font-size:.82rem'>No hay productos en viaje con producto del catálogo asignado en este pedido.</div>";
    vivos.forEach(function(it){
      var pr=prodDe(it.producto_id), q=S.cant[it.id]||0, max=it.cantidad_pedida||0;
      var nomCat=pr?pr.nombre:('#'+it.producto_id);
      h+="<div class='ipRow' data-q='"+E(norm((it.nombre_proveedor||'')+' '+nomCat))+"' style='display:flex;align-items:center;gap:.6rem;padding:.5rem 0;border-bottom:1px dashed var(--bd)'>"
        +"<div style='flex:1;min-width:0'><div style='font-size:.82rem;font-weight:700;"+(q?'color:var(--green)':'')+"'>"+E(nomCat)+datosHTML(pr)+"</div>"
        +"<div style='font-size:.68rem;color:var(--tx3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>"+E(it.nombre_proveedor||'')+" · en viaje <b style='color:var(--tx2)'>"+max+"</b></div></div>"
        +"<div style='display:flex;align-items:center;gap:.25rem;flex-shrink:0'>"
        +"<button class='btn btn-g' style='padding:.25rem .55rem;font-size:.9rem' onclick='_ingParcialMas("+it.id+",-1)'>−</button>"
        +"<input inputmode='numeric' value='"+(q||'')+"' placeholder='0' onfocus='this.select()' oninput='_ingParcialSet("+it.id+",this.value)' style='width:3.1rem;text-align:center;padding:.35rem .2rem;border-radius:8px;border:1px solid "+(q?'var(--green)':'var(--bd)')+";background:var(--sur2);color:var(--tx);font-weight:700' id='ipQ"+it.id+"'>"
        +"<button class='btn btn-g' style='padding:.25rem .55rem;font-size:.9rem' onclick='_ingParcialMas("+it.id+",1)'>+</button>"
        +"<button class='btn btn-g' style='padding:.25rem .5rem;font-size:.66rem' onclick='_ingParcialSet("+it.id+","+max+",1)'>Todo</button>"
        +"</div></div>";
    });
    if(sinProd.length){
      h+="<div style='margin-top:.7rem;font-size:.72rem;color:var(--yel)'>Sin producto del catálogo (machealos antes con 🔗 Machear para poder ingresarlos):</div>";
      sinProd.forEach(function(it){ h+="<div style='font-size:.72rem;color:var(--tx3);padding:.15rem 0'>• "+E(it.nombre_proveedor||'?')+" ×"+E(it.cantidad_pedida||0)+"</div>"; });
    }
    if(ya.length){
      h+="<div style='margin-top:.7rem;font-size:.72rem;color:var(--tx3)'>Ya ingresaron antes:</div>";
      ya.forEach(function(it){ var pr=prodDe(it.producto_id); h+="<div style='font-size:.72rem;color:var(--tx3);padding:.15rem 0'>✓ "+E(pr?pr.nombre:(it.nombre_proveedor||'?'))+" ×"+E(it.cantidad_recibida||it.cantidad_pedida||0)+"</div>"; });
    }
    h+="</div>";
    h+="<div style='padding:.75rem 1.2rem .95rem;border-top:1px solid var(--bd);display:flex;align-items:center;gap:.6rem;flex-wrap:wrap'>"
      +"<div id='ipTot' style='font-size:.8rem;flex:1;min-width:10rem'></div>"
      +"<button class='btn btn-g' onclick='_ingParcialCerrar()'>Cancelar</button>"
      +"<button class='btn btn-a' id='ipOk' onclick='_ingParcialEnviar()' style='font-weight:700;background:var(--green);color:#000'>📥 Ingresar al stock</button></div>";
    c.innerHTML=h;
    var bus=document.getElementById('ipBus');
    if(bus) bus.oninput=function(){ S.filtro=bus.value; filtrar(); };
    filtrar(); pie();
  }
  function filtrar(){
    var f=norm(S.filtro).trim().split(/\s+/).filter(Boolean);
    document.querySelectorAll('#ipLista .ipRow').forEach(function(r){
      var t=r.getAttribute('data-q')||''; r.style.display=f.every(function(w){ return t.indexOf(w)>=0; })?'':'none';
    });
  }
  function maxDe(id){ var it=S.items.find(function(x){ return x.id===id; }); return it?(it.cantidad_pedida||0):0; }
  window._ingParcialSet = function(id, v, repintar){
    if(!S||S.enviando) return;
    var q=parseInt(String(v).replace(/\D/g,''),10)||0, max=maxDe(id);
    if(q>max){ q=max; if(typeof toast==='function') toast('Hay '+max+' en viaje de ese producto','twarn'); repintar=1; }
    S.cant[id]=q;
    if(repintar){ var inp=document.getElementById('ipQ'+id); if(inp){ inp.value=q||''; inp.style.borderColor=q?'var(--green)':'var(--bd)'; } }
    else { var i2=document.getElementById('ipQ'+id); if(i2) i2.style.borderColor=q?'var(--green)':'var(--bd)'; }
    pie();
  };
  window._ingParcialMas = function(id, d){ if(!S) return; window._ingParcialSet(id, Math.max(0,(S.cant[id]||0)+d), 1); };
  window._ingParcialLimpiar = function(){ if(!S||S.enviando) return; S.cant={}; pintar(); };

  window._ingParcialEnviar = function(){
    if(!S||S.enviando) return;
    var lista=[], det=[];
    S.items.forEach(function(it){ var q=S.cant[it.id]||0; if(q>0){ lista.push({item_id:it.id, cantidad:q}); var pr=prodDe(it.producto_id); det.push('• '+(pr?pr.nombre+datosTxt(pr):it.nombre_proveedor)+' ×'+q); } });
    if(!lista.length){ toast('Marcá lo que llegó','twarn'); return; }
    var t=totales();
    var msg='Van a entrar al stock '+t.u+' unidad'+(t.u===1?'':'es')+' de '+t.n+' producto'+(t.n===1?'':'s')+' del '+S.ped.nro_pedido+':\n\n'+det.slice(0,12).join('\n')+(det.length>12?'\n… y '+(det.length-12)+' más':'')+'\n\nLo demás sigue en viaje.';
    var go=function(){ enviar(lista); };
    if(typeof bellConfirm==='function') bellConfirm(msg, go); else if(confirm(msg)) go();
  };

  function enviar(lista){
    S.enviando=true; pie();
    var b=document.getElementById('ipOk'); if(b) b.textContent='Ingresando…';
    var usr=(typeof curUser!=='undefined'&&curUser)?String(curUser):null;
    var st=S;
    apiPost('rpc/pedido_ingreso_parcial',{p_pedido:st.id, p_items:lista, p_usuario:usr, p_token:st.token}).then(function(res){
      if(!res || typeof res!=='object' || Array.isArray(res) || !res.ok) throw new Error((res&&(res.error||res.message))||'respuesta vacía del servidor');
      try{ _logAct('ingreso_parcial_pedido',{pedido_id:st.id, unidades:res.unidades||0, productos:(res.agregados||[]).length}); }catch(e){}
      resultado(res);
      try{ loadPedidosProveedor(); }catch(e){}
      apiGet('productos','select=*&activo=is.true&order=empresa,nombre&limit=2000').then(function(d){
        if(Array.isArray(d)&&d.length){ prods=d; try{ _mlIndexar(prods); }catch(e){} }
        try{ renderStock(); }catch(e){}
      }).catch(function(){});
    }).catch(function(e){
      if(S!==st) return;
      st.enviando=false;
      var m=String((e&&e.message)||e||'');
      var c=document.getElementById('ipCaja');
      var aviso=document.createElement('div');
      aviso.style.cssText='margin:0 1.2rem .6rem;background:var(--rdim);border:1px solid var(--red);border-radius:10px;padding:.55rem .7rem;font-size:.76rem';
      aviso.innerHTML="<b style='color:var(--red)'>No entró nada.</b> "+E(m)+"<div style='color:var(--tx3);margin-top:.2rem'>Es todo o nada: el pedido quedó como estaba. Si fue la señal, tocá de nuevo (no se ingresa dos veces).</div>";
      var viejo=document.getElementById('ipErr'); if(viejo&&viejo.parentNode) viejo.parentNode.removeChild(viejo);
      aviso.id='ipErr';
      var lst=document.getElementById('ipLista'); if(c&&lst&&lst.nextSibling) c.insertBefore(aviso, lst.nextSibling);
      var b2=document.getElementById('ipOk'); if(b2) b2.textContent='📥 Ingresar al stock';
      pie();
    });
  }

  function resultado(res){
    var c=document.getElementById('ipCaja'); if(!c) return;
    var agr=res.agregados||[];
    var h="<div style='padding:1rem 1.2rem .75rem;border-bottom:1px solid var(--bd)'>"
      +"<div style='font-size:1.02rem;font-weight:800;color:var(--green)'>✅ Ingresó al stock"+(res.repetida?" (ya se había hecho)":"")+"</div>"
      +"<div style='font-size:.78rem;color:var(--tx2);margin-top:.25rem'>"+E(res.nro_pedido)+" · "+agr.length+" producto"+(agr.length===1?'':'s')+" · "+(res.unidades||0)+" unidad"+((res.unidades||0)===1?'':'es')
      +(res.cerrado?" · <b>no quedaba nada en camino: el pedido quedó recibido</b>":" · lo demás sigue en viaje")+"</div></div>"
      +"<div style='padding:.6rem 1.2rem;overflow:auto;font-size:.78rem;line-height:1.5'>";
    agr.forEach(function(a){
      h+="<div style='display:flex;justify-content:space-between;gap:.8rem;padding:.32rem 0;border-bottom:1px dashed var(--bd)'><span>"+E(a.nombre)+datosHTML(prodDe(a.producto_id))
        +(a.quedan>0?" <span style='color:var(--tx3);font-size:.7rem'>· siguen "+E(a.quedan)+" en viaje</span>":"")
        +"</span><span style='white-space:nowrap;color:var(--tx2)'><b style='color:var(--green)'>+"+E(a.cantidad)+"</b> · "+E(a.stock_antes)+" → "+E(a.stock_despues)+"</span></div>";
    });
    h+="</div><div style='padding:.8rem 1.2rem 1rem;border-top:1px solid var(--bd);text-align:right'><button class='btn btn-a' id='ipFin' style='font-weight:700'>Entendido</button></div>";
    c.innerHTML=h;
    var seen={}, aviso=[];
    agr.forEach(function(a){ var pp=prodDe(a.producto_id); if(pp && pp.oculto!==true && pp.activo!==false && !seen[pp.id]){ seen[pp.id]=1; aviso.push({id:pp.id,nombre:pp.nombre,imagen:pp.imagen_url||null}); } });
    var fin=document.getElementById('ipFin');
    if(fin) fin.onclick=function(){ S&&(S.enviando=false); cerrar(); if(aviso.length && typeof _pedStockOfrecerAviso==='function'){ try{ _pedStockOfrecerAviso(aviso); }catch(e){ console.error(e); } } };
  }

  /* ─────────────────────────────────────────────────────────────────────────
     📥 INGRESO PARCIAL GENERAL (2026-12-22, pedido de Ger): todos los pedidos en camino juntos, por PRODUCTO.
     Se pone cuántas llegaron de cada producto y la base las reparte entre sus notas, de la más vieja a la más nueva
     (rpc/pedidos_ingreso_parcial_general, docs/sql/2026-12-22-ingreso-parcial-general.sql). Lo que no llegó sigue en viaje.
     ───────────────────────────────────────────────────────────────────────── */
  var G = null;
  function gCerrar(){ var o=document.getElementById('igOv'); if(o&&o.parentNode) o.parentNode.removeChild(o); G=null; }
  // Lo cargado se guarda en el aparato (borrador): si se cierra o se recarga la página, al abrir de nuevo vuelve.
  var BKEY='belle_ing_general_borrador';
  function bGuardar(){ try{ var c={}; Object.keys(G.cant).forEach(function(k){ if(G.cant[k]>0) c[k]=G.cant[k]; }); if(Object.keys(c).length) localStorage.setItem(BKEY, JSON.stringify({t:Date.now(), c:c})); else localStorage.removeItem(BKEY); }catch(e){} }
  function bLeer(){ try{ var o=JSON.parse(localStorage.getItem(BKEY)||'null'); if(o && o.c && Date.now()-(o.t||0) < 7*864e5) return o.c; }catch(e){} return null; }
  function bBorrar(){ try{ localStorage.removeItem(BKEY); }catch(e){} }
  window._ingGeneralCerrar = function(){
    if(G&&G.enviando) return;
    var t=G?gTot():{u:0};
    if(t.u && !G.hecho){
      var msg='Tenés cargadas '+t.u+' unidad'+(t.u===1?'':'es')+' sin ingresar.\n\nQuedan guardadas: la próxima vez que abras esta ventana vuelven a aparecer. ¿Cerrar?';
      if(typeof bellConfirm==='function'){ bellConfirm(msg, function(){ bGuardar(); gCerrar(); }); return; }
      if(!confirm(msg)) return; bGuardar();
    }
    gCerrar();
  };

  window._ingGeneralAbrir = function(){
    gCerrar();
    G = { prods:[], cant:{}, filtro:'', solo:false, sinProd:0, token:'ig-'+Date.now()+'-'+Math.random().toString(36).slice(2,8), enviando:false };
    var ov=document.createElement('div'); ov.id='igOv';
    ov.style.cssText='position:fixed;inset:0;z-index:99980;background:rgba(5,7,12,.72);display:flex;align-items:center;justify-content:center;padding:.8rem';
    ov.innerHTML="<div id='igCaja' style='background:var(--sur);border:1px solid var(--bd);border-radius:16px;max-width:760px;width:100%;max-height:92vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.55)'>"
      +"<div style='padding:1.4rem;text-align:center;color:var(--tx3)'><div class='spin'></div> Cargando todo lo que está en viaje…</div></div>";
    // 2026-12-22 (Ger): un clic afuera NO cierra esta ventana (se perdía todo lo cargado). Se cierra solo con la × o Cancelar.
    document.body.appendChild(ov);
    var g0=G;
    apiGet('pedidos_proveedor','select=id,nro_pedido,proveedor,created_at&estado=eq.pendiente&order=created_at.asc,id.asc&limit=500').then(function(peds){
      if(!Array.isArray(peds)) throw new Error('No se pudieron leer los pedidos en camino');
      if(!peds.length) return [peds, []];
      return apiGet('pedidos_proveedor_items','select=id,pedido_id,producto_id,nombre_proveedor,cantidad_pedida,estado_item&pedido_id=in.('+peds.map(function(p){return p.id;}).join(',')+')&order=id&limit=5000')
        .then(function(its){ if(!Array.isArray(its)) throw new Error('No se pudieron leer los productos de los pedidos'); return [peds, its]; });
    }).then(function(r){
      if(G!==g0) return;
      var peds=r[0], its=r[1], pedPor={}, orden={};
      peds.forEach(function(p,i){ pedPor[p.id]=p; orden[p.id]=i; });
      var porProd={};
      its.forEach(function(it){
        if(procesado(it) || it.estado_item==='cancelado' || !((it.cantidad_pedida||0)>0)) return;
        if(!it.producto_id){ G.sinProd++; return; }
        var pp=pedPor[it.pedido_id]; if(!pp) return;
        var g=porProd[it.producto_id]||(porProd[it.producto_id]={producto_id:it.producto_id, total:0, notas:{}, prov:{}, nomProv:{}});
        g.total+=it.cantidad_pedida;
        var n=g.notas[pp.id]||(g.notas[pp.id]={nro:pp.nro_pedido, ord:orden[pp.id], q:0});
        n.q+=it.cantidad_pedida;
        if(pp.proveedor) g.prov[pp.proveedor]=1;
        if(it.nombre_proveedor) g.nomProv[it.nombre_proveedor]=1;
      });
      G.prods=Object.keys(porProd).map(function(k){
        var g=porProd[k], pr=prodDe(g.producto_id);
        g.nombre=pr?pr.nombre:('#'+g.producto_id);
        g.notas=Object.keys(g.notas).map(function(x){ return g.notas[x]; }).sort(function(a,b){ return a.ord-b.ord; });
        g.busca=norm(g.nombre+' '+(pr&&pr.empresa||'')+' '+Object.keys(g.nomProv).join(' ')+' '+Object.keys(g.prov).join(' ')+' '+g.notas.map(function(n){return n.nro;}).join(' '));
        return g;
      }).sort(function(a,b){ return a.nombre.localeCompare(b.nombre,'es'); });
      var bor=bLeer(), rec=0;
      if(bor) G.prods.forEach(function(g){ var q=parseInt(bor[g.producto_id],10)||0; if(q>0){ G.cant[g.producto_id]=Math.min(q,g.total); rec++; } });
      G.recuperado=rec;
      gPintar();
    }).catch(function(e){
      var c=document.getElementById('igCaja'); if(!c) return;
      c.innerHTML="<div style='padding:1.2rem'><b style='color:var(--red)'>No se pudo cargar lo que está en viaje.</b><div style='color:var(--tx2);font-size:.8rem;margin-top:.4rem'>"+E((e&&e.message)||e)+"</div>"
        +"<div style='text-align:right;margin-top:1rem'><button class='btn btn-g' onclick='_ingGeneralCerrar()'>Cerrar</button></div></div>";
    });
  };

  // cómo se reparte una cantidad entre las notas (la misma regla que la base: de la más vieja a la más nueva)
  function reparto(g, q){
    var out=[], r=q;
    g.notas.forEach(function(n){ if(r<=0) return; var t=Math.min(r,n.q); r-=t; out.push(t===n.q ? 'completa '+n.nro : t+' de '+n.q+' en '+n.nro); });
    return out.join(' · ');
  }
  function gTot(){ var n=0,u=0; Object.keys(G.cant).forEach(function(k){ var q=G.cant[k]||0; if(q>0){ n++; u+=q; } }); return {n:n,u:u}; }
  function gPie(){
    var t=gTot(), el=document.getElementById('igTot'), b=document.getElementById('igOk');
    if(el) el.innerHTML = t.u ? ("<b style='color:var(--green)'>"+t.u+"</b> unidad"+(t.u===1?'':'es')+" de <b>"+t.n+"</b> producto"+(t.n===1?'':'s')) : "<span style='color:var(--tx3)'>Marcá lo que llegó</span>";
    if(b){ b.disabled=!t.u || G.enviando; b.style.opacity=b.disabled?'.5':'1'; }
    var so=document.getElementById('igSolo'); if(so) so.textContent=G.solo?'Ver todos':'Ver solo lo marcado'+(t.n?' ('+t.n+')':'');
  }
  function gFila(g){
    var q=G.cant[g.producto_id]||0, id=g.producto_id;
    var chips=g.notas.map(function(n){ return "<span style='display:inline-block;font-size:.64rem;padding:.05rem .4rem;border:1px solid var(--bd);border-radius:999px;color:var(--tx2);margin:.12rem .2rem 0 0;white-space:nowrap'>"+E(n.nro)+" <b>×"+n.q+"</b></span>"; }).join('');
    return "<div class='igRow' data-id='"+id+"' style='display:flex;align-items:center;gap:.6rem;padding:.55rem 0;border-bottom:1px dashed var(--bd)'>"
      +"<div style='flex:1;min-width:0'><div style='font-size:.82rem;font-weight:700;"+(q?'color:var(--green)':'')+"'>"+E(g.nombre)+datosHTML(prodDe(g.producto_id))+" <span style='font-weight:600;color:var(--tx3);font-size:.7rem'>· en viaje "+g.total+"</span></div>"
      +"<div>"+chips+"</div>"
      +"<div id='igRep"+id+"' style='font-size:.66rem;color:var(--green);margin-top:.15rem'>"+(q?'→ '+E(reparto(g,q)):'')+"</div></div>"
      +"<div style='display:flex;align-items:center;gap:.25rem;flex-shrink:0'>"
      +"<button class='btn btn-g' style='padding:.25rem .55rem;font-size:.9rem' onclick='_ingGeneralMas("+id+",-1)'>−</button>"
      +"<input inputmode='numeric' value='"+(q||'')+"' placeholder='0' onfocus='this.select()' oninput='_ingGeneralSet("+id+",this.value)' id='igQ"+id+"' style='width:3.1rem;text-align:center;padding:.35rem .2rem;border-radius:8px;border:1px solid "+(q?'var(--green)':'var(--bd)')+";background:var(--sur2);color:var(--tx);font-weight:700'>"
      +"<button class='btn btn-g' style='padding:.25rem .55rem;font-size:.9rem' onclick='_ingGeneralMas("+id+",1)'>+</button>"
      +"<button class='btn btn-g' style='padding:.25rem .5rem;font-size:.66rem' onclick='_ingGeneralSet("+id+","+g.total+",1)'>Todo</button>"
      +"</div></div>";
  }
  function gPintar(){
    var c=document.getElementById('igCaja'); if(!c||!G) return;
    var nNotas={}; G.prods.forEach(function(g){ g.notas.forEach(function(n){ nNotas[n.nro]=1; }); });
    var h="<div style='padding:1rem 1.2rem .75rem;border-bottom:1px solid var(--bd)'>"
      +"<div style='display:flex;align-items:center;gap:.6rem'><div style='font-size:1.02rem;font-weight:800'>📥 Ingreso parcial · todos los pedidos en camino</div>"
      +"<button onclick='_ingGeneralCerrar()' style='margin-left:auto;background:none;border:0;color:var(--tx3);font-size:1.3rem;cursor:pointer;line-height:1'>×</button></div>"
      +"<div style='font-size:.76rem;color:var(--tx2);margin-top:.35rem;line-height:1.45'>"+G.prods.length+" producto"+(G.prods.length===1?"":"s")+" en viaje en "+Object.keys(nNotas).length+" nota"+(Object.keys(nNotas).length===1?"":"s")+". Poné cuántos <b>llegaron</b> de cada uno: se reparten solos entre sus notas, <b>de la más vieja a la más nueva</b>. Lo que no llegó <b>sigue en viaje</b> (no va a Reclamos).</div>"
      +(G.recuperado?"<div style='margin-top:.45rem;font-size:.74rem;background:rgba(80,200,120,.1);border:1px solid var(--green);color:var(--green);border-radius:8px;padding:.35rem .55rem'>Recuperé lo que habías cargado antes ("+G.recuperado+" producto"+(G.recuperado===1?"":"s")+"). Revisalo y tocá Ingresar, o \"Poner todo en 0\".</div>":"")
      +"<div style='display:flex;gap:.4rem;margin-top:.6rem;flex-wrap:wrap'><input id='igBus' placeholder='🔍 Buscar perfume, marca, proveedor o nota…' value='"+E(G.filtro)+"' style='flex:1;min-width:12rem;padding:.5rem .65rem;border-radius:9px;border:1px solid var(--bd);background:var(--sur2);color:var(--tx)'>"
      +"<button class='btn btn-g' id='igSolo' style='font-size:.7rem;white-space:nowrap' onclick='_ingGeneralSolo()'></button>"
      +"<button class='btn btn-g' style='font-size:.7rem;white-space:nowrap' onclick='_ingGeneralLimpiar()'>Poner todo en 0</button></div></div>";
    h+="<div id='igLista' style='padding:.3rem 1.2rem;overflow:auto;flex:1'>";
    if(!G.prods.length) h+="<div style='padding:1rem 0;color:var(--tx3);font-size:.82rem'>No hay productos en viaje con producto del catálogo asignado.</div>";
    G.prods.forEach(function(g){ h+=gFila(g); });
    h+="<div id='igNada' style='display:none;padding:1rem 0;color:var(--tx3);font-size:.8rem'>No hay productos que coincidan.</div>";
    if(G.sinProd) h+="<div style='margin-top:.7rem;font-size:.72rem;color:var(--yel)'>Hay "+G.sinProd+" renglón(es) en viaje sin producto del catálogo: no aparecen acá. Machealos desde su pedido (🔗 Machear) para poder ingresarlos.</div>";
    h+="</div><div style='padding:.75rem 1.2rem .95rem;border-top:1px solid var(--bd);display:flex;align-items:center;gap:.6rem;flex-wrap:wrap'>"
      +"<div id='igTot' style='font-size:.8rem;flex:1;min-width:10rem'></div>"
      +"<button class='btn btn-g' onclick='_ingGeneralCerrar()'>Cancelar</button>"
      +"<button class='btn btn-a' id='igOk' onclick='_ingGeneralEnviar()' style='font-weight:700;background:var(--green);color:#000'>📥 Ingresar al stock</button></div>";
    c.innerHTML=h;
    var bus=document.getElementById('igBus');
    if(bus){ bus.oninput=function(){ G.filtro=bus.value; gFiltrar(); }; try{ bus.focus(); }catch(e){} }
    gFiltrar(); gPie();
  }
  function gFiltrar(){
    var f=norm(G.filtro).trim().split(/\s+/).filter(Boolean), vis=0, por={};
    G.prods.forEach(function(g){ por[g.producto_id]=g; });
    document.querySelectorAll('#igLista .igRow').forEach(function(r){
      var g=por[r.getAttribute('data-id')]; if(!g) return;
      var ok=f.every(function(w){ return g.busca.indexOf(w)>=0; }) && (!G.solo || (G.cant[g.producto_id]||0)>0);
      r.style.display=ok?'':'none'; if(ok) vis++;
    });
    var nd=document.getElementById('igNada'); if(nd) nd.style.display=(vis||!G.prods.length)?'none':'';
  }
  function gProd(id){ return G.prods.find(function(g){ return g.producto_id===id; }); }
  window._ingGeneralSet = function(id, v, repintar){
    if(!G||G.enviando) return;
    var g=gProd(id); if(!g) return;
    var q=parseInt(String(v).replace(/\D/g,''),10)||0;
    if(q>g.total){ q=g.total; toast('Hay '+g.total+' en viaje de ese producto','twarn'); repintar=1; }
    G.cant[id]=q;
    var inp=document.getElementById('igQ'+id);
    if(inp){ if(repintar) inp.value=q||''; inp.style.borderColor=q?'var(--green)':'var(--bd)'; }
    var rp=document.getElementById('igRep'+id); if(rp) rp.textContent=q?'→ '+reparto(g,q):'';
    bGuardar(); gPie();
  };
  window._ingGeneralMas = function(id, d){ if(!G) return; window._ingGeneralSet(id, Math.max(0,(G.cant[id]||0)+d), 1); };
  window._ingGeneralLimpiar = function(){ if(!G||G.enviando) return; G.cant={}; G.solo=false; G.recuperado=0; bBorrar(); gPintar(); };
  window._ingGeneralSolo = function(){ if(!G) return; G.solo=!G.solo; gFiltrar(); gPie(); };

  window._ingGeneralEnviar = function(){
    if(!G||G.enviando) return;
    var lista=[], det=[];
    G.prods.forEach(function(g){ var q=G.cant[g.producto_id]||0; if(q>0){ lista.push({producto_id:g.producto_id, cantidad:q}); det.push('• '+g.nombre+datosTxt(prodDe(g.producto_id))+' ×'+q); } });
    if(!lista.length){ toast('Marcá lo que llegó','twarn'); return; }
    var t=gTot();
    var msg='Van a entrar al stock '+t.u+' unidad'+(t.u===1?'':'es')+' de '+t.n+' producto'+(t.n===1?'':'s')+':\n\n'+det.slice(0,14).join('\n')+(det.length>14?'\n… y '+(det.length-14)+' más':'')+'\n\nSe reparten entre las notas de la más vieja a la más nueva. Lo demás sigue en viaje.';
    var go=function(){ gEnviar(lista); };
    if(typeof bellConfirm==='function') bellConfirm(msg, go); else if(confirm(msg)) go();
  };
  function gEnviar(lista){
    G.enviando=true; gPie();
    var b=document.getElementById('igOk'); if(b) b.textContent='Ingresando…';
    var usr=(typeof curUser!=='undefined'&&curUser)?String(curUser):null, st=G;
    apiPost('rpc/pedidos_ingreso_parcial_general',{p_productos:lista, p_usuario:usr, p_token:st.token}).then(function(res){
      if(!res || typeof res!=='object' || Array.isArray(res) || !res.ok) throw new Error((res&&(res.error||res.message))||'respuesta vacía del servidor');
      bBorrar(); st.hecho=true;
      try{ _logAct('ingreso_parcial_general',{unidades:res.unidades||0, productos:(res.productos||[]).length}); }catch(e){}
      gResultado(res);
      try{ loadPedidosProveedor(); }catch(e){}
      apiGet('productos','select=*&activo=is.true&order=empresa,nombre&limit=2000').then(function(d){
        if(Array.isArray(d)&&d.length){ prods=d; try{ _mlIndexar(prods); }catch(e){} }
        try{ renderStock(); }catch(e){}
      }).catch(function(){});
    }).catch(function(e){
      if(G!==st) return;
      st.enviando=false;
      var m=String((e&&e.message)||e||''), c=document.getElementById('igCaja');
      var viejo=document.getElementById('igErr'); if(viejo&&viejo.parentNode) viejo.parentNode.removeChild(viejo);
      var aviso=document.createElement('div'); aviso.id='igErr';
      aviso.style.cssText='margin:0 1.2rem .6rem;background:var(--rdim);border:1px solid var(--red);border-radius:10px;padding:.55rem .7rem;font-size:.76rem';
      aviso.innerHTML="<b style='color:var(--red)'>No entró nada.</b> "+E(m)+"<div style='color:var(--tx3);margin-top:.2rem'>Es todo o nada: quedó todo como estaba. Si fue la señal, tocá de nuevo (no se ingresa dos veces).</div>";
      var lst=document.getElementById('igLista'); if(c&&lst&&lst.nextSibling) c.insertBefore(aviso, lst.nextSibling);
      var b2=document.getElementById('igOk'); if(b2) b2.textContent='📥 Ingresar al stock';
      gPie();
    });
  }
  function gResultado(res){
    var c=document.getElementById('igCaja'); if(!c) return;
    var ps=res.productos||[], aviso=[], seen={};
    if(res.repetida){
      (res.pedidos||[]).forEach(function(r){ (r.agregados||[]).forEach(function(a){ var k=a.producto_id; if(!seen[k]){ seen[k]={producto_id:k,nombre:a.nombre,cantidad:0,reparto:[]}; ps.push(seen[k]); } seen[k].cantidad+=a.cantidad; seen[k].reparto.push({nro_pedido:r.nro_pedido,cantidad:a.cantidad}); }); });
      seen={};
    }
    var h="<div style='padding:1rem 1.2rem .75rem;border-bottom:1px solid var(--bd)'>"
      +"<div style='font-size:1.02rem;font-weight:800;color:var(--green)'>✅ Ingresó al stock"+(res.repetida?" (ya se había hecho)":"")+"</div>"
      +"<div style='font-size:.78rem;color:var(--tx2);margin-top:.25rem'>"+ps.length+" producto"+(ps.length===1?'':'s')+(res.unidades!=null?" · "+res.unidades+" unidad"+(res.unidades===1?'':'es'):"")+" · lo demás sigue en viaje"
      +((res.cerrados||[]).length?" · <b>quedaron recibidos (no les quedaba nada en camino): "+E(res.cerrados.join(', '))+"</b>":"")+"</div></div>"
      +"<div style='padding:.6rem 1.2rem;overflow:auto;font-size:.78rem;line-height:1.5'>";
    ps.forEach(function(a){
      h+="<div style='padding:.38rem 0;border-bottom:1px dashed var(--bd)'><div style='display:flex;justify-content:space-between;gap:.8rem'><span><b>"+E(a.nombre)+"</b>"+datosHTML(prodDe(a.producto_id))
        +(a.quedan>0?" <span style='color:var(--tx3);font-size:.7rem'>· siguen "+E(a.quedan)+" en viaje</span>":"")
        +"</span><span style='white-space:nowrap;color:var(--tx2)'><b style='color:var(--green)'>+"+E(a.cantidad)+"</b>"+(a.stock_antes!=null?" · "+E(a.stock_antes)+" → "+E(a.stock_despues):"")+"</span></div>"
        +"<div style='font-size:.68rem;color:var(--tx3)'>"+(function(){ var m={}, o=[]; (a.reparto||[]).forEach(function(r){ if(!(r.nro_pedido in m)){ m[r.nro_pedido]=0; o.push(r.nro_pedido); } m[r.nro_pedido]+=(+r.cantidad||0); }); return o.map(function(n){ return E(n)+' ×'+m[n]; }).join(' · '); })()+"</div></div>";
      var pp=prodDe(a.producto_id); if(pp && pp.oculto!==true && pp.activo!==false && !seen[pp.id]){ seen[pp.id]=1; aviso.push({id:pp.id,nombre:pp.nombre,imagen:pp.imagen_url||null}); }
    });
    h+="</div><div style='padding:.8rem 1.2rem 1rem;border-top:1px solid var(--bd);text-align:right'><button class='btn btn-a' id='igFin' style='font-weight:700'>Entendido</button></div>";
    c.innerHTML=h;
    var fin=document.getElementById('igFin');
    if(fin) fin.onclick=function(){ G&&(G.enviando=false); gCerrar(); if(aviso.length && typeof _pedStockOfrecerAviso==='function'){ try{ _pedStockOfrecerAviso(aviso); }catch(e){ console.error(e); } } };
  }
})();
