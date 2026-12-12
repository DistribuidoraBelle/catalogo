/* ══════════════════════════════════════════════════════════════════════════
   SERVICIOS · "Vendé perfumes con todo resuelto" (2026-12-12, pedido de Ger)
   Página nueva de la pestaña Servicios: 5 pasos, calculadora de ganancia con precios reales,
   beneficios en 6 grupos, herramientas, preguntas frecuentes. Estilos: servicios.css (prefijo sv2-).
   La trae abrirServicios() (js/catalogo-1.js) la primera vez; si este archivo no carga, se usa la
   pantalla anterior (_svRender). Se dibuja de nuevo cada vez que se abre (así toma la sesión y los precios).

   REGLAS: todo lo que dice esta página tiene que ser CIERTO en el sistema. Los datos fijos están en
   PASOS / GRUPOS / PREGUNTAS, acá abajo: si cambia una condición comercial, se cambia ahí.
   La calculadora no inventa precios: usa calcP() del catálogo (los mismos que cobra el carrito) y la
   regla de tramos de getBestSeg (3 o más unidades en total = precio x3; 10 o más = x10; se pueden mezclar perfumes).
   ══════════════════════════════════════════════════════════════════════════ */
(function(){
  var S = { pid:null, n:10 };     // lo elegido en la calculadora (se recuerda entre aperturas)
  var OV = null, IO = null, IO2 = null;

  function esc(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function plata(n){ return '$'+Math.round(n||0).toLocaleString('es-AR'); }
  function logueado(){ try{ return typeof _catCliente!=='undefined' && !!_catCliente; }catch(e){ return false; } }
  function tieneCat(){ try{ return typeof _catCliente!=='undefined' && !!_catCliente && !!_catCliente.puede_crear_catalogos; }catch(e){ return false; } }
  function vip(){ try{ return typeof _esVIPPrecio==='function' && !!_esVIPPrecio(); }catch(e){ return false; } }
  function prods(){ try{ return (typeof allProds!=='undefined' && Array.isArray(allProds)) ? allProds : []; }catch(e){ return []; } }
  function marcaDe(p){ var n=String(p.nombre||''), i=n.indexOf(' - '); return i>0 ? n.slice(0,i).trim() : ''; }
  function nombreDe(p){ var n=String(p.nombre||''), i=n.indexOf(' - '); if(i>0) n=n.slice(i+3); return n.split('|')[0].trim(); }
  function flecha(){ return "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12h14M13 6l6 6-6 6'/></svg>"; }

  // ── dibujos (planos, con contorno de tinta) ──
  var K = "stroke='#2b3350' stroke-width='1.8' stroke-linejoin='round' stroke-linecap='round'";
  var IC = {
    precio:  "<path d='M4 6v10l12 12 10-10L14 6z' fill='#e8b86d' "+K+"/><circle cx='10' cy='12' r='2.4' fill='#fff' "+K+"/>",
    pago:    "<rect x='3' y='8' width='26' height='17' rx='3.5' fill='#8fd0a0' "+K+"/><path d='M3 14h26' "+K+" stroke-width='3'/><path d='M8 20h6' "+K+"/>",
    entrega: "<path d='M2 9h16v13H2z' fill='#7fb6e8' "+K+"/><path d='M18 13h6l5 5v4H18z' fill='#fff' "+K+"/><circle cx='9' cy='23' r='3' fill='#fff' "+K+"/><circle cx='23' cy='23' r='3' fill='#fff' "+K+"/>",
    vender:  "<path d='M4 13l2-7h20l2 7z' fill='#b6a4ee' "+K+"/><path d='M6 13v14h20V13' fill='#fff' "+K+"/><path d='M13 27v-8h6v8' "+K+"/><path d='M4 13c0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0' fill='#b6a4ee' "+K+"/>",
    aprender:"<path d='M2 12l14-6 14 6-14 6z' fill='#f2a0b2' "+K+"/><path d='M8 15v7c4 4 12 4 16 0v-7' fill='#fff' "+K+"/><path d='M30 12v8' "+K+"/>",
    atencion:"<path d='M4 6h24v16H15l-6 6v-6H4z' fill='#f6b77a' "+K+"/><path d='M16 18s-5-3-5-6.5a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1C21 15 16 18 16 18z' fill='#fff' "+K+"/>",
    quiz:    "<circle cx='16' cy='16' r='12' fill='#fbe9c6' "+K+"/><path d='M12 13a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.2-1.5 2.3' "+K+"/><circle cx='16' cy='23' r='1.2' fill='#2b3350'/>",
    comparar:"<rect x='4' y='6' width='10' height='20' rx='3' fill='#d9ecf8' "+K+"/><rect x='18' y='6' width='10' height='20' rx='3' fill='#fbdfe5' "+K+"/><path d='M7 12h4M21 12h4M7 17h4M21 17h4' "+K+"/>",
    parecido:"<circle cx='14' cy='14' r='9' fill='#dff1e2' "+K+"/><path d='M21 21l7 7' "+K+" stroke-width='3'/><path d='M10 14h8M14 10v8' "+K+"/>"
  };
  function ic(k){ return "<svg viewBox='0 0 32 32' fill='none'>"+(IC[k]||'')+"</svg>"; }

  // ── contenido (todo verificado contra el sistema el 2026-12-12) ──
  var PASOS = [
    { c:'#fbe9c6', t:'Creás tu cuenta',   p:'Gratis y en un minuto. Con tu cuenta ves tus precios y hacés pedidos cuando quieras.', s:'1 minuto' },
    { c:'#d9ecf8', t:'Elegís',            p:'Cada perfume muestra su precio por 1, por 3 y por 10. Mientras más llevás, menos pagás.', s:'Precios a la vista' },
    { c:'#dff1e2', t:'Hacés el pedido',   p:'Desde la web o por WhatsApp. Tu mercadería queda apartada a tu nombre.', s:'Queda reservado' },
    { c:'#fbdfe5', t:'Lo recibís',        p:'En Córdoba te lo llevamos en el día o al día siguiente. Al resto del país, envío gratis desde 5 unidades.', s:'Córdoba: en el día' },
    { c:'#e6e0f8', t:'Vendés y repetís',  p:'Con tu catálogo y tus tarjetas con tu marca. Repetís el pedido en un toque.', s:'Tu negocio' }
  ];
  // a: acción al tocar el enlace (función de este archivo)
  var GRUPOS = [
    { k:'precio', c:'#fbe9c6', t:'Precio', s:'Mientras más llevás, más ganás', it:[
      ['Precios por cantidad','Por 1, por 3 y por 10, siempre a la vista. Las unidades se suman aunque sean perfumes distintos.'],
      ['Ofertas y campañas','Ofertas que se renuevan y campañas especiales durante el año.'],
      ['Combos armados','Listos para vender, con mejor precio que por separado.'],
      ['Decants','Probá un perfume por mililitro antes de llevar el frasco.'] ] },
    { k:'pago', c:'#dff1e2', t:'Pago', s:'Cómodo y sin vueltas', it:[
      ['Pagás al recibir','En las entregas en mano: primero ves tu pedido, después pagás. Los envíos por correo se pagan antes de despachar.'],
      ['Efectivo o transferencia','Como te quede mejor.'],
      ['Cuenta corriente','Para clientes habilitados: comprás ahora y pagás después.'],
      ['Cuotas','Planes de pago en cuotas, a coordinar con tu vendedor.'] ] },
    { k:'entrega', c:'#d9ecf8', t:'Entrega', s:'A todo el país', it:[
      ['Envío gratis','A todo el país desde 5 unidades. Córdoba Capital desde 1.'],
      ['En Córdoba, en el día','Te lo llevamos en el día o, a más tardar, al día siguiente. También podés pasar a buscarlo por el local.'],
      ['Al resto del país','Por Andreani. Suele tardar entre 3 y 5 días hábiles según el lugar.'],
      ['Seguí tu pedido','Desde tu cuenta ves en qué está cada pedido.'] ] },
    { k:'vender', c:'#e6e0f8', t:'Para vender', s:'Tus herramientas', it:[
      ['Tu catálogo con tu marca','En PDF, con tus precios, listo para mandar por WhatsApp. Pedile a tu vendedor que te lo habilite.','catalogo','Pedirlo'],
      ['Tarjetas para tus redes','Con tu negocio, tu precio y tu estilo.','tarjeta','Crear una'],
      ['Fichas completas','Notas, familia olfativa y a qué se parece cada perfume.'],
      ['Comparador y buscador','Encontrá el perfume justo para cada cliente.','comparar','Probarlo'],
      ['El catálogo en tu celular','Se instala como una app y lo tenés siempre a mano.'] ] },
    { k:'aprender', c:'#fbdfe5', t:'Para aprender', s:'Vendé sabiendo', it:[
      ['Academia Belle','Una escuela del perfume, gratis para clientes.','academia','Entrar'],
      ['Quiz "encontrá tu perfume"','Unas preguntas y te dice qué perfume recomendar.','quiz','Jugar'],
      ['Notas y familias','Aprendé a describir cada aroma con sus palabras.'] ] },
    { k:'atencion', c:'#fde4cc', t:'Atención', s:'Personas, no robots', it:[
      ['Un vendedor que te conoce','Te asesora y arma el pedido con vos.'],
      ['WhatsApp directo','Consultás y te respondemos.','wa','Escribirnos'],
      ['Repetir pedido','Tu último pedido, de nuevo, en un toque.'],
      ['Te avisamos lo nuevo','Notificación cuando llega mercadería nueva.'],
      ['Avisame cuando vuelva','Si un perfume no está disponible, te avisamos apenas vuelve.'] ] }
  ];
  var PREGUNTAS = [
    ['¿Los perfumes son originales?', 'Sí. Todos los perfumes que vendemos son 100% originales.'],
    ['¿Hay un mínimo de compra?', 'No. Podés pedir desde 1 unidad. Llevando 3 unidades o más pagás el precio por 3, y llevando 10 o más, el precio por 10. Las unidades se suman aunque sean perfumes distintos.'],
    ['¿Cómo y cuándo pago?', 'En las entregas en mano pagás al recibir tu pedido, en efectivo o por transferencia. Los envíos por correo se pagan antes de despachar. Si tenés cuenta corriente habilitada, también podés comprar ahora y pagar después.'],
    ['¿Cuánto tarda en llegar mi pedido?', 'En la ciudad de Córdoba lo entregamos en el día o, a más tardar, al día siguiente; también podés pasar a buscarlo por el local en el día. Los envíos por Andreani dependen del correo: suelen tardar entre 3 y 5 días hábiles según el lugar.'],
    ['¿El envío tiene costo?', 'Es gratis a todo el país llevando 5 unidades o más, y en Córdoba Capital desde 1 unidad. Si llevás de 1 a 4 unidades fuera de Córdoba Capital, pagás solo lo que cobre Andreani según tu zona: tu vendedor te lo confirma antes de despachar.'],
    ['¿Necesito una cuenta para comprar?', 'Para pedir por la web, sí: es gratis y se crea en un minuto. Con tu cuenta además seguís tus pedidos, repetís una compra anterior y te avisamos cuando llega mercadería nueva.'],
    ['¿Cómo accedo a la cuenta corriente y a las cuotas?', 'Se habilitan por cliente. Hablalo con tu vendedor o escribinos por WhatsApp y lo vemos juntos.']
  ];

  // ── acciones ──
  function cerrar(){ try{ if(typeof cerrarServicios==='function') cerrarServicios(); }catch(e){} }
  var ACC = {
    cuenta:   function(){ cerrar(); if(!logueado() && typeof toggleMiCuenta==='function') toggleMiCuenta(); },
    wa:       function(){ if(typeof _svWA==='function') _svWA(); },
    tarjeta:  function(){ cerrar(); if(typeof abrirGenTarjeta==='function') abrirGenTarjeta(); },
    quiz:     function(){ cerrar(); if(typeof abrirQuiz==='function') abrirQuiz(); },
    comparar: function(){ cerrar(); if(typeof abrirComparador==='function') abrirComparador(); },
    parecido: function(){ cerrar(); if(typeof abrirDupeFinder==='function') abrirDupeFinder(); },
    academia: function(){ cerrar(); if(typeof abrirAcademia==='function') abrirAcademia(); },
    // el catálogo con tu marca se habilita por cliente: quien lo tiene va derecho a "Mis catálogos"; el resto lo pide
    catalogo: function(){
      var c=null; try{ c=(typeof _catCliente!=='undefined')?_catCliente:null; }catch(e){}
      if(c && c.puede_crear_catalogos && typeof toggleMiCuenta==='function'){ cerrar(); window._catForzarTab='catalogos'; toggleMiCuenta(); return; }
      window.open('https://wa.me/5493515736780?text='+encodeURIComponent('¡Hola! Quiero que me habiliten el catálogo personalizado con mi marca.'),'_blank');
    },
    verProd:  function(){ var id=S.pid; cerrar(); try{ if(id && typeof _catIrAProducto==='function') _catIrAProducto(id); }catch(e){} }
  };

  // ── calculadora ──
  var META=20000;   // ganancia por unidad (lista − precio por 10) que se busca para el ejemplo que abre
  function candidatos(){
    var pool=[], out=[], marcas={}, lista=prods(), i;
    var peso={S:0,'1':1,'2':2,'3':3,N:4};
    for(i=0;i<lista.length;i++){
      var p=lista[i];
      if(!p || !p.imagen_url || p.activo===false) continue;
      if(p.stock_actual!=null && !(p.stock_actual>0)) continue;
      try{ if(typeof _soloLista==='function' && _soloLista(p)) continue; }catch(e){}
      try{ if(typeof ofertaParaProducto==='function' && ofertaParaProducto(p.id)) continue; }catch(e){}
      if(!marcaDe(p)) continue;
      var r=null; try{ r=calcP(p); }catch(e){ r=null; }
      if(!r || !(r.pm>0) || !(r.pe>r.pm) || !(r.pi>r.pe)) continue;
      var g=r.pi-r.pm, w=peso[p.cat]; w=(w==null?5:w);
      // primero los que dejan cerca de la meta (entre $15.000 y $26.000), después el resto; adentro, los que más se venden
      pool.push({ p:p, g:g, banda:(g>=15000 && g<=26000)?0:1, w:w });
    }
    pool.sort(function(a,b){ return a.banda-b.banda || a.w-b.w || Math.abs(a.g-META)-Math.abs(b.g-META); });
    for(i=0;i<pool.length && out.length<8;i++){
      var m=marcaDe(pool[i].p); if(marcas[m]>=2) continue;
      marcas[m]=(marcas[m]||0)+1; pool[i].p._svG=pool[i].g; out.push(pool[i].p);
    }
    // el que abre: el que más se acerca a la meta
    out.sort(function(a,b){ return Math.abs(a._svG-META)-Math.abs(b._svG-META); });
    return out;
  }
  function tramo(n){ return (vip() || n>=10) ? 'pm' : (n>=3 ? 'pe' : 'pi'); }
  function calc(){
    var caja=document.getElementById('sv2Calc'); if(!caja) return;
    var lista=candidatos();
    if(!lista.length){
      caja.innerHTML="<div class='sv2-vacio'>Estamos cargando los precios del catálogo…</div>";
      if(prods().length===0) setTimeout(function(){ if(document.getElementById('sv2Calc')) calc(); }, 900);
      return;
    }
    var p=lista.filter(function(x){ return x.id===S.pid; })[0] || lista[0]; S.pid=p.id;
    var r=calcP(p), n=S.n, k=tramo(n), unit=r[k], gan=(r.pi-unit), tot=gan*n, pct=((n-1)/19*100).toFixed(1);
    var h="<div class='iz'>"+
      "<div class='sv2-lab'>Elegí un perfume</div>"+
      "<div class='sv2-prods'>"+lista.map(function(x){
        return "<button class='sv2-pp"+(x.id===p.id?' on':'')+"' data-pid='"+x.id+"' title='"+esc(nombreDe(x))+"' aria-label='"+esc(marcaDe(x)+' '+nombreDe(x))+"'><img loading='lazy' src='"+esc(x.imagen_url)+"' alt=''></button>"; }).join('')+"</div>"+
      "<div class='sv2-prod'><div style='min-width:0'><small>"+esc(marcaDe(p))+"</small><b>"+esc(nombreDe(p))+"</b></div><button data-a='verProd'>Ver ficha</button></div>"+
      "<div class='sv2-lab'>¿Cuántas unidades llevás en total?</div>"+
      "<input class='sv2-rango' id='sv2Rango' type='range' min='1' max='20' step='1' value='"+n+"' style='--p:"+pct+"%' aria-label='Cantidad de unidades'>"+
      "<div class='sv2-esc'><span>1</span><span>3</span><span>5</span><span>10</span><span>15</span><span>20</span></div>"+
      "<div class='sv2-tramos'>"+
        "<div class='sv2-tramo"+(k==='pi'?' on':'')+"'><i>Por 1</i><b>"+plata(r.pi)+"</b><em>precio de lista</em></div>"+
        "<div class='sv2-tramo"+(k==='pe'?' on':'')+"'><i>Desde 3</i><b>"+plata(r.pe)+"</b><em>cada una</em></div>"+
        "<div class='sv2-tramo"+(k==='pm'?' on':'')+"'><i>Desde 10</i><b>"+plata(r.pm)+"</b><em>cada una</em></div>"+
      "</div>"+
      "<div class='sv2-mix'>"+(vip() ? "Tu cuenta tiene <b>precio mayorista desde 1 unidad</b>." : "Las unidades se suman aunque sean <b>perfumes distintos</b>: con 3 en total ya pagás menos, y con 10, el mejor precio.")+"</div>"+
    "</div>"+
    "<div class='de'>"+
      "<h3>Llevando "+n+" unidad"+(n===1?'':'es')+"</h3>"+
      "<div class='nota'>"+(gan>0 ? "Si lo vendés al precio de lista, esto es lo que te queda." : "Con 1 o 2 unidades pagás precio de lista. Sumá hasta 3 (pueden ser perfumes distintos) y empezás a ganar.")+"</div>"+
      "<div class='sv2-lin'><span>Pagás por unidad</span><b>"+plata(unit)+"</b></div>"+
      "<div class='sv2-lin'><span>Precio de lista (venta sugerida)</span><b>"+plata(r.pi)+"</b></div>"+
      "<div class='sv2-lin'><span>Ganás por unidad</span><b style='color:#2c6b3a'>"+plata(gan)+"</b></div>"+
      (gan>0
        ? "<div class='sv2-gan'><span>Tu ganancia vendiendo "+(n===1?'la unidad':'las '+n)+"</span><b>"+plata(tot)+"</b></div>"
        : "<div class='sv2-gan cero'><span>Tu ganancia</span><b>Empieza desde 3 unidades</b></div>")+
      "<div style='margin-top:20px'><button class='sv2-btn b2' data-a='cuenta'>"+(logueado()?'Ir al catálogo':'Crear mi cuenta gratis')+" "+flecha()+"</button></div>"+
    "</div>";
    caja.innerHTML=h;
    var rg=document.getElementById('sv2Rango');
    if(rg){ rg.oninput=function(){ S.n=Math.max(1,Math.min(20,parseInt(rg.value,10)||1)); calc(); var r2=document.getElementById('sv2Rango'); if(r2){ try{ r2.focus({preventScroll:true}); }catch(e){} } }; }
  }

  // ── página ──
  function numeros(){
    var l=prods(), m={}, i;
    for(i=0;i<l.length;i++){ var x=marcaDe(l[i]); if(x) m[x.toUpperCase()]=1; }
    var np=Math.floor(l.length/50)*50, nm=Math.floor(Object.keys(m).length/5)*5;
    return { perfumes:(np>=100?np:500), marcas:(nm>=10?nm:50) };
  }
  function render(ov){
    OV=ov||document.getElementById('serviciosOverlay'); if(!OV) return;
    var N=numeros(), lg=logueado(), h='';
    var btnCuenta="<button class='sv2-btn' data-a='cuenta'>"+(lg?'Ir al catálogo':'Crear mi cuenta gratis')+" "+flecha()+"</button>";
    h+="<div class='sv2'>";
    h+="<button class='sv2-back' data-a='cerrar'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='M15 18l-6-6 6-6'/></svg> Volver al catálogo</button>";
    // portada
    h+="<section class='sv2-hero'><div class='sv2-wrap'>"+
      "<img class='sv2-fr iz' src='fotos/recortes/frasco/2008.webp' alt='' onerror='this.remove()'>"+
      "<img class='sv2-fr de' src='fotos/recortes/frasco/2024.webp' alt='' onerror='this.remove()'>"+
      "<div class='sv2-kick'>Distribuidora Belle · Para revendedores y negocios</div>"+
      "<h1>Vendé perfumes<br><b>con todo resuelto</b></h1>"+
      "<p class='sub'>Vos ponés las ganas. Nosotros el stock, los precios por cantidad, el envío y las herramientas para que vendas desde el primer día.</p>"+
      "<div class='sv2-cta'>"+btnCuenta+"<button class='sv2-btn wa' data-a='wa'>Hablar por WhatsApp</button></div>"+
      "<div class='sv2-chips'>"+
        "<span class='sv2-chip'><i style='background:#5aa868'></i>100% originales</span>"+
        "<span class='sv2-chip'><i style='background:#4aa3d8'></i>Envío gratis a todo el país desde 5 unidades</span>"+
        "<span class='sv2-chip'><i style='background:#e8b86d'></i>En mano, pagás al recibir</span>"+
        "<span class='sv2-chip'><i style='background:#e0788f'></i>+"+N.perfumes+" perfumes · +"+N.marcas+" marcas</span>"+
      "</div></div></section>";
    // índice
    h+="<nav class='sv2-ind' id='sv2Ind'><button data-ir='sv2-como' class='on'>Cómo funciona</button><button data-ir='sv2-gana'>Cuánto ganás</button><button data-ir='sv2-ben'>Todos los beneficios</button><button data-ir='sv2-herr'>Herramientas</button><button data-ir='sv2-preg'>Preguntas</button></nav>";
    // pasos
    h+="<section class='sv2-sec' id='sv2-como'><div class='sv2-wrap'>"+
      "<div class='sv2-head'><div class='sv2-kick'>Cómo funciona</div><h2>De cero a tu primera venta<br>en 5 pasos</h2><p>Sin local y sin una inversión grande. Te acompañamos en cada paso.</p></div>"+
      "<div class='sv2-pasos'>"+PASOS.map(function(p,i){
        return "<div class='sv2-paso' data-ap><div class='sv2-num' style='background:"+p.c+"'>"+(i+1)+"</div><div><h3>"+p.t+"</h3><p>"+p.p+"</p><small>"+p.s+"</small></div></div>"; }).join('')+
      "</div></div></section>";
    // calculadora
    h+="<section class='sv2-sec' id='sv2-gana'><div class='sv2-wrap'>"+
      "<div class='sv2-head'><div class='sv2-kick'>Cuánto ganás</div><h2>Hacé la cuenta con un perfume real</h2><p>Con los precios de hoy. Movés la cantidad y ves cuánto pagás cada unidad y cuánto te queda.</p></div>"+
      "<div class='sv2-card sv2-calc' id='sv2Calc' data-ap></div></div></section>";
    // beneficios
    h+="<section class='sv2-sec' id='sv2-ben'><div class='sv2-wrap'>"+
      "<div class='sv2-head'><div class='sv2-kick'>Todos los beneficios</div><h2>Todo lo que tenés por ser cliente</h2><p>Ordenado por lo que te importa: precio, pago, entrega, herramientas, aprendizaje y atención.</p></div>"+
      "<div class='sv2-grid'>"+GRUPOS.map(function(g){
        return "<div class='sv2-card sv2-gr' style='--c:"+g.c+"' data-ap><div class='cab'><div class='ic'>"+ic(g.k)+"</div><div><h3>"+g.t+"</h3><small>"+g.s+"</small></div></div><ul>"+
          g.it.map(function(it){ return "<li><div><b>"+it[0]+"</b>"+it[1]+(it[2]?"<br><a data-a='"+it[2]+"'>"+it[3]+" →</a>":"")+"</div></li>"; }).join('')+"</ul></div>"; }).join('')+
      "</div></div></section>";
    // herramientas
    h+="<section class='sv2-sec' id='sv2-herr'><div class='sv2-wrap'>"+
      "<div class='sv2-head'><div class='sv2-kick'>Herramientas</div><h2>Probalas ahora, vienen incluidas</h2><p>Hechas para que le muestres los perfumes a tus clientes con tu propia marca.</p></div>"+
      "<div class='sv2-herr'>"+
        "<div class='sv2-card sv2-he' data-ap><div class='sv2-mini'><div class='tu'>TU MARCA</div><img loading='lazy' src='fotos/recortes/frasco/2017.webp' alt='' onerror='this.remove()'><b>Tu catálogo</b><i>con tus precios</i></div><div><h3>Catálogo con tu marca</h3><p>Elegís los perfumes, ponés tu marca y tu ganancia. Sale un PDF listo para mandar por WhatsApp. "+(tieneCat()?"Ya lo tenés habilitado.":"<b>Pedile a tu vendedor que te lo habilite.</b>")+"</p><button class='ir' data-a='catalogo'>"+(tieneCat()?"Ir a mis catálogos":"Pedir que me lo habiliten")+" →</button></div></div>"+
        "<div class='sv2-card sv2-he' data-ap><div class='sv2-mini' style='background:#fbe9c6'><div class='tu'>TU NEGOCIO</div><img loading='lazy' src='fotos/recortes/frasco/2025.webp' alt='' onerror='this.remove()'><b>Tu precio</b><i>tu teléfono</i></div><div><h3>Tarjetas para tus redes</h3><p>Varios estilos, para historia o para el muro. Nadie sabe que salen de acá: son tuyas.</p><button class='ir' data-a='tarjeta'>Crear mi tarjeta →</button></div></div>"+
      "</div>"+
      "<div class='sv2-rap'>"+
        "<button class='sv2-card' data-a='quiz' data-ap><span class='ic' style='background:#fbe9c6'>"+ic('quiz')+"</span><span><b>Quiz de perfumes</b><span>Unas preguntas y sabés qué recomendar.</span></span></button>"+
        "<button class='sv2-card' data-a='comparar' data-ap><span class='ic' style='background:#d9ecf8'>"+ic('comparar')+"</span><span><b>Comparador</b><span>Dos perfumes lado a lado.</span></span></button>"+
        "<button class='sv2-card' data-a='parecido' data-ap><span class='ic' style='background:#dff1e2'>"+ic('parecido')+"</span><span><b>Buscador de parecidos</b><span>Decís un perfume y te muestra a cuáles se parece.</span></span></button>"+
      "</div></div></section>";
    // preguntas
    h+="<section class='sv2-sec' id='sv2-preg'><div class='sv2-wrap'>"+
      "<div class='sv2-head'><div class='sv2-kick'>Preguntas frecuentes</div><h2>Lo que todos preguntan antes de empezar</h2></div>"+
      "<div class='sv2-faq'>"+PREGUNTAS.map(function(q,i){
        return "<div class='sv2-card sv2-q"+(i===0?' ab':'')+"'><button data-q aria-expanded='"+(i===0?'true':'false')+"'>"+q[0]+"<span>+</span></button><div class='r'>"+q[1]+"</div></div>"; }).join('')+
      "</div></div></section>";
    // cierre
    h+="<section class='sv2-fin'><div class='sv2-wrap'><h2>¿Arrancamos?</h2><p>"+(lg?'Armá tu próximo pedido o escribinos y te ayudamos.':'Creá tu cuenta gratis y hacé tu primer pedido hoy.')+"</p><div class='sv2-cta'>"+btnCuenta+"<button class='sv2-btn wa' data-a='wa'>Quiero que me asesoren</button></div></div></section>";
    h+="</div>";
    OV.innerHTML=h;
    calc();
    enganchar();
  }

  function enganchar(){
    if(!OV) return;
    // un solo escuchador para todos los botones
    OV.onclick=function(e){
      var t=e.target, el;
      el=t.closest ? t.closest('[data-pid]') : null;
      if(el){ S.pid=parseInt(el.getAttribute('data-pid'),10); calc(); return; }
      el=t.closest ? t.closest('[data-q]') : null;
      if(el){ var q=el.parentNode, ab=!q.classList.contains('ab'); q.classList.toggle('ab',ab); el.setAttribute('aria-expanded',ab?'true':'false'); return; }
      el=t.closest ? t.closest('[data-ir]') : null;
      if(el){ var s=document.getElementById(el.getAttribute('data-ir')); if(s){ try{ s.scrollIntoView({behavior:'smooth',block:'start'}); }catch(x){ s.scrollIntoView(); } } return; }
      el=t.closest ? t.closest('[data-a]') : null;
      if(el){ var a=el.getAttribute('data-a'); if(a==='cerrar'){ cerrar(); return; } if(ACC[a]){ e.preventDefault(); ACC[a](); } }
    };
    try{ if(IO) IO.disconnect(); if(IO2) IO2.disconnect(); }catch(e){}
    if(!('IntersectionObserver' in window)){ [].forEach.call(OV.querySelectorAll('[data-ap]'),function(x){ x.classList.add('in'); }); return; }
    // aparecen al llegar a la pantalla (el que se desplaza es el overlay)
    IO=new IntersectionObserver(function(es){ es.forEach(function(x){ if(x.isIntersecting){ x.target.classList.add('in'); IO.unobserve(x.target); } }); },{root:OV,threshold:.12});
    [].forEach.call(OV.querySelectorAll('[data-ap]'),function(x,i){ x.style.transitionDelay=((i%5)*60)+'ms'; IO.observe(x); });
    // el índice marca la sección que se está viendo
    var ind=document.getElementById('sv2Ind');
    IO2=new IntersectionObserver(function(es){ es.forEach(function(x){ if(!x.isIntersecting || !ind) return;
      [].forEach.call(ind.querySelectorAll('button'),function(b){ var on=b.getAttribute('data-ir')===x.target.id; b.classList.toggle('on',on);
        if(on && ind.scrollWidth>ind.clientWidth){ try{ ind.scrollTo({left:Math.max(0,b.offsetLeft-ind.clientWidth/2+b.offsetWidth/2),behavior:'smooth'}); }catch(e2){} } }); }); },
      {root:OV,rootMargin:'-35% 0px -60% 0px',threshold:0});
    [].forEach.call(OV.querySelectorAll('.sv2-sec'),function(s){ IO2.observe(s); });
  }

  window.SV2 = { render:render, calc:calc, estado:function(){ return { pid:S.pid, n:S.n }; } };
})();
