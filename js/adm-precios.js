// ═══════════════════════════════════════════════════════════════════════════════════════════════
// 💲 ASISTENTE DE PRECIOS (2026-12-21, pedido de Ger) — Stock y precios → botón 💲 de cada producto
// "Que el sistema recomiende precios de los productos, que indique valores sugeridos: cómo se calcula el precio actual y qué
//  sugiere el sistema para ese producto, sobre costo, rotación, venta, etc."
// No toca nada solo: muestra la cuenta y la sugerencia; "Usar estos valores" cambia las dos ganancias del producto
// (gan_usd_may / gan_usd_med) y la base recalcula x10 / x3 / lista como siempre (_productos_sync_precios).
// La fórmula del precio es la de calcP (belle.html) y la de la base: no hay otra.
// ═══════════════════════════════════════════════════════════════════════════════════════════════
(function(){
  var med=function(a){ a=a.slice().sort(function(x,y){return x-y;}); if(!a.length) return null; var m=Math.floor(a.length/2); return a.length%2?a[m]:(a[m-1]+a[m])/2; };
  var r05=function(x){ return Math.round(x*2)/2; };
  var usd=function(x){ return 'u$d '+(Math.round(x*100)/100).toLocaleString('es-AR'); };
  var esc=function(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var catDe=function(p){ return String(p.cat||'').replace('.0','').trim().toUpperCase()||'-'; };
  var esPerfume=function(p){ var t=p.tipo||'perfume'; return t!=='regaleria' && t!=='cosmetico'; };
  var manual=function(p){ return (!p.costo_ind||p.costo_ind==0)&&(!p.gan_usd_may||p.gan_usd_may==0)&&(p.precio_may_ars||0)>0; };
  var precios=function(p, gm, ge){ var q=Object.assign({},p,{gan_usd_may:gm,gan_usd_med:ge}); return calcP(q); };

  window._precioAsistente=function(id){
    var lista=(typeof prods!=='undefined'&&Array.isArray(prods))?prods:[];
    var p=lista.find(function(x){ return x.id===id; });
    if(!p){ toast('Producto no encontrado','terr'); return; }
    var old=document.getElementById('moPrecioAsist'); if(old) old.remove();
    var mo=document.createElement('div'); mo.className='mo open'; mo.id='moPrecioAsist'; mo.style.zIndex='9999';
    mo.innerHTML="<div class='md' style='max-width:720px;width:96%;max-height:92vh;display:flex;flex-direction:column'><div class='mh'><div class='mtt'>💲 Asistente de precios</div><button class='btn btn-g xb' onclick=\"document.getElementById('moPrecioAsist').remove()\">✕</button></div><div class='mb' id='paBody' style='overflow-y:auto;flex:1'><div class='loading'><div class='spin'></div>Mirando costo, ventas y productos parecidos…</div></div></div>";
    document.body.appendChild(mo);
    mo.addEventListener('click',function(e){ if(e.target===mo) mo.remove(); });
    var desde=new Date(Date.now()-180*86400000).toISOString();
    apiGet('ventas','select=cantidad,total,segmento,combo_id,created_at,estado&producto_id=eq.'+id+'&estado=in.(confirmada,archivada_periodo)&created_at=gte.'+encodeURIComponent(desde)+'&limit=5000').then(function(v){
      if(!Array.isArray(v)){ document.getElementById('paBody').innerHTML="<div class='empty'>No se pudieron leer las ventas (conexión). Probá de nuevo.</div>"; return; }
      _pintar(p, lista, v);
    }).catch(function(e){ var b=document.getElementById('paBody'); if(b) b.innerHTML="<div class='empty'>No se pudo armar: "+esc((e&&e.message)||e)+"</div>"; });
  };

  function _pintar(p, lista, ventas){
    var b=document.getElementById('paBody'); if(!b) return;
    var cz=(typeof cotizActual!=='undefined'&&cotizActual)?cotizActual:0;
    var r=calcP(p), ct=r.ct, gm=p.gan_usd_may||0, ge=p.gan_usd_med||0, cat=catDe(p);
    var H="";
    var card="background:var(--sur2);border:1px solid var(--bd);border-radius:10px;padding:.7rem .85rem;margin-bottom:.6rem";
    var tit=function(t){ return "<div style='font-size:.66rem;color:var(--tx3);text-transform:uppercase;font-weight:700;letter-spacing:.04em;margin-bottom:.4rem'>"+t+"</div>"; };
    H+="<div style='font-size:.68rem;color:var(--tx3)'>"+esc(p.empresa||'')+" · categoría <b>"+cat+"</b> · stock <b>"+(p.stock_actual||0)+"</b></div>";
    H+="<div style='font-size:1rem;font-weight:700;margin-bottom:.6rem'>"+esc(p.nombre)+"</div>";
    if(!esPerfume(p) || manual(p) || !ct){
      H+="<div style='"+card+"'>Este producto "+(!esPerfume(p)?'no es un perfume (packaging / cosmética: su precio se carga por escala)':(manual(p)?'tiene precio manual (sin costo ni ganancias cargados)':'no tiene costo cargado'))+": el asistente necesita el costo en dólares y las ganancias para calcular. Cargalos en la ficha (✏️) y volvé a abrirlo.</div>";
      b.innerHTML=H; return;
    }
    // 1) cómo sale el precio de hoy
    H+="<div style='"+card+"'>"+tit('1 · Cómo sale el precio de hoy');
    H+="<div style='font-size:.76rem;line-height:1.7'>";
    H+="Costo: "+usd(p.costo_ind||0)+" + logística "+usd(p.costo_log||0)+" → redondeado para arriba <b>"+usd(ct)+"</b> × dólar $"+cz.toLocaleString('es-AR')+" = <b>"+fmt(ct*cz)+"</b><br>";
    H+="<b style='color:var(--green)'>x10</b> = (costo "+ct+" + ganancia x10 "+gm+") × $"+cz.toLocaleString('es-AR')+" → <b>"+fmt(r.pm)+"</b> <span style='color:var(--tx3)'>(margen "+(r.rM||0).toFixed(1)+"% · ganás "+fmt(r.pm-ct*cz)+")</span><br>";
    H+="<b style='color:#6dcca0'>x3</b> = (costo "+ct+" + "+gm+" + ganancia x3 "+ge+") × $"+cz.toLocaleString('es-AR')+" → <b>"+fmt(r.pe)+"</b> <span style='color:var(--tx3)'>(margen "+(r.rE||0).toFixed(1)+"% · ganás "+fmt(r.pe-ct*cz)+")</span><br>";
    H+="<b style='color:var(--acc)'>Lista</b> = "+((p.precio_ml||0)>0?("(Mercado Libre "+fmt(p.precio_ml)+" + x3 "+fmt(r.pe)+") ÷ 2 → <b>"+fmt(r.pi)+"</b>"):("sin precio de Mercado Libre: queda en "+fmt(r.pi)+" <span style='color:var(--yel)'>(cargá el de Mercado Libre para que se calcule)</span>"))+"<br>";
    H+="<span style='font-size:.68rem;color:var(--tx3)'>Todos los precios se redondean para arriba a $100.</span>";
    H+="</div></div>";
    // 2) ventas / rotación
    var ahora=Date.now(), u30=0,u90=0,u180=0, ult=null, seg={x10:0,x3:0,lista:0,otro:0};
    ventas.forEach(function(v){ var d=(ahora-new Date(v.created_at).getTime())/86400000, c=parseInt(v.cantidad)||0; u180+=c; if(d<=90)u90+=c; if(d<=30)u30+=c; if(!ult||v.created_at>ult) ult=v.created_at;
      var k=(typeof _segCanon==='function')?_segCanon(v.segmento,v.combo_id):''; if(k==='x10'||k==='x3'||k==='lista') seg[k]+=c; else seg.otro+=c; });
    var ritmo=u90/90, st=p.stock_actual||0, cob=ritmo>0?Math.round(st/ritmo):null;
    var diasUlt=ult?Math.floor((ahora-new Date(ult).getTime())/86400000):null;
    H+="<div style='"+card+"'>"+tit('2 · Cómo se vende');
    H+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:.4rem;font-size:.76rem'>";
    var box=function(l,v,c){ return "<div style='background:var(--sur);border-radius:8px;padding:.4rem .55rem'><div style='font-size:.62rem;color:var(--tx3)'>"+l+"</div><div style='font-weight:800;color:"+(c||'var(--tx)')+"'>"+v+"</div></div>"; };
    H+=box('Últimos 30 días',u30+' u')+box('Últimos 90 días',u90+' u')+box('Últimos 6 meses',u180+' u');
    H+=box('Stock alcanza para',cob==null?(st>0?'sin ventas':'—'):(cob+' días'),cob==null?(st>0?'var(--red)':''):(cob>180?'var(--red)':cob<30?'var(--green)':''));
    H+=box('Última venta',diasUlt==null?'hace más de 6 meses':(diasUlt===0?'hoy':'hace '+diasUlt+' días'));
    H+="</div>";
    var tseg=seg.x10+seg.x3+seg.lista;
    if(tseg) H+="<div style='font-size:.7rem;color:var(--tx3);margin-top:.45rem'>Se vende por tramo (6 meses): x10 "+Math.round(seg.x10/tseg*100)+"% · x3 "+Math.round(seg.x3/tseg*100)+"% · lista "+Math.round(seg.lista/tseg*100)+"%</div>";
    H+="</div>";
    // 3) parecidos: misma categoría y costo parecido
    var par=lista.filter(function(x){ if(x.id===p.id||!esPerfume(x)||manual(x)||x.activo===false) return false; var c=calcP(x).ct; return c>0 && catDe(x)===cat && Math.abs(c-ct)/ct<=0.35 && (x.gan_usd_may||0)>0; });
    var fuente='misma categoría y costo parecido';
    if(par.length<5){ par=lista.filter(function(x){ if(x.id===p.id||!esPerfume(x)||manual(x)||x.activo===false) return false; var c=calcP(x).ct; return c>0 && Math.abs(c-ct)/ct<=0.35 && (x.gan_usd_may||0)>0; }); fuente='costo parecido (de cualquier categoría: hay pocos de la '+cat+')'; }
    var kM=med(par.map(function(x){ return (x.gan_usd_may||0)/calcP(x).ct; })), kE=med(par.map(function(x){ return (x.gan_usd_med||0)/calcP(x).ct; }));
    H+="<div style='"+card+"'>"+tit('3 · Qué ganan los parecidos');
    if(kM==null){ H+="<div style='font-size:.74rem;color:var(--tx3)'>No hay productos parecidos para comparar.</div>"; }
    else{
      H+="<div style='font-size:.76rem;line-height:1.6'>"+par.length+" productos de "+fuente+" (costo entre "+usd(ct*0.65)+" y "+usd(ct*1.35)+"): la mitad gana más y la mitad menos que <b>"+Math.round(kM*100)+"%</b> del costo en el x10 y <b>"+Math.round(kE*100)+"%</b> más en el x3.";
      H+="<br>Este producto gana hoy <b>"+Math.round(gm/ct*100)+"%</b> en el x10 y <b>"+Math.round(ge/ct*100)+"%</b> en el x3.</div>";
    }
    H+="</div>";
    // 4) sugerencia
    var bM=kM!=null?kM*ct:gm, bE=kE!=null?kE*ct:ge, aj=0, por=[];
    if(st<=0){ por.push('Sin stock: no se ajusta por rotación.'); }
    else if(u90===0 && st>=3){ aj=-0.15; por.push('No se vendió en 90 días y hay '+st+' en stock: se sugiere ganar 15% menos para moverlo.'); }
    else if(cob!=null && cob>180){ aj=-0.10; por.push('El stock alcanza para más de 6 meses ('+cob+' días): se sugiere ganar 10% menos.'); }
    else if(cob!=null && cob<30 && u90>=6){ aj=+0.10; por.push('Se vende rápido (el stock alcanza para '+cob+' días): aguanta ganar 10% más.'); }
    else por.push('Se vende a un ritmo normal: se toma lo que ganan los parecidos.');
    if(cat==='S' && aj<=0){ aj=Math.max(aj,0)+0.05; por.push('Categoría S (de los que más salen): +5%.'); }
    if(cat==='N' && aj>0){ por.push('<span style="color:var(--yel)">Ojo: está en categoría N (clavado) pero se está vendiendo: revisá la categoría.</span>'); }
    else if(cat==='N' && aj>-0.10){ aj=-0.10; por.push('Categoría N (clavado): se sugiere ganar 10% menos.'); }
    var sM=Math.max(r05(bM*(1+aj)), r05(ct*0.10)), sE=Math.max(r05(bE*(1+aj)), 0);
    if(sM===r05(ct*0.10) && bM*(1+aj)<ct*0.10) por.push('Se respeta un piso: en el x10 nunca menos del 10% del costo.');
    var rs=precios(p,sM,sE);
    if((p.precio_ml||0)>0 && rs.pe>=p.precio_ml) por.push('<span style="color:var(--yel)">Ojo: el x3 sugerido queda igual o arriba de Mercado Libre.</span>');
    var fila=function(l,a,s,c){ var d=s-a; return "<tr><td style='padding:.3rem .4rem;color:"+c+";font-weight:700'>"+l+"</td><td style='padding:.3rem .4rem;text-align:right'>"+fmt(a)+"</td><td style='padding:.3rem .4rem;text-align:right;font-weight:800'>"+fmt(s)+"</td><td style='padding:.3rem .4rem;text-align:right;color:"+(d>0?'var(--green)':d<0?'var(--red)':'var(--tx3)')+"'>"+(d===0?'=':(d>0?'+':'')+fmt(d))+"</td></tr>"; };
    H+="<div style='"+card+";border-color:var(--acc)'>"+tit('4 · Lo que sugiere el sistema');
    H+="<ul style='margin:0 0 .5rem;padding-left:1.1rem;font-size:.74rem;line-height:1.55'>"+por.map(function(x){ return '<li>'+x+'</li>'; }).join('')+"</ul>";
    H+="<table style='width:100%;border-collapse:collapse;font-size:.78rem'><thead><tr style='color:var(--tx3);font-size:.64rem;text-transform:uppercase'><th style='text-align:left;padding:.2rem .4rem'></th><th style='text-align:right;padding:.2rem .4rem'>Hoy</th><th style='text-align:right;padding:.2rem .4rem'>Sugerido</th><th style='text-align:right;padding:.2rem .4rem'>Diferencia</th></tr></thead><tbody>";
    H+="<tr><td style='padding:.3rem .4rem;color:var(--tx3)'>Ganancia x10</td><td style='padding:.3rem .4rem;text-align:right'>"+usd(gm)+"</td><td style='padding:.3rem .4rem;text-align:right;font-weight:800'>"+usd(sM)+"</td><td></td></tr>";
    H+="<tr><td style='padding:.3rem .4rem;color:var(--tx3)'>Ganancia x3</td><td style='padding:.3rem .4rem;text-align:right'>"+usd(ge)+"</td><td style='padding:.3rem .4rem;text-align:right;font-weight:800'>"+usd(sE)+"</td><td></td></tr>";
    H+=fila('x10',r.pm,rs.pm,'var(--green)')+fila('x3',r.pe,rs.pe,'#6dcca0')+fila('Lista',r.pi,rs.pi,'var(--acc)');
    H+="</tbody></table>";
    H+="<div style='font-size:.68rem;color:var(--tx3);margin-top:.4rem'>Margen sugerido: x10 "+(rs.rM||0).toFixed(1)+"% · x3 "+(rs.rE||0).toFixed(1)+"%. Es una sugerencia: los números de arriba muestran de dónde sale.</div>";
    var igual=(sM===gm && sE===ge);
    H+="<div style='display:flex;gap:.5rem;justify-content:flex-end;margin-top:.6rem;flex-wrap:wrap'>"+
       "<button class='btn btn-g' onclick=\"document.getElementById('moPrecioAsist').remove()\">Cerrar</button>"+
       (igual?"<span style='font-size:.74rem;color:var(--green);align-self:center'>✔ Ya está en lo sugerido</span>":"<button class='btn btn-a' onclick='_precioAsistUsar("+p.id+","+sM+","+sE+",this)'>✅ Usar estos valores</button>")+"</div>";
    H+="</div>";
    b.innerHTML=H;
  }

  window._precioAsistUsar=function(id, gm, ge, btn){
    var p=(prods||[]).find(function(x){ return x.id===id; }); if(!p) return;
    var rs=precios(p,gm,ge);
    bellConfirm("¿Cambiar el precio de "+p.nombre+"?\n\nx10 "+fmt(calcP(p).pm)+" → "+fmt(rs.pm)+"\nx3 "+fmt(calcP(p).pe)+" → "+fmt(rs.pe)+"\nLista "+fmt(calcP(p).pi)+" → "+fmt(rs.pi)+"\n\nSe ve en el catálogo enseguida.", function(){
      if(btn){ btn.disabled=true; btn.textContent='Guardando…'; }
      apiPatch('productos',{gan_usd_may:gm, gan_usd_med:ge},'id=eq.'+id).then(function(){
        p.gan_usd_may=gm; p.gan_usd_med=ge;
        toast('Precio actualizado ✅','tok');
        var m=document.getElementById('moPrecioAsist'); if(m) m.remove();
        try{ renderStockPage(); }catch(_e){}
      }).catch(function(e){ if(btn){ btn.disabled=false; btn.textContent='✅ Usar estos valores'; } toast('No se guardó: '+((e&&e.message)||e),'terr'); });
    });
  };
})();
