/* ═══════════════════════════════════════════════════════════════════════════════════════════════════
   PUNTAJE DE CLIENTES (1 a 5) + INCOBRABLES · panel admin (2026-12-12, pedido de Ger)
   Archivo aparte a propósito. La base hace todo (docs/sql/2026-12-12-incobrables-y-scoring.sql):
     · clientes_score  → puntaje de cada cliente (solo lo ve el equipo), se recalcula solo todos los días
     · incobrables     → lista de pedidos que no se pudieron cobrar
     · pedido_incobrable(lote, motivo, bloquear) · cliente_incobrable(cliente, sí/no, motivo)
   Acá: la pastilla del puntaje (_scoreChip), su explicación (_scoreVer), pasar un pedido a incobrable
   (_incobrablePedido) y la lista (_incobrablesVer). Si la base todavía no tiene las tablas, no se muestra nada.
   ═══════════════════════════════════════════════════════════════════════════════════════════════════ */
(function(){
  var COL={1:'#1f9d6b',2:'#3b8fd1',3:'#c99a14',4:'#e0722c',5:'#d43c3c'};
  var NIV=[[1,'Excelente','Paga al día, 3 compras o más y está entre los que más compran.'],
           [2,'Bueno','Paga al día.'],
           [3,'Regular','Nuevo sin historial, se atrasó unos días, suele pagar tarde o cancela mucho.'],
           [4,'Moroso','Debe plata con más de 30 días de atraso.'],
           [5,'Incobrable','No pagó y no se le pudo cobrar. Cuenta suspendida: no entra ni se le vende.']];
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function plata(n){ try{ return fmt(n); }catch(e){ return '$'+Math.round(n||0).toLocaleString('es-AR'); } }
  function fecha(d){ try{ return new Date(d).toLocaleDateString('es-AR'); }catch(e){ return ''; } }
  function arr(v){ try{ if(typeof v==='string') v=JSON.parse(v); if(typeof v==='string') v=JSON.parse(v); }catch(e){ v=[]; } return Array.isArray(v)?v:[]; }
  function cerrar(id){ var m=document.getElementById(id); if(m) m.remove(); }
  function modal(id, ancho, html){
    cerrar(id);
    var mo=document.createElement('div'); mo.id=id;
    mo.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.64);display:flex;align-items:center;justify-content:center;padding:1rem';
    mo.onclick=function(e){ if(e.target===mo) mo.remove(); };
    mo.innerHTML="<div style='background:var(--sur);border:1px solid var(--bd);border-radius:14px;max-width:"+ancho+"px;width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden'>"+html+"</div>";
    document.body.appendChild(mo);
    return mo;
  }
  function cab(titulo, id){
    return "<div style='padding:.9rem 1.1rem;border-bottom:1px solid var(--bd);display:flex;justify-content:space-between;align-items:center;gap:.6rem'>"+
      "<div style='font-size:1rem;font-weight:800'>"+titulo+"</div>"+
      "<button class='btn btn-g' onclick=\"var m=document.getElementById('"+id+"');if(m)m.remove()\" style='font-size:1rem;padding:.15rem .6rem'>&times;</button></div>";
  }

  // ── puntajes ────────────────────────────────────────────────────────────────────────────────────
  window._cliScore=null; var _t=0, _p=null;
  window._scoreCargar=function(fuerza){
    if(_p && !fuerza && Date.now()-_t<120000) return _p;
    _t=Date.now();
    _p=apiGetAll('clientes_score','select=cliente_id,score,etiqueta,detalle,incobrable,incobrable_motivo,incobrable_at,updated_at&order=cliente_id').then(function(r){
      var m={}; (Array.isArray(r)?r:[]).forEach(function(x){ m[x.cliente_id]=x; });
      window._cliScore=m; return m;
    }).catch(function(){ window._cliScore=window._cliScore||{}; return window._cliScore; });
    return _p;
  };
  window._scoreDe=function(cid){ return (window._cliScore && cid!=null) ? (window._cliScore[cid]||null) : null; };
  // pastilla: corto=true → solo el número
  window._scoreChip=function(cid, corto){
    var s=_scoreDe(cid); if(!s) return '';
    var c=COL[s.score]||'#888', mot=(s.detalle&&s.detalle.motivo)||'';
    return "<span class='sc-chip' onclick='event.stopPropagation();_scoreVer("+parseInt(cid,10)+")' title='Puntaje "+s.score+" de 5 · "+esc(s.etiqueta)+(mot?' — '+esc(mot):'')+"' "+
      "style='cursor:pointer;display:inline-flex;align-items:center;gap:.28rem;background:"+c+"22;color:"+c+";border:1px solid "+c+"77;border-radius:999px;padding:.04rem .45rem .04rem .1rem;font-size:.62rem;font-weight:700;white-space:nowrap;line-height:1.55;vertical-align:middle'>"+
      "<b style='display:inline-flex;align-items:center;justify-content:center;width:1.25em;height:1.25em;border-radius:50%;background:"+c+";color:#fff;font-size:.95em;font-weight:800'>"+s.score+"</b>"+(corto?'':esc(s.etiqueta))+"</span>";
  };
  window._scoreVer=function(cid){
    _scoreCargar().then(function(){
      var s=_scoreDe(cid), d=(s&&s.detalle)||{}, c=s?(COL[s.score]||'#888'):'#888';
      var h=cab('Puntaje del cliente #'+cid,'_scoreMo');
      h+="<div style='padding:1rem 1.1rem;overflow-y:auto'>";
      if(!s){ h+="<div style='color:var(--tx3);font-size:.85rem'>Este cliente todavía no tiene puntaje (se calcula solo todos los días a la mañana).</div>"; }
      else{
        h+="<div style='display:flex;align-items:center;gap:.8rem;margin-bottom:.8rem'>"+
           "<div style='width:56px;height:56px;border-radius:50%;background:"+c+";color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.7rem;font-weight:800;flex-shrink:0'>"+s.score+"</div>"+
           "<div><div style='font-size:1.1rem;font-weight:800;color:"+c+"'>"+esc(s.etiqueta)+"</div><div style='font-size:.8rem;color:var(--tx2);margin-top:.1rem'>"+esc(d.motivo||'')+"</div></div></div>";
        if(s.incobrable){
          h+="<div style='background:rgba(212,60,60,.12);border:1px solid rgba(212,60,60,.5);border-radius:9px;padding:.6rem .75rem;font-size:.78rem;line-height:1.5;margin-bottom:.8rem'>🚫 <b>Cuenta suspendida</b>"+(s.incobrable_at?" desde el "+fecha(s.incobrable_at):"")+": no puede iniciar sesión y no se le pueden cargar pedidos."+(s.incobrable_motivo?"<br><span style='color:var(--tx3)'>"+esc(s.incobrable_motivo)+"</span>":"")+"</div>";
        } else {
          var fila=function(k,v){ return "<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.45rem .6rem'><div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.04em'>"+k+"</div><div style='font-size:.9rem;font-weight:700;margin-top:.1rem'>"+v+"</div></div>"; };
          h+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.45rem;margin-bottom:.8rem'>"+
             fila('Compras cobradas', String(d.compras||0))+fila('Compró en 6 meses', plata(d.comprado_180||0))+
             fila('Tarda en pagar', (d.compras?((d.demora_dias||0)+((d.demora_dias==1)?' día':' días')):'—'))+fila('Debe hoy', plata(d.deuda||0))+
             fila('Atraso', (d.atraso_dias>0?(d.atraso_dias+' días'):'al día'))+fila('Pedidos cancelados', String(d.cancelados||0))+"</div>";
        }
      }
      h+="<div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.35rem'>Cómo se lee</div>";
      NIV.forEach(function(n){ h+="<div style='display:flex;gap:.5rem;align-items:flex-start;font-size:.74rem;line-height:1.4;margin-bottom:.25rem'><b style='flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;width:1.4em;height:1.4em;border-radius:50%;background:"+COL[n[0]]+";color:#fff;font-size:.9em'>"+n[0]+"</b><span><b>"+n[1]+":</b> <span style='color:var(--tx2)'>"+n[2]+"</span></span></div>"; });
      h+="<div style='font-size:.68rem;color:var(--tx3);margin-top:.5rem'>El cliente no ve su puntaje. Se recalcula solo todos los días"+(s&&s.updated_at?" (último: "+fecha(s.updated_at)+")":"")+".</div>";
      h+="</div><div style='padding:.8rem 1.1rem;border-top:1px solid var(--bd);display:flex;gap:.5rem;flex-wrap:wrap;justify-content:flex-end'>";
      if(s && s.incobrable) h+="<button class='btn btn-g' onclick='_incobrableCliente("+cid+",false)' style='font-size:.78rem;color:var(--green);border-color:var(--green)'>🔓 Quitar la suspensión</button>";
      else h+="<button class='btn btn-g' onclick='_incobrableCliente("+cid+",true)' style='font-size:.78rem;color:var(--red);border-color:var(--red)'>🚫 Marcar como incobrable</button>";
      h+="<button class='btn btn-g' onclick=\"var m=document.getElementById('_scoreMo');if(m)m.remove()\" style='font-size:.78rem'>Cerrar</button></div>";
      modal('_scoreMo', 520, h);
    });
  };

  function refrescar(){
    return _scoreCargar(true).then(function(){
      try{ if(window._cbz && document.getElementById('cbzBody') && typeof _cbzCargar==='function' && document.getElementById('page-cobranzas') && document.getElementById('page-cobranzas').classList.contains('act')) _cbzCargar(); }catch(e){}
      try{ var pp=document.getElementById('page-pedidos'); if(pp && pp.classList.contains('act') && typeof loadPedidos==='function') loadPedidos(); }catch(e){}
      try{ var pc=document.getElementById('page-clientes'); if(pc && pc.classList.contains('act') && typeof loadClientes==='function') loadClientes(); }catch(e){}
      try{ if(typeof loadProds==='function') loadProds(); }catch(e){}
    });
  }

  // ── marcar / desmarcar a un cliente ─────────────────────────────────────────────────────────────
  window._incobrableCliente=function(cid, valor){
    var h=cab(valor?'🚫 Marcar cliente como incobrable':'🔓 Quitar la suspensión','_incCliMo');
    h+="<div style='padding:1rem 1.1rem;font-size:.82rem;line-height:1.55;color:var(--tx2)'>";
    if(valor){
      h+="El cliente <b>#"+cid+"</b> queda con <b>puntaje 5</b> y la <b>cuenta suspendida</b>:<ul style='margin:.4rem 0 .7rem 1.1rem;padding:0'><li>no puede iniciar sesión en la web</li><li>no se le pueden cargar pedidos (ni él ni un vendedor)</li><li>si se registra de nuevo con el mismo mail o teléfono, queda suspendido también</li></ul>"+
         "<div style='font-size:.7rem;color:var(--tx3);margin-bottom:.25rem'>Motivo (queda guardado)</div><textarea id='_incCliMot' rows='3' style='width:100%;box-sizing:border-box;background:var(--sur2);border:1px solid var(--bd);border-radius:8px;color:var(--tx);padding:.5rem;font:inherit;font-size:.82rem' placeholder='ej: se llevó la mercadería y no pagó, no contesta'></textarea>";
    } else {
      h+="El cliente <b>#"+cid+"</b> vuelve a poder entrar a su cuenta y comprar. Su puntaje se recalcula con su historial.";
    }
    h+="</div><div style='padding:.8rem 1.1rem;border-top:1px solid var(--bd);display:flex;gap:.5rem;justify-content:flex-end'>"+
       "<button class='btn btn-g' onclick=\"var m=document.getElementById('_incCliMo');if(m)m.remove()\" style='font-size:.8rem'>Cancelar</button>"+
       "<button class='btn btn-a' id='_incCliOk' style='font-size:.8rem"+(valor?";background:var(--red);border-color:var(--red);color:#fff":"")+"'>"+(valor?'Marcar como incobrable':'Quitar la suspensión')+"</button></div>";
    modal('_incCliMo', 480, h);
    document.getElementById('_incCliOk').onclick=function(){
      var mot=valor?String((document.getElementById('_incCliMot')||{}).value||'').trim():null;
      if(valor && mot.length<3){ toast('Escribí el motivo','twarn'); return; }
      var b=this; b.disabled=true; b.textContent='Guardando…';
      apiPost('rpc/cliente_incobrable',{p_cliente:cid, p_valor:!!valor, p_motivo:mot}).then(function(res){
        if(!res || res.ok!==true) throw new Error((res&&(res.error||res.message))||'la base no confirmó');
        cerrar('_incCliMo'); cerrar('_scoreMo');
        toast(valor?'Cliente marcado como incobrable: cuenta suspendida':'Listo: el cliente vuelve a poder entrar y comprar','tok',5000);
        return refrescar().then(function(){ if(document.getElementById('_incobMo')) _incobrablesVer(); });
      }).catch(function(e){ b.disabled=false; b.textContent=valor?'Marcar como incobrable':'Quitar la suspensión'; toast('No se pudo guardar: '+((e&&e.message)||e),'terr',7000); });
    };
  };

  // ── pasar un pedido a incobrable ────────────────────────────────────────────────────────────────
  window._incobrablePedido=function(pedidoId){
    apiGet('pedidos_catalogo','select=*&id=eq.'+pedidoId).then(function(d){
      var p=Array.isArray(d)&&d[0];
      if(!p){ toast('No encontré el pedido','terr'); return; }
      if(p.estado==='cancelado'||p.estado==='cobrado'||p.confirmado_cobro){ toast('Este pedido está '+(p.estado||'cobrado')+': no se puede pasar a incobrable','twarn',6000); return; }
      var tot=parseFloat(p.total_con_envio)||parseFloat(p.total)||0, cob=_admCobradoDe(p), falta=Math.max(0,tot-cob);
      var nro=p.nro_orden||('#'+p.id);
      var items=arr(p.items);
      var h=cab('🚫 Pasar a incobrable · '+esc(nro),'_incPedMo');
      h+="<div style='padding:1rem 1.1rem;overflow-y:auto;font-size:.8rem;line-height:1.5'>";
      h+="<div style='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45rem;margin-bottom:.7rem'>"+
         "<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.45rem .6rem'><div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase'>Total del pedido</div><div style='font-weight:800;font-size:.95rem'>"+plata(tot)+"</div></div>"+
         "<div style='background:var(--sur2);border:1px solid var(--bd);border-radius:8px;padding:.45rem .6rem'><div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase'>Ya pagó</div><div style='font-weight:800;font-size:.95rem'>"+plata(cob)+"</div></div>"+
         "<div style='background:rgba(212,60,60,.12);border:1px solid rgba(212,60,60,.5);border-radius:8px;padding:.45rem .6rem'><div style='font-size:.6rem;color:var(--tx3);text-transform:uppercase'>Queda sin cobrar</div><div style='font-weight:800;font-size:.95rem;color:var(--red)'>"+plata(falta)+"</div></div></div>";
      h+="<div style='font-size:.72rem;color:var(--tx3);margin-bottom:.5rem'>Pedido del "+fecha(p.created_at)+" · "+items.length+" producto"+(items.length===1?'':'s')+": "+esc(items.map(function(i){ return ((parseInt(i.qty)||parseInt(i.cantidad)||1)>1?((parseInt(i.qty)||parseInt(i.cantidad))+'× '):'')+String(i.nombre||i.n||'').split('|')[0].trim(); }).join(' · ').slice(0,300))+"</div>";
      h+="<ul style='margin:0 0 .8rem 1.1rem;padding:0;color:var(--tx2)'><li>El pedido <b>sale de Pedidos y de Cobranzas</b> y pasa a la lista de incobrables.</li><li>La mercadería <b>no vuelve al stock</b> (la tiene el cliente): se da de baja de lo apartado.</li>"+(cob>0?"<li>Lo que ya pagó ("+plata(cob)+") queda como está.</li>":"")+"</ul>";
      h+="<div style='font-size:.7rem;color:var(--tx3);margin-bottom:.25rem'>¿Por qué es incobrable? (queda guardado)</div><textarea id='_incPedMot' rows='3' style='width:100%;box-sizing:border-box;background:var(--sur2);border:1px solid var(--bd);border-radius:8px;color:var(--tx);padding:.5rem;font:inherit;font-size:.82rem' placeholder='ej: se llevó la mercadería, nunca pagó y no contesta'></textarea>";
      if(p.cliente_id) h+="<label style='display:flex;gap:.5rem;align-items:flex-start;margin-top:.7rem;cursor:pointer'><input type='checkbox' id='_incPedBloq' checked style='margin-top:.2rem'><span><b>Suspender al cliente</b> (puntaje 5): no puede entrar a su cuenta ni se le pueden cargar pedidos nuevos.</span></label>";
      h+="</div><div style='padding:.8rem 1.1rem;border-top:1px solid var(--bd);display:flex;gap:.5rem;justify-content:flex-end'>"+
         "<button class='btn btn-g' onclick=\"var m=document.getElementById('_incPedMo');if(m)m.remove()\" style='font-size:.8rem'>Cancelar</button>"+
         "<button class='btn btn-a' id='_incPedOk' style='font-size:.8rem;background:var(--red);border-color:var(--red);color:#fff'>Pasar a incobrable</button></div>";
      modal('_incPedMo', 560, h);
      document.getElementById('_incPedOk').onclick=function(){
        var mot=String((document.getElementById('_incPedMot')||{}).value||'').trim();
        if(mot.length<3){ toast('Escribí por qué es incobrable','twarn'); return; }
        var bloq=!!(document.getElementById('_incPedBloq')||{}).checked;
        var b=this; b.disabled=true; b.textContent='Guardando…';
        var tx=_txNuevo(p.id, p.vendedor_id);
        tx.guardas.push({ pedido_id:p.id, cobrado:_admCobradoDe(p), items_cobrados:_pedParseItemsCobrados(p) });
        _devolverStockPlan(tx, p, {prefijo:'Incobrable', perdida:true}).then(function(r){
          tx.deshacer={ tipo:'cancelar', pedido_id:p.id, nro_orden:r.nroOrden, estado:p.estado||'', borrar_cobros:false };
          tx.pedidos.push({ id:p.id, patch:{ estado:'cancelado' } });
          _txLog(tx, p.id, 'cancelado', 'INCOBRABLE: '+mot+' (la mercadería no vuelve al stock)', (typeof curUser!=='undefined'&&curUser)||'admin');
          return apiPost('rpc/pedido_incobrable',{ p_token:_txToken('inc'), p_lote:tx, p_motivo:mot, p_bloquear:bloq });
        }).then(function(res){
          if(!res || res.ok!==true) throw new Error((res&&(res.error||res.message))||'la base no confirmó');
          cerrar('_incPedMo'); cerrar('_cbzModal'); cerrar('_moDetallePed');
          toast('Pedido '+nro+' pasado a incobrable'+(bloq&&p.cliente_id?' · cliente suspendido':''),'tok',6000);
          return refrescar();
        }).catch(function(e){
          b.disabled=false; b.textContent='Pasar a incobrable';
          toast('No se guardó nada: '+String((e&&e.message)||e).replace(/^PEDIDO_CAMBIO:\s*/,''),'terr',8000);
        });
      };
    }).catch(function(e){ toast('No pude leer el pedido: '+((e&&e.message)||e),'terr'); });
  };

  // ── lista de incobrables ────────────────────────────────────────────────────────────────────────
  window._incobrablesVer=function(){
    var h0=cab('🚫 Incobrables','_incobMo')+"<div style='padding:1.5rem;text-align:center;color:var(--tx3)'>Cargando…</div>";
    modal('_incobMo', 900, h0);
    Promise.all([apiGet('incobrables','select=*&order=created_at.desc&limit=500'), _scoreCargar(true)]).then(function(d){
      var L=Array.isArray(d[0])?d[0]:[], sc=window._cliScore||{};
      var tot=0; L.forEach(function(x){ tot+=parseFloat(x.monto)||0; });
      var susp=Object.keys(sc).filter(function(k){ return sc[k].incobrable; });
      var h=cab('🚫 Incobrables','_incobMo');
      h+="<div style='padding:.8rem 1.1rem;background:var(--sur2);display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.6rem'>"+
         "<div><div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase'>Plata que no se cobró</div><div style='font-size:1.2rem;font-weight:800;color:var(--red)'>"+plata(tot)+"</div></div>"+
         "<div><div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase'>Pedidos</div><div style='font-size:1.2rem;font-weight:800'>"+L.length+"</div></div>"+
         "<div><div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase'>Clientes suspendidos</div><div style='font-size:1.2rem;font-weight:800'>"+susp.length+"</div></div></div>";
      h+="<div style='flex:1;overflow-y:auto;padding:.8rem 1.1rem'>";
      if(!L.length) h+="<div style='text-align:center;color:var(--tx3);padding:1.5rem;font-size:.85rem'>No hay pedidos incobrables.<br><span style='font-size:.75rem'>Para pasar uno: Cobranzas → tocá el cliente → <b>🚫 Incobrable</b> en el pedido.</span></div>";
      L.forEach(function(x){
        var its=arr(x.items);
        h+="<div style='border:1px solid var(--bd);border-left:3px solid var(--red);border-radius:9px;padding:.6rem .75rem;margin-bottom:.5rem;background:var(--sur2)'>"+
           "<div style='display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap'>"+
           "<div style='min-width:0'><div style='font-size:.85rem;font-weight:700'>"+esc(x.cliente_nombre||('Cliente #'+(x.cliente_id||'?')))+" "+(x.cliente_id?_scoreChip(x.cliente_id):'')+"</div>"+
           "<div style='font-size:.7rem;color:var(--tx3);margin-top:.1rem'>"+esc(x.nro_orden||('Pedido #'+x.pedido_id))+(x.pedido_fecha?" · pedido del "+fecha(x.pedido_fecha):"")+(x.telefono?" · "+esc(x.telefono):"")+"</div>"+
           "<div style='font-size:.7rem;color:var(--tx2);margin-top:.25rem'>"+esc(its.map(function(i){ return ((parseInt(i.qty)||parseInt(i.cantidad)||1)>1?((parseInt(i.qty)||parseInt(i.cantidad))+'× '):'')+String(i.nombre||i.n||'').split('|')[0].trim(); }).join(' · ').slice(0,260))+"</div>"+
           "<div style='font-size:.7rem;color:var(--tx3);margin-top:.25rem'>“"+esc(x.motivo||'')+"” · marcado el "+fecha(x.created_at)+"</div></div>"+
           "<div style='text-align:right;flex-shrink:0'><div style='font-size:1.05rem;font-weight:800;color:var(--red)'>"+plata(x.monto)+"</div>"+
           ((parseFloat(x.cobrado)||0)>0?"<div style='font-size:.66rem;color:var(--tx3)'>de "+plata(x.total)+" · pagó "+plata(x.cobrado)+"</div>":"")+"</div></div>"+
           "<div style='margin-top:.45rem;display:flex;gap:.35rem;flex-wrap:wrap'>"+
           (typeof _cbzVerPedido==='function'?"<button class='btn btn-g' onclick='_cbzVerPedido("+x.pedido_id+")' style='font-size:.65rem;padding:.22rem .5rem'>Ver el pedido</button>":"")+
           (x.cliente_id?"<button class='btn btn-g' onclick='_scoreVer("+x.cliente_id+")' style='font-size:.65rem;padding:.22rem .5rem'>Ver al cliente</button>":"")+
           "</div></div>";
      });
      h+="</div><div style='padding:.7rem 1.1rem;border-top:1px solid var(--bd);font-size:.7rem;color:var(--tx3);display:flex;justify-content:space-between;gap:.6rem;flex-wrap:wrap;align-items:center'>"+
         "<span>Estos pedidos no cuentan como venta ni como deuda. La mercadería quedó dada de baja del stock.</span>"+
         "<button class='btn btn-g' onclick='_scoreRecalcular(this)' style='font-size:.7rem'>↻ Recalcular puntajes ahora</button></div>";
      var mo=document.getElementById('_incobMo'); if(mo) mo.firstChild.innerHTML=h;
    }).catch(function(e){
      var mo=document.getElementById('_incobMo');
      if(mo) mo.firstChild.innerHTML=cab('🚫 Incobrables','_incobMo')+"<div style='padding:1.5rem;color:var(--tx3);font-size:.85rem'>Todavía no se puede mostrar la lista: falta aplicar el cambio en la base.<br><span style='font-size:.72rem'>"+esc((e&&e.message)||e)+"</span></div>";
    });
  };
  window._scoreRecalcular=function(btn){
    if(btn){ btn.disabled=true; btn.textContent='Recalculando…'; }
    apiPost('rpc/clientes_score_recalcular',{}).then(function(r){
      toast('Puntajes recalculados'+(r&&r.actualizados!=null?' ('+r.actualizados+' clientes)':''),'tok');
      return refrescar();
    }).catch(function(e){ toast('No se pudo recalcular: '+((e&&e.message)||e),'terr'); }).then(function(){ if(btn){ btn.disabled=false; btn.textContent='↻ Recalcular puntajes ahora'; } });
  };

  // los puntajes se piden una vez, apenas hay sesión
  var _n=0, _iv=setInterval(function(){
    _n++;
    var ok=false; try{ ok=!!(typeof curUser!=='undefined' && curUser && typeof apiGetAll==='function'); }catch(e){}
    if(ok){ clearInterval(_iv); setTimeout(function(){ _scoreCargar(); }, 2500); }
    else if(_n>600) clearInterval(_iv);
  }, 1000);
})();


// ══════════════════════════════════════════════════════════════════════════════════════════════════
// 🚫 INCOBRABLES EN REPORTES › RENTABILIDAD (2026-12-12, pedido de Ger: "un renglón en la rentabilidad, a costo, con
// estadísticas"). No cambia la ganancia neta de siempre: va en un renglón aparte, debajo, con su resultado.
// El costo sale de la misma cuenta que usa Reportes (costoUnit de _repCostoFactory). Si el cliente había pagado una
// parte, se pierde solo la parte que no pagó (en proporción).
// ══════════════════════════════════════════════════════════════════════════════════════════════════
function _repIncCostoItems(items, costoUnit){
  var c = 0, arr = items;
  try{ if(typeof arr === 'string') arr = JSON.parse(arr); if(typeof arr === 'string') arr = JSON.parse(arr); }catch(e){ arr = []; }
  if(!Array.isArray(arr)) return 0;
  arr.forEach(function(it){
    if(!it) return;
    var q = (parseInt(it.qty,10) || parseInt(it.cantidad,10) || 1) * (it.isDecan ? 1 : (parseInt(it.cajaCant,10) || 1));
    var esCombo = !!(it.isCombo || it.combo_id || it.comboId);
    var v = { producto_id: it.producto_id, producto_nombre: it.nombre || it.producto_nombre || '',
              segmento: it.isDecan ? 'decan' : (esCombo ? 'combo' : ''), combo_id: it.combo_id || it.comboId || null };
    try{ c += (costoUnit(v) || 0) * q; }catch(e){}
  });
  return c;
}
function _repIncobrables(lista, rango, costoUnit){
  var d = (rango && rango.desde) ? rango.desde.getTime() : -Infinity, hh = (rango && rango.hasta) ? rango.hasta.getTime() : Infinity;
  var o = { n:0, monto:0, costo:0, filas:[], nTot:0, montoTot:0, costoTot:0, clientes:{}, sinCosto:0 };
  (lista || []).forEach(function(x){
    var total = parseFloat(x.total) || 0, monto = parseFloat(x.monto) || 0;
    var cItems = costoUnit ? _repIncCostoItems(x.items, costoUnit) : 0;
    var parte = total > 0 ? Math.min(1, Math.max(0, monto / total)) : 1;
    var costo = cItems * parte;
    if(!(cItems > 0)) o.sinCosto++;
    o.nTot++; o.montoTot += monto; o.costoTot += costo;
    var t = new Date(x.created_at).getTime();
    var enPer = (t >= d && t < hh);
    if(enPer){ o.n++; o.monto += monto; o.costo += costo; }
    var k = x.cliente_id != null ? x.cliente_id : (x.cliente_nombre || '?');
    if(!o.clientes[k]) o.clientes[k] = { nombre: x.cliente_nombre || ('Cliente #' + k), n:0, monto:0 };
    o.clientes[k].n++; o.clientes[k].monto += monto;
    o.filas.push({ nro: x.nro_orden || ('#' + x.pedido_id), cliente: x.cliente_nombre || '—', fecha: x.created_at, monto: monto, costo: costo, motivo: x.motivo || '', enPer: enPer });
  });
  return o;
}
function _repIncobrablesHTML(inc, m){
  if(!inc || !inc.nTot) return '';
  var e = (typeof esc === 'function') ? esc : function(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
  var fact = (m && m.fact) || 0;
  var pct = fact > 0 ? (inc.monto / fact * 100) : 0;
  function caja(tit, val, sub, rojo){
    return "<div style='flex:1;min-width:150px;background:var(--sur2);border:1px solid var(--bd);border-radius:9px;padding:.6rem .75rem'>"+
      "<div style='font-size:.62rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em'>"+tit+"</div>"+
      "<div style='font-size:1.05rem;font-weight:800;color:"+(rojo?"var(--red)":"var(--tx)")+";line-height:1.25'>"+val+"</div>"+
      (sub ? "<div style='font-size:.66rem;color:var(--tx3)'>"+sub+"</div>" : "")+"</div>";
  }
  var h = "<div style='background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:1rem;margin-bottom:1rem'>";
  h += "<div style='font-size:.85rem;font-weight:700;margin-bottom:.2rem'>🚫 Incobrables</div>";
  h += "<div style='font-size:.7rem;color:var(--tx3);margin-bottom:.7rem'>Mercadería que se llevó un cliente y no se pudo cobrar. La pérdida real es el <b>costo</b> de esa mercadería; lo que se dejó de cobrar es el precio al que se había vendido.</div>";
  h += "<div style='display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.8rem'>";
  h += caja("En este período", inc.n ? fmt(inc.costo) : "$0", inc.n ? (inc.n+" pedido"+(inc.n===1?"":"s")+" · a costo") : "ninguno", inc.n > 0);
  h += caja("Dejado de cobrar (período)", fmt(inc.monto), fact > 0 && inc.n ? (pct.toFixed(1).replace('.',',')+" % de lo cobrado") : "", inc.n > 0);
  h += caja("Acumulado histórico", fmt(inc.costoTot), inc.nTot+" pedido"+(inc.nTot===1?"":"s")+" · a costo", true);
  h += caja("Dejado de cobrar (histórico)", fmt(inc.montoTot), Object.keys(inc.clientes).length+" cliente"+(Object.keys(inc.clientes).length===1?"":"s"), true);
  h += "</div>";
  h += "<div style='overflow-x:auto'><table style='width:100%;font-size:.76rem;border-collapse:collapse'>";
  h += "<thead><tr style='border-bottom:1px solid var(--bd);text-align:left;color:var(--tx3);font-size:.66rem;text-transform:uppercase'>";
  h += "<th style='padding:.45rem'>Fecha</th><th>Pedido</th><th>Cliente</th><th style='text-align:right'>No cobrado</th><th style='text-align:right'>Costo perdido</th><th style='padding-left:.7rem'>Motivo</th></tr></thead><tbody>";
  inc.filas.slice(0, 30).forEach(function(f){
    var fe = ''; try{ fe = new Date(f.fecha).toLocaleDateString('es-AR', {day:'2-digit', month:'2-digit', year:'2-digit'}); }catch(_e){}
    h += "<tr style='border-bottom:1px solid var(--bd)"+(f.enPer?"":";opacity:.62")+"'>";
    h += "<td style='padding:.45rem;white-space:nowrap'>"+fe+"</td><td style='white-space:nowrap'>"+e(f.nro)+"</td><td>"+e(f.cliente)+"</td>";
    h += "<td style='text-align:right;font-weight:600'>"+fmt(f.monto)+"</td><td style='text-align:right;font-weight:700;color:var(--red)'>"+(f.costo>0?fmt(f.costo):"—")+"</td>";
    h += "<td style='padding-left:.7rem;color:var(--tx3);max-width:320px'>"+e(f.motivo)+"</td></tr>";
  });
  h += "</tbody></table></div>";
  if(inc.filas.length > 30) h += "<div style='font-size:.68rem;color:var(--tx3);margin-top:.4rem'>Se muestran los últimos 30 de "+inc.filas.length+".</div>";
  if(inc.sinCosto > 0) h += "<div style='font-size:.68rem;color:var(--tx3);margin-top:.4rem'>⚠️ "+inc.sinCosto+" sin costo cargado en alguno de sus productos: la pérdida real es un poco mayor.</div>";
  h += "<div style='font-size:.68rem;color:var(--tx3);margin-top:.5rem'>Los que no son de este período van atenuados. La lista completa está en Cobranzas → 🚫 Incobrables.</div>";
  h += "</div>";
  return h;
}
