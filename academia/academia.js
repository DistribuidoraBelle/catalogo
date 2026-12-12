/* ══════════════════════════════════════════════════════════════════════════
   ACADEMIA BELLE · "El museo y escuela del perfume" (2026-12-12, pedido de Ger)
   Motor de la Academia nueva. Lo trae abrirAcademia() (js/catalogo-1.js) la primera vez; si no carga, queda la
   Academia anterior (_acRender). Estilos: academia.css (prefijo ac2-). Va siempre en claro.

   EL CONTENIDO NO ESTÁ ACÁ: está en academia/datos/ (salas-1/2/3.js y extras.js; formato y reglas en su LEEME.md,
   y se comprueba con `node academia/datos/validar.js`). Acá solo está la lista de salas (SALAS) y cómo se dibuja.

   Qué hay: entrada con la fachada · pasaporte con un sello por sala y nivel · plano con 5 alas y 18 salas ·
   cada sala = piezas + "olelo en el catálogo" (perfumes reales que tienen esas notas) + ejercicio + examen ·
   gimnasio de la nariz · sala de exámenes (contrarreloj, adiviná la nota, verdadero o falso, examen final) ·
   biblioteca (glosario, mitos, preguntas de clientes) · diploma para descargar o compartir.
   El avance se guarda en el aparato (localStorage belle_ac2_<cliente>) y, con cuenta, también en la base
   (academia_avance, por las funciones academia_avance_leer / academia_avance_guardar): ver "el avance también va a la cuenta".
   Sin sesión se ve la entrada y la Sala 1; el resto pide cuenta (como la Academia anterior).
   El botón atrás del celular vuelve un paso (cada vista se anota en la pila de ventanas del catálogo).
   ══════════════════════════════════════════════════════════════════════════ */
(function(){
  var OV = null, V = { v:'hall', id:null }, PILA = [], Q = null, TMR = null, P = null, PK = '', GF = 'Todos', BT = 'glos';

  function esc(x){ return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function norm(s){ s=String(s==null?'':s).toLowerCase(); try{ s=s.normalize('NFD').replace(/[̀-ͯ]/g,''); }catch(e){} return s; }
  function cli(){ try{ return (typeof _catCliente!=='undefined' && _catCliente) ? _catCliente : null; }catch(e){ return null; } }
  function logueado(){ return !!cli(); }
  function prods(){ try{ return (typeof allProds!=='undefined' && Array.isArray(allProds)) ? allProds : []; }catch(e){ return []; } }
  function hoy(){ var d=new Date(); return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function fechaLinda(f){ var m=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'], p=String(f||hoy()).split('-'); return (+p[2])+' de '+m[(+p[1])-1]+' de '+p[0]; }
  function mezclar(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  function palabras(s){ return String(s||'').split(/\s+/).length; }

  // ── las salas (el texto de cada una viene de academia/datos/) ──
  var ALAS = [ {n:1,t:'Historia'}, {n:2,t:'El olfato y las notas'}, {n:3,t:'El laboratorio'}, {n:4,t:'El arte de usarlo'}, {n:5,t:'Escuela de ventas',s:'para quien revende'} ];
  var SALAS = [
    {id:'historia',ala:1,c:'#fbe9c6',t:'5.000 años de perfume',d:'De Egipto y Mesopotamia a Grasse y el perfume moderno, en una línea del tiempo.'},
    {id:'arabe',ala:1,c:'#f6dcc0',t:'La perfumería árabe',d:'Oud, bakhoor y attar. Por qué duran tanto y cómo reconocerlos.'},
    {id:'casas',ala:1,c:'#e6e0f8',t:'Grandes casas y perfumistas',d:'Las marcas y las «narices» que crearon los perfumes que hoy todos conocen.'},
    {id:'iconos',ala:1,c:'#d9ecf8',t:'Perfumes que hicieron historia',d:'Los frascos que cambiaron todo, década por década.'},
    {id:'olfato',ala:2,c:'#dff1e2',t:'Cómo olemos',d:'La ciencia del olfato y por qué un aroma te trae recuerdos.'},
    {id:'notas',ala:2,c:'#fbdfe5',t:'La biblioteca de notas',d:'Los grupos de notas: a qué huele cada uno y cuándo aparece.',extra:['notas','Enciclopedia de notas, con fotos']},
    {id:'familias',ala:2,c:'#fde4cc',t:'La rueda de las familias',d:'Cítrica, floral, oriental, amaderada… y cómo reconocerlas.',extra:['familias','Mapa interactivo de familias']},
    {id:'piramide',ala:2,c:'#e6e0f8',t:'La pirámide olfativa',d:'Salida, corazón y fondo: por qué un perfume cambia con las horas.',extra:['timeline','Viví un perfume hora por hora']},
    {id:'fabricacion',ala:3,c:'#d9ecf8',t:'Cómo se hace un perfume',d:'De la flor al frasco: destilación, extracción y maceración.'},
    {id:'concentraciones',ala:3,c:'#fbe9c6',t:'Concentraciones',d:'Colonia, Toilette, Parfum, Extrait, Elixir: qué cambia de verdad.',extra:['conc','Comparador de concentraciones']},
    {id:'natural',ala:3,c:'#dff1e2',t:'Natural y sintético',d:'Mitos y verdades sobre las moléculas que usa la perfumería.'},
    {id:'originales',ala:3,c:'#fbdfe5',t:'Original, inspirado y árabe',d:'Qué es cada cosa y cómo explicárselo a un cliente.'},
    {id:'uso',ala:4,c:'#fde4cc',t:'Aplicarlo y cuidarlo',d:'Dónde ponerlo, cuánto, cómo guardarlo y cómo hacer que rinda.'},
    {id:'combinaciones',ala:4,c:'#e6e0f8',t:'Combinaciones',d:'Mezclar dos perfumes: qué se lleva bien y recetas para probar.'},
    {id:'momentos',ala:4,c:'#d9ecf8',t:'Para cada momento',d:'Verano o invierno, día o noche, oficina o cita: qué va con qué.'},
    {id:'regalar',ala:4,c:'#dff1e2',t:'Regalar perfume',d:'Cómo acertar según la persona, la edad y el gusto.'},
    {id:'recomendar',ala:5,c:'#fbe9c6',t:'Cómo recomendar',d:'Las preguntas que te dicen qué perfume ofrecerle a cada cliente.'},
    {id:'describir',ala:5,c:'#fbdfe5',t:'Describir un aroma',d:'Palabras que venden: cómo contar un perfume por WhatsApp.'}
  ];
  var LIBRE = 'historia';          // la sala que se puede recorrer sin cuenta
  var PASA_SALA = 4, N_SALA = 5, N_FINAL = 20, PASA_FINAL = 16, ABRE_FINAL = 12;
  var NIVELES = [ [0,'Visitante'], [1,'Aprendiz'], [5,'Conocedor'], [10,'Experto'], [15,'Nariz de oro'], [18,'Maestro perfumista'] ];

  function datos(id){ try{ return (window.AC2_SALAS && window.AC2_SALAS[id]) || null; }catch(e){ return null; } }
  function meta(id){ for(var i=0;i<SALAS.length;i++) if(SALAS[i].id===id) return SALAS[i]; return null; }
  function nro(id){ for(var i=0;i<SALAS.length;i++) if(SALAS[i].id===id) return i+1; return 0; }
  function listas(){ return SALAS.filter(function(s){ return !!datos(s.id); }); }
  function minutos(id){ var d=datos(id); if(!d) return 0; var n=palabras(d.intro); (d.piezas||[]).forEach(function(p){ n+=palabras(p.x)+palabras(p.dato); }); return Math.max(5, Math.round(n/170)+3); }
  function extra(k){ try{ return window[k] && window[k].length ? window[k] : []; }catch(e){ return []; } }
  function todasLasPreguntas(){ var o=[]; listas().forEach(function(s){ (datos(s.id).quiz||[]).forEach(function(q){ o.push(q); }); }); return o; }

  // ── avance (en este aparato) ──
  function clave(){ var c=cli(); return 'belle_ac2_'+(c && c.id!=null ? c.id : 'visita'); }
  function cargar(){ var k=clave(); if(P && PK===k) return P; PK=k; P=null;
    try{ var t=localStorage.getItem(k); if(t) P=JSON.parse(t); }catch(e){ P=null; }
    if(!P || typeof P!=='object') P={};
    P.s=P.s||{}; P.e=P.e||{}; P.g=P.g||{}; P.r=P.r||{};
    if(logueado()){ try{ var v=localStorage.getItem('belle_ac2_visita');      // lo que hizo antes de tener cuenta (la Sala 1 es libre) pasa a su cuenta
        if(v){ unir(P, limpio(JSON.parse(v))); localStorage.removeItem('belle_ac2_visita'); localStorage.setItem(k, JSON.stringify(P)); } }catch(e){} }
    return P; }
  function guardarLocal(){ try{ localStorage.setItem(PK, JSON.stringify(P)); }catch(e){} }
  function guardar(){ guardarLocal(); subir(); }

  // ── el avance también va a la cuenta del cliente (base: academia_avance; docs/sql/2026-12-12-academia-avance.sql) ──
  // Al abrir se trae lo de la cuenta y se junta con lo de este aparato (queda lo mejor de los dos); cada cambio se sube.
  // La base tampoco deja perder nada ganado. Si la base no contesta, todo sigue andando con lo guardado en el aparato.
  var REM = { ok:false, t:null };
  function conCuenta(){ return logueado() && typeof apiPost==='function'; }
  function esFecha(f){ return /^\d{4}-\d{2}-\d{2}$/.test(String(f||'')); }
  function limpio(d){               // lo que viene de la base se revisa: solo salas que existen, números y fechas
    var o={ s:{}, e:{}, g:{}, r:{} }, k; if(!d || typeof d!=='object') return o;
    for(k in (d.s||{})){ if(meta(k) && d.s[k] && typeof d.s[k]==='object' && (parseInt(d.s[k].n,10)||0)>=PASA_SALA) o.s[k]={ n:Math.min(N_SALA,parseInt(d.s[k].n,10)), f:esFecha(d.s[k].f)?d.s[k].f:hoy() }; }   // un sello vale solo con nota de aprobado
    for(k in (d.e||{})){ if(meta(k) && Array.isArray(d.e[k])) o.e[k]=d.e[k].filter(function(x){ return typeof x==='number' && x>=0 && x<10; }); }
    for(k in (d.g||{})){ if(/^\d{1,3}$/.test(k)) o.g[k]=d.g[k]?1:0; }
    for(k in (d.r||{})){ if(/^(crono|adiv|vf)$/.test(k)) o.r[k]=Math.max(0,parseInt(d.r[k],10)||0); }
    if(d.fin && typeof d.fin==='object') o.fin={ n:Math.max(0,Math.min(N_FINAL,parseInt(d.fin.n,10)||0)), f:esFecha(d.fin.f)?d.fin.f:hoy() };
    return o; }
  function unir(a, b){              // deja en a lo mejor de los dos
    var k; a.s=a.s||{}; a.e=a.e||{}; a.g=a.g||{}; a.r=a.r||{};
    for(k in b.s){ if(!a.s[k] || !(a.s[k].n>=b.s[k].n)) a.s[k]=b.s[k]; }
    for(k in b.r){ if(!(a.r[k]>=b.r[k])) a.r[k]=b.r[k]; }
    for(k in b.g){ if(a.g[k]==null) a.g[k]=b.g[k]; }
    for(k in b.e){ if(!a.e[k]) a.e[k]=b.e[k]; }
    if(b.fin && (!a.fin || !(a.fin.n>=b.fin.n))) a.fin=b.fin;
    return a; }
  function paraSubir(){ var c={ s:P.s, e:P.e, g:P.g, r:P.r }; if(P.fin) c.fin=P.fin; return c; }
  function notaAvance(){ var e=document.getElementById('ac2Nota'); if(e) e.textContent=textoNota(); }
  function textoNota(){ return (logueado() && REM.ok) ? 'Tu avance queda guardado en tu cuenta: lo ves desde cualquier teléfono o computadora.' : 'Tu avance se guarda en este teléfono o computadora.'; }
  function traer(){ if(!conCuenta()) return; var k=PK; REM.ok=false;
    apiPost('rpc/academia_avance_leer', {}).then(function(d){ if(PK!==k || !P) return;
      var rem=limpio(d), antes=JSON.stringify(paraSubir()); unir(P, rem); REM.ok=true; guardarLocal();
      var ahora=JSON.stringify(paraSubir());
      if(ahora!==antes && OV && (V.v==='hall' || V.v==='exam' || V.v==='gim')){ var y=OV.scrollTop; pintar(); OV.scrollTop=y; } else notaAvance();
      var c=paraSubir(), r2={ s:rem.s, e:rem.e, g:rem.g, r:rem.r }; if(rem.fin) r2.fin=rem.fin;
      if(JSON.stringify(c)!==JSON.stringify(r2) && (sellos()>0 || P.fin || JSON.stringify(c).length>30)) subir();   // este aparato tenía algo que la cuenta no
    }).catch(function(){}); }
  function subir(){ if(!conCuenta()) return; if(REM.t) clearTimeout(REM.t);
    REM.t=setTimeout(function(){ REM.t=null; if(!conCuenta() || !P) return; var k=PK;
      apiPost('rpc/academia_avance_guardar', { p_datos:paraSubir() }).then(function(d){ if(PK!==k || !P) return; unir(P, limpio(d)); REM.ok=true; guardarLocal(); notaAvance(); }).catch(function(){}); }, 900); }
  function sellada(id){ return !!(cargar().s[id]); }
  function sellos(){ var n=0; SALAS.forEach(function(s){ if(sellada(s.id)) n++; }); return n; }
  function nivel(){ var n=sellos(), a=NIVELES[0], sig=null; for(var i=0;i<NIVELES.length;i++){ if(n>=NIVELES[i][0]) a=NIVELES[i]; else { sig=NIVELES[i]; break; } } return { nombre:a[1], sig:sig, n:n }; }
  function puede(id){ return logueado() || id===LIBRE; }

  // ── dibujos (planos, con contorno de tinta) ──
  function rueda(){ var c=['#ef9a4d','#e0788f','#8d78d6','#4aa3d8','#5aa868','#e8b86d'], h='', i, a0, a1;
    for(i=0;i<6;i++){ a0=(i*60-90)*Math.PI/180; a1=((i+1)*60-90)*Math.PI/180;
      h+="<path d='M16 16L"+(16+12*Math.cos(a0)).toFixed(1)+" "+(16+12*Math.sin(a0)).toFixed(1)+"A12 12 0 0 1 "+(16+12*Math.cos(a1)).toFixed(1)+" "+(16+12*Math.sin(a1)).toFixed(1)+"z' fill='"+c[i]+"'/>"; }
    return h+"<circle cx='16' cy='16' r='3.4' fill='#fffdf8'/>"; }
  var IC = {
    historia: "<path d='M12 4h8l-1 4c4 3 6 7 6 11 0 5-4 9-9 9s-9-4-9-9c0-4 2-8 6-11z' fill='#ef9a4d'/><path d='M8 16h16M9 21h14' stroke-width='1.3'/><path d='M12 8c-4-1-6 2-5 5M20 8c4-1 6 2 5 5'/>",
    arabe: "<path d='M11 28l1-7h8l1 7z' fill='#e8b86d'/><path d='M8 21h16l-2-5H10z' fill='#7a2a3a'/><path d='M8 28h16'/><path d='M14 13c-2-2 1-3 0-6M18.500 13c2-2-1-4 1-7'/>",
    casas: "<path d='M5 24V10l6 6 5-9 5 9 6-6v14z' fill='#e8b86d'/><path d='M5 20h22' stroke-width='1.3'/><circle cx='16' cy='15' r='1.6' fill='#7a2a3a'/>",
    iconos: "<rect x='5' y='3' width='22' height='26' rx='2' fill='#b8863a'/><rect x='8.500' y='6.500' width='15' height='19' fill='#fffdf8'/><rect x='12.500' y='15' width='7' height='8' rx='1.800' fill='#4aa3d8'/><rect x='14.500' y='12' width='3' height='3' fill='#fffdf8'/><rect x='13.500' y='9.500' width='5' height='2.500' rx='1' fill='#7a2a3a'/>",
    olfato: "<path d='M15 4c1 8 7 12 7 17 0 3-3 4-5 3-1 2-4 2-5 0-2 1-5 0-5-3 0-4 5-7 5-17z' fill='#fbe3c8'/><path d='M12.500 24.500c1-1 2-1 3 0' stroke-width='1.3'/><path d='M24.500 9c2 1 2 3 0 4M27 6.500c3 2.500 3 6 0 8.500' stroke-width='1.400'/>",
    notas: "<circle cx='16' cy='8.500' r='4.600' fill='#e0788f'/><circle cx='22.200' cy='13' r='4.600' fill='#e0788f'/><circle cx='19.800' cy='20.300' r='4.600' fill='#e0788f'/><circle cx='12.200' cy='20.300' r='4.600' fill='#e0788f'/><circle cx='9.800' cy='13' r='4.600' fill='#e0788f'/><circle cx='16' cy='15' r='3.600' fill='#e8b86d'/>",
    familias: rueda(),
    piramide: "<path d='M16 4l4.300 8h-8.600z' fill='#e8b86d'/><path d='M11.700 12h8.600l4 7.500H7.700z' fill='#e0788f'/><path d='M7.700 19.500h16.600L28 27H4z' fill='#8d78d6'/>",
    fabricacion: "<path d='M14 4v8L7 24c-.8 1.400.2 3 1.800 3h14.400c1.600 0 2.600-1.600 1.800-3l-7-12V4' fill='#d9ecf8'/><path d='M13 4h6'/><path d='M10.200 19h11.600l3 5.200c.6 1.200-.3 2.800-1.800 2.800H8.800c-1.500 0-2.400-1.600-1.800-2.800z' fill='#4aa3d8'/>",
    concentraciones: "<path d='M16 4c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z' fill='#4aa3d8'/><path d='M10 20h12M11.500 24h9' stroke='#fffdf8' stroke-width='1.500'/>",
    natural: "<path d='M5 27C5 15 11 7 21 5c1 10-4 19-16 22z' fill='#5aa868'/><path d='M5 27 16 13' stroke-width='1.3'/><path d='M22 16l4.500 2.600v5.200L22 26.400l-4.500-2.600v-5.200z' fill='#e6e0f8'/>",
    originales: "<rect x='5' y='5' width='14' height='18' rx='2' fill='#fffdf8'/><path d='M8.500 10h7M8.500 14h7' stroke-width='1.3'/><circle cx='20' cy='20' r='5.500' fill='#d9ecf8'/><path d='M24 24l4 4' stroke-width='2.400'/>",
    uso: "<rect x='7' y='14' width='12' height='14' rx='3' fill='#e0788f'/><rect x='10' y='9' width='6' height='5' fill='#fffdf8'/><rect x='9' y='5' width='10' height='4' rx='1.500' fill='#e8b86d'/><path d='M22.500 7h.01M25.500 4.500h.01M25.500 9.500h.01M28.500 7h.01M28.500 2.500h.01M28.500 11.500h.01' stroke-width='2.200'/>",
    combinaciones: "<circle cx='12' cy='16' r='8' fill='#e0788f'/><circle cx='20' cy='16' r='8' fill='#4aa3d8'/><path d='M16 9.100a8 8 0 0 1 0 13.800 8 8 0 0 1 0-13.800z' fill='#8d78d6'/>",
    momentos: "<circle cx='11.500' cy='11.500' r='5' fill='#e8b86d'/><path d='M11.500 2.500v2M2.500 11.500h2M5.100 5.100l1.500 1.500M17.900 5.100l-1.500 1.500M5.100 17.900l1.500-1.500'/><path d='M28 20.500a7.500 7.500 0 1 1-8.500-8.500 5.800 5.800 0 0 0 8.500 8.500z' fill='#8d78d6'/>",
    regalar: "<rect x='5' y='13' width='22' height='15' rx='2' fill='#e0788f'/><rect x='4' y='9' width='24' height='5' rx='1.500' fill='#fffdf8'/><path d='M16 9v19'/><path d='M16 9c-2-5-8-5-7-1 .5 2 4 1.500 7 1zM16 9c2-5 8-5 7-1-.5 2-4 1.500-7 1z' fill='#e8b86d'/>",
    recomendar: "<path d='M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-4 4v-4H6a2 2 0 0 1-2-2z' fill='#4aa3d8'/><path d='M28 15a2 2 0 0 0-2-2h-3v3a4 4 0 0 1-4 4h-5v2a2 2 0 0 0 2 2h6l4 3.500V24a2 2 0 0 0 2-2z' fill='#e8b86d'/>",
    describir: "<path d='M4 7a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H14l-6 5v-5H6a2 2 0 0 1-2-2z' fill='#fffdf8'/><path d='M9 10h14M9 14h8' stroke-width='1.400'/><path d='M20.500 18l1.800-.5 5.200-5.200-1.300-1.300-5.200 5.200z' fill='#e0788f'/>",
    gim: "<rect x='3' y='11' width='5' height='10' rx='1.500' fill='#5aa868'/><rect x='24' y='11' width='5' height='10' rx='1.500' fill='#5aa868'/><rect x='8' y='13.500' width='3' height='5' fill='#fffdf8'/><rect x='21' y='13.500' width='3' height='5' fill='#fffdf8'/><path d='M11 16h10' stroke-width='3'/>",
    examen: "<rect x='6' y='4' width='18' height='24' rx='2' fill='#fffdf8'/><path d='M10 10h10M10 14h10M10 18h4' stroke-width='1.300'/><circle cx='21.500' cy='22' r='5.500' fill='#5aa868'/><path d='M19 22l1.800 1.800 3.200-3.400' stroke='#fff'/>",
    biblio: "<rect x='5' y='6' width='6' height='21' rx='1' fill='#8d78d6'/><rect x='11' y='9' width='6' height='18' rx='1' fill='#e8b86d'/><path d='M18.500 11.500l5.500-1.500 4.300 16-5.500 1.500z' fill='#e0788f'/><path d='M4 27h24'/>",
    crono: "<circle cx='16' cy='18' r='10' fill='#fffdf8'/><path d='M16 12v6l4 2M13 4h6M16 4v4'/>",
    adiv: "<path d='M16 4c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z' fill='#e8b86d'/><path d='M13.500 17.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M16 24.500h.01' stroke-width='1.800'/>",
    vf: "<circle cx='10' cy='16' r='7' fill='#5aa868'/><path d='M7 16l2 2 4-4' stroke='#fff'/><circle cx='22' cy='16' r='7' fill='#e0788f'/><path d='M19.500 13.500l5 5M24.500 13.500l-5 5' stroke='#fff'/>",
    diploma: "<rect x='4' y='5' width='24' height='17' rx='2' fill='#fffdf8'/><path d='M9 10h14M9 14h8' stroke-width='1.300'/><path d='M19.500 23.500V29l2.500-1.800 2.500 1.800v-5.500' fill='#7a2a3a'/><circle cx='22' cy='20.500' r='4.200' fill='#e8b86d'/>",
    candado: "<rect x='8' y='14' width='16' height='13' rx='2.500' fill='#e8b86d'/><path d='M11 14v-3a5 5 0 0 1 10 0v3'/><circle cx='16' cy='20.500' r='1.600' fill='#2b3350'/>",
    check: "<path d='M6 17l6 6L26 9' stroke-width='3.600'/>",
    cruz: "<path d='M8 8l16 16M24 8L8 24' stroke-width='3.600'/>",
    flecha: "<path d='M6 16h20M18 8l8 8-8 8' stroke-width='2.600'/>",
    atras: "<path d='M20 6l-10 10 10 10' stroke-width='2.800'/>"
  };
  function ic(k, cls){ return "<svg class='ac2-ic"+(cls?' '+cls:'')+"' viewBox='0 0 32 32' fill='none' stroke='#2b3350' stroke-width='1.7' stroke-linejoin='round' stroke-linecap='round' aria-hidden='true'>"+(IC[k]||IC.notas)+"</svg>"; }
  var FACHADA = '<svg class="ac2-fach" role="img" aria-label="Fachada del museo: Academia Belle, Museo del Perfume" viewBox="-30 0 1100 360" fill="none" stroke="#2b3350" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="50" y="168" width="210" height="132" fill="#fffdf8"/><rect x="780" y="168" width="210" height="132" fill="#fffdf8"/><rect x="50" y="140" width="210" height="16" fill="#fffdf8"/><path d="M61.0 142v12M75.5 142v12M90.0 142v12M104.5 142v12M119.0 142v12M133.5 142v12M148.0 142v12M162.5 142v12M177.0 142v12M191.5 142v12M206.0 142v12M220.5 142v12M235.0 142v12M249.5 142v12" stroke-width="1.8" opacity=".5"/><rect x="780" y="140" width="210" height="16" fill="#fffdf8"/><path d="M791.0 142v12M805.5 142v12M820.0 142v12M834.5 142v12M849.0 142v12M863.5 142v12M878.0 142v12M892.5 142v12M907.0 142v12M921.5 142v12M936.0 142v12M950.5 142v12M965.0 142v12M979.5 142v12" stroke-width="1.8" opacity=".5"/><rect x="42" y="156" width="226" height="13" rx="3" fill="#f3d9a0"/><rect x="772" y="156" width="226" height="13" rx="3" fill="#f3d9a0"/><rect x="70" y="186" width="44" height="88" fill="#d9ecf8"/><path d="M92.0 186v88M70 215h44M70 245h44" stroke-width="1.8" opacity=".6"/><rect x="65" y="274" width="54" height="9" rx="2" fill="#f3d9a0"/><rect x="66" y="178" width="52" height="8" rx="2" fill="#f3d9a0"/><rect x="196" y="186" width="40" height="88" fill="#d9ecf8"/><path d="M216.0 186v88M196 215h40M196 245h40" stroke-width="1.8" opacity=".6"/><rect x="191" y="274" width="50" height="9" rx="2" fill="#f3d9a0"/><rect x="192" y="178" width="48" height="8" rx="2" fill="#f3d9a0"/><rect x="804" y="186" width="40" height="88" fill="#d9ecf8"/><path d="M824.0 186v88M804 215h40M804 245h40" stroke-width="1.8" opacity=".6"/><rect x="799" y="274" width="50" height="9" rx="2" fill="#f3d9a0"/><rect x="800" y="178" width="48" height="8" rx="2" fill="#f3d9a0"/><rect x="926" y="186" width="44" height="88" fill="#d9ecf8"/><path d="M948.0 186v88M926 215h44M926 245h44" stroke-width="1.8" opacity=".6"/><rect x="921" y="274" width="54" height="9" rx="2" fill="#f3d9a0"/><rect x="922" y="178" width="52" height="8" rx="2" fill="#f3d9a0"/><rect x="42" y="300" width="180" height="48" fill="#f6ecd6"/><rect x="818" y="300" width="180" height="48" fill="#f6ecd6"/><rect x="250" y="150" width="540" height="150" fill="#f6ecd6"/><rect x="466" y="198" width="108" height="102" fill="#f3d9a0"/><rect x="475" y="207" width="90" height="13" fill="#d9ecf8"/><rect x="475" y="226" width="43" height="74" fill="#d9ecf8"/><rect x="522" y="226" width="43" height="74" fill="#d9ecf8"/><path d="M511 252v22M529 252v22" stroke="#b8863a" stroke-width="3.4"/><path d="M484 236l12 14M531 236l12 14" stroke="#fffdf8" stroke-width="2.4" opacity=".9"/><rect x="473" y="173" width="94" height="18" rx="5" fill="#7a2a3a"/><text x="520" y="185.5" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="8" fill="#f3d9a0" stroke="none" letter-spacing="1.3">ENTRADA LIBRE</text><path d="M297 174h56" stroke-width="3"/><path d="M301 174h48v98l-24-14-24 14z" fill="#e0788f"/><g transform="translate(325 206)" fill="#fffdf8" stroke-width="2"><circle cx="0" cy="-8" r="5.5"/><circle cx="8" cy="-1" r="5.5"/><circle cx="5" cy="8" r="5.5"/><circle cx="-5" cy="8" r="5.5"/><circle cx="-8" cy="-1" r="5.5"/><circle cx="0" cy="1" r="4" fill="#e8b86d"/></g><text x="325" y="246" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="7.6" fill="#fffdf8" stroke="none" letter-spacing=".5">NOTAS</text><path d="M383 174h56" stroke-width="3"/><path d="M387 174h48v98l-24-14-24 14z" fill="#4aa3d8"/><g transform="translate(411 206)" fill="#fffdf8" stroke-width="2"><path d="M0-13c7 9 10 13 10 18a10 10 0 0 1-20 0c0-5 3-9 10-18z"/></g><text x="411" y="246" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="7.6" fill="#fffdf8" stroke="none" letter-spacing=".5">FAMILIAS</text><path d="M601 174h56" stroke-width="3"/><path d="M605 174h48v98l-24-14-24 14z" fill="#8d78d6"/><g transform="translate(629 206)" fill="#fffdf8" stroke-width="2"><rect x="-9" y="-4" width="18" height="17" rx="4"/><rect x="-4" y="-10" width="8" height="6"/><rect x="-6.5" y="-16" width="13" height="6" rx="2" fill="#e8b86d"/></g><text x="629" y="246" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="7.6" fill="#fffdf8" stroke="none" letter-spacing=".5">ÁRABES</text><path d="M687 174h56" stroke-width="3"/><path d="M691 174h48v98l-24-14-24 14z" fill="#5aa868"/><g transform="translate(715 206)" fill="#fffdf8" stroke-width="2"><path d="M-14-3 0-10l14 7-14 7z"/><path d="M-8 1v7c4 4 12 4 16 0V1" /><path d="M14-3v9" /></g><text x="715" y="246" text-anchor="middle" font-family="DM Sans" font-weight="800" font-size="7.6" fill="#fffdf8" stroke="none" letter-spacing=".5">ESCUELA</text><rect x="267" y="166" width="30" height="122" fill="#fffdf8"/><path d="M277 172v110M287 172v110" stroke-width="1.8" opacity=".45"/><rect x="261" y="154" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="261" y="288" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="353" y="166" width="30" height="122" fill="#fffdf8"/><path d="M363 172v110M373 172v110" stroke-width="1.8" opacity=".45"/><rect x="347" y="154" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="347" y="288" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="439" y="166" width="30" height="122" fill="#fffdf8"/><path d="M449 172v110M459 172v110" stroke-width="1.8" opacity=".45"/><rect x="433" y="154" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="433" y="288" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="571" y="166" width="30" height="122" fill="#fffdf8"/><path d="M581 172v110M591 172v110" stroke-width="1.8" opacity=".45"/><rect x="565" y="154" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="565" y="288" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="657" y="166" width="30" height="122" fill="#fffdf8"/><path d="M667 172v110M677 172v110" stroke-width="1.8" opacity=".45"/><rect x="651" y="154" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="651" y="288" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="743" y="166" width="30" height="122" fill="#fffdf8"/><path d="M753 172v110M763 172v110" stroke-width="1.8" opacity=".45"/><rect x="737" y="154" width="42" height="12" rx="3" fill="#f3d9a0"/><rect x="737" y="288" width="42" height="12" rx="3" fill="#f3d9a0"/><path d="M250 118V62" /><path d="M790 118V62"/><path d="M250 64l36 9-36 9z" fill="#7a2a3a"/><path d="M790 64l36 9-36 9z" fill="#7a2a3a"/><path d="M226 119 520 56l294 63z" fill="#f3d9a0"/><path d="M286 110 520 70l234 40z" fill="#fffdf8"/><rect x="507" y="90" width="26" height="17" rx="4" fill="#e8b86d"/><rect x="515" y="84" width="10" height="6" fill="#fffdf8"/><rect x="511" y="76" width="18" height="8" rx="2.5" fill="#7a2a3a"/><g stroke-width="2.2"><path d="M494 104c-16 0-30-4-40-8M546 104c16 0 30-4 40-8"/><path d="M478 101l-5-7M464 98l-4-6M562 101l5-7M576 98l4-6"/></g><rect x="234" y="118" width="572" height="34" rx="4" fill="#e8b86d"/><text x="520" y="140.5" text-anchor="middle" font-family="Unbounded" font-weight="800" font-size="13.5" fill="#241a0c" stroke="none" letter-spacing="3.2">ACADEMIA BELLE · MUSEO DEL PERFUME</text><rect x="262" y="300" width="516" height="12" fill="#fffdf8"/><rect x="246" y="312" width="548" height="12" fill="#f3d9a0"/><rect x="230" y="324" width="580" height="12" fill="#fffdf8"/><rect x="214" y="336" width="612" height="12" fill="#f3d9a0"/><rect x="130" y="294" width="46" height="54" fill="#fffdf8"/><rect x="125" y="286" width="56" height="10" rx="3" fill="#f3d9a0"/><rect x="136" y="250" width="34" height="36" rx="7" fill="#e8b86d"/><rect x="143" y="262" width="20" height="13" rx="2" fill="#fffdf8"/><rect x="147" y="241" width="12" height="9" fill="#fffdf8"/><rect x="143" y="230" width="20" height="11" rx="3" fill="#7a2a3a"/><rect x="864" y="294" width="46" height="54" fill="#fffdf8"/><rect x="859" y="286" width="56" height="10" rx="3" fill="#f3d9a0"/><rect x="870" y="250" width="34" height="36" rx="7" fill="#e8b86d"/><rect x="877" y="262" width="20" height="13" rx="2" fill="#fffdf8"/><rect x="881" y="241" width="12" height="9" fill="#fffdf8"/><rect x="877" y="230" width="20" height="11" rx="3" fill="#7a2a3a"/><path d="M383 300v-20a9 9 0 0 1 18 0v20z" fill="#4aa3d8"/><circle cx="392" cy="266" r="7" fill="#fbe3c8"/><path d="M409 300v-16a9 9 0 0 1 18 0v16z" fill="#e0788f"/><circle cx="418" cy="270" r="7" fill="#fbe3c8"/><path d="M633 324v-20a9 9 0 0 1 18 0v20z" fill="#8d78d6"/><circle cx="642" cy="290" r="7" fill="#fbe3c8"/><path d="M291 348v-20a9 9 0 0 1 18 0v20z" fill="#ef9a4d"/><circle cx="300" cy="314" r="7" fill="#fbe3c8"/><path d="M721 348v-16a9 9 0 0 1 18 0v16z" fill="#5aa868"/><circle cx="730" cy="318" r="7" fill="#fbe3c8"/><path d="M745 348v-20a9 9 0 0 1 18 0v20z" fill="#e8b86d"/><circle cx="754" cy="314" r="7" fill="#fbe3c8"/><path d="M-10 348v-22c-16-2-18-26 0-30 4-18 30-18 34 0 18 4 16 28 0 30v22z" fill="#5aa868"/><path d="M1016 348v-22c-16-2-18-26 0-30 4-18 30-18 34 0 18 4 16 28 0 30v22z" fill="#5aa868"/><rect x="-26" y="348" width="1092" height="10" fill="#f3d9a0"/></svg>';

  // ── navegación (cada paso se anota en la pila de ventanas del catálogo: el atrás del celular vuelve uno) ──
  function parar(){ if(TMR){ clearInterval(TMR); TMR=null; } }
  function ir(v, id, mismo){
    if(!mismo){ PILA.push({ v:V.v, id:V.id, y:OV?OV.scrollTop:0 });
      try{ if(typeof _catModalBackRegistrar==='function') _catModalBackRegistrar('ac2v'+PILA.length, atrasInterno); }catch(e){} }
    V={ v:v, id:id }; pintar(); if(OV) OV.scrollTop=0;
  }
  function atrasInterno(){ var a=PILA.pop(); if(!a) return; if(V.v==='quiz'){ parar(); Q=null; } V={ v:a.v, id:a.id }; pintar(); if(OV) OV.scrollTop=a.y||0; }
  function volver(){ if(!PILA.length){ try{ cerrarAcademia(); }catch(e){} return; }
    var n=PILA.length; try{ history.back(); }catch(e){ atrasInterno(); return; }
    setTimeout(function(){ if(PILA.length===n){ try{ if(typeof _catModalBackDesregistrar==='function') _catModalBackDesregistrar('ac2v'+n); }catch(e){} atrasInterno(); } }, 350); }
  function alCerrar(){ parar(); Q=null; for(var i=PILA.length;i>0;i--){ try{ if(typeof _catModalBackDesregistrar==='function') _catModalBackDesregistrar('ac2v'+i); }catch(e){} } PILA=[]; V={ v:'hall', id:null }; }
  function pedirCuenta(){ try{ cerrarAcademia(); }catch(e){} try{ if(typeof toggleMiCuenta==='function') toggleMiCuenta(); }catch(e){} }
  function aviso(t){ try{ if(typeof _catToast==='function'){ _catToast(t,'tok'); return; } }catch(e){} try{ if(typeof toast==='function') toast(t); }catch(e){} }

  // ── piezas comunes ──
  function barra(titulo, der){
    return "<div class='ac2-bar'><div class='ac2-wrap'><button class='ac2-pill' data-a='volver'>"+ic('atras')+"<span>Volver</span></button><span class='ac2-miga'>"+titulo+"</span>"+(der||'')+"</div></div>"; }
  function nivelHTML(){ var n=nivel(), tot=SALAS.length, pct=Math.round(n.n/tot*100);
    return "<div class='ac2-nivel'><small>Tu nivel</small><b>"+esc(n.nombre)+"</b><div class='ac2-barra'><i style='width:"+pct+"%'></i></div>"+
      (n.sig ? "<span>Te falta"+((n.sig[0]-n.n)===1?' 1 sala':'n '+(n.sig[0]-n.n)+' salas')+" para <b>"+esc(n.sig[1])+"</b></span>" : "<span>Recorriste todo el museo</span>")+"</div>"; }

  // ══ ENTRADA ══
  function hall(){
    var ls=listas(), piezas=0, pregs=0; ls.forEach(function(s){ var d=datos(s.id); piezas+=(d.piezas||[]).length; pregs+=(d.quiz||[]).length; });
    var gim=extra('AC2_GIM').length, h='';
    h+="<button class='ac2-back' data-a='cerrar'>"+ic('atras')+" Volver al catálogo</button>";
    h+="<div class='ac2-hall'><div class='ac2-wrap'><div class='ac2-kick'>Academia Belle · Entrada libre para clientes</div>"+
      "<h1>El museo <i>y escuela</i><br>del perfume</h1>"+
      "<p>"+SALAS.length+" salas, "+(piezas>0?"más de "+(Math.floor(piezas/10)*10)+" piezas, ":"")+"ejercicios para entrenar tu nariz y un examen en cada sala. Recorrelo a tu ritmo y sellá tu pasaporte.</p></div>"+
      "<div class='ac2-fachw'>"+FACHADA+"</div><div class='ac2-suelo'></div></div>";
    // pasaporte
    h+="<div class='ac2-wrap'><div class='ac2-card ac2-pas'>"+
      "<div class='lib'><span>PASAPORTE</span><b>B</b><span>ACADEMIA</span></div>";
    if(logueado()){
      var n=sellos(), c=cli(), nom=String((c.nombre||'')).split(' ')[0];
      h+="<div><h3>"+(nom?esc(nom)+", este es tu pasaporte":"Tu pasaporte del museo")+"</h3><div class='sub'>Cada sala que terminás con su examen te deja un sello. Llevás <b>"+n+" de "+SALAS.length+"</b>.</div><div class='ac2-sellos'>";
      SALAS.forEach(function(s,i){ h+="<button class='ac2-sello"+(sellada(s.id)?' ok':'')+"' style='--c:"+s.c+";--r:"+((i%5)*4-8)+"deg' data-a='sala' data-v='"+s.id+"' title='Sala "+(i+1)+" · "+esc(s.t)+"'>"+ic(s.id)+"</button>"; });
      h+="</div></div>"+nivelHTML();
    } else {
      h+="<div><h3>Sacá tu pasaporte</h3><div class='sub'>Con tu cuenta gratis recorrés las "+SALAS.length+" salas, rendís los exámenes y vas juntando sellos. <b>La Sala 1 está abierta para todos.</b></div>"+
        "<div class='ac2-cta'><button class='ac2-btn' data-a='cuenta'>Crear mi cuenta gratis "+ic('flecha')+"</button><button class='ac2-btn b2' data-a='sala' data-v='"+LIBRE+"'>Entrar a la Sala 1</button></div></div>"+
        "<div class='ac2-nivel'><small>Qué te llevás</small><b>"+SALAS.length+" sellos</b><span>y un diploma para compartir</span></div>";
    }
    h+="</div></div>";
    // plano
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-head'><div class='ac2-kick'>Plano del museo</div><h2>Elegí por dónde empezar</h2><p>Cinco alas, de la historia a la venta. Cada sala tiene piezas para leer, perfumes de nuestro catálogo para oler, un ejercicio y su examen.</p></div>";
    ALAS.forEach(function(a){
      var ss=SALAS.filter(function(s){ return s.ala===a.n; }), min=0; ss.forEach(function(s){ min+=minutos(s.id); });
      h+="<div class='ac2-ala'><div class='ac2-ala-t'><span class='n'>Ala "+a.n+"</span><h3>"+esc(a.t)+"</h3><span class='ln'></span><em>"+(a.s?esc(a.s):ss.length+" salas"+(min?" · "+min+" min":""))+"</em></div><div class='ac2-salas'>";
      ss.forEach(function(s){ var d=datos(s.id), ok=sellada(s.id), cerr=!puede(s.id);
        h+="<button class='ac2-card ac2-sala"+(d?'':' prox')+"' data-a='sala' data-v='"+s.id+"'><div class='vit' style='--c:"+s.c+"'>"+ic(s.id)+"</div><span class='pl'>SALA "+nro(s.id)+"</span>"+
          (ok?"<span class='ok'>"+ic('check')+"</span>":(cerr?"<span class='lock'>"+ic('candado')+"</span>":""))+
          "<div class='tx'><h4>"+esc(s.t)+"</h4><p>"+esc(s.d)+"</p><div class='mt'>"+(d?"<i>"+(d.piezas||[]).length+" piezas</i><i>"+minutos(s.id)+" min</i><i class='q'>Examen</i>":"<i>Muy pronto</i>")+"</div></div></button>"; });
      h+="</div></div>";
    });
    // salas especiales
    var P0=cargar(), hechos=0; for(var k in P0.g){ if(P0.g[k]) hechos++; }
    h+="<div class='ac2-head ac2-head2'><div class='ac2-kick'>Además</div><h2>Para practicar y consultar</h2></div><div class='ac2-esp'>"+
      "<button class='ac2-card ac2-espc' data-a='ir' data-v='gim'><div class='ico' style='background:#dff1e2'>"+ic('gim')+"</div><div><h4>Gimnasio de la nariz</h4><p>Ejercicios para hacer en casa con lo que tenés en la cocina y con tus perfumes, de fácil a difícil.</p><b class='n'>"+(gim||30)+" ejercicios"+(hechos?" · hiciste "+hechos:"")+"</b></div></button>"+
      "<button class='ac2-card ac2-espc' data-a='ir' data-v='exam'><div class='ico' style='background:#fbe9c6'>"+ic('examen')+"</div><div><h4>Sala de exámenes</h4><p>Contrarreloj, «adiviná la nota», verdadero o falso y el examen final con diploma para compartir.</p><b class='n'>"+(ls.length+4)+" pruebas · 1 diploma</b></div></button>"+
      "<button class='ac2-card ac2-espc' data-a='ir' data-v='biblio'><div class='ico' style='background:#e6e0f8'>"+ic('biblio')+"</div><div><h4>Biblioteca</h4><p>Glosario de la A a la Z, mitos y verdades, y preguntas de clientes ya respondidas.</p><b class='n'>"+(extra('AC2_GLOS').length||150)+" términos</b></div></button>"+
      "</div><div class='ac2-nota' id='ac2Nota'>"+textoNota()+"</div></div></div>";
    return h;
  }

  // ══ UNA SALA ══
  function perfumesCon(notas, cuantos){
    var ns=(notas||[]).map(norm).filter(Boolean); if(!ns.length) return [];
    var cand=[], ps=prods(), i, j, p, t, hits;
    for(i=0;i<ps.length;i++){ p=ps[i]; if(!p || !p.imagen_url || !p.notas || (p.stock_actual!=null && !(parseFloat(p.stock_actual)>0))) continue;
      t=' '+norm(p.notas).replace(/[^a-z0-9ñ ]+/g,' ')+' '; hits=[];
      for(j=0;j<ns.length;j++){ if(t.indexOf(' '+ns[j]+' ')>=0 || t.indexOf(' '+ns[j]+'s ')>=0) hits.push(notas[j]); }
      if(hits.length) cand.push({ p:p, n:hits.length, hits:hits }); }
    cand.sort(function(a,b){ return (b.n-a.n) || ((a.p.id*7919)%101 - (b.p.id*7919)%101); });
    var out=[], marcas={}, m;
    for(i=0;i<cand.length && out.length<cuantos;i++){ m=String(cand[i].p.nombre||'').split(' - ')[0]; if(marcas[m]) continue; marcas[m]=1; out.push(cand[i]); }
    return out;
  }
  function nombreP(p){ var n=String(p.nombre||''), i=n.indexOf(' - '); return { marca:i>0?n.slice(0,i).trim():'', nom:(i>0?n.slice(i+3):n).split('|')[0].trim() }; }
  function salaV(id){
    var s=meta(id), d=datos(id), n=nro(id), h='';
    if(!s || !d) return barra('Museo')+"<div class='ac2-wrap'><div class='ac2-vacio'><h2>Esta sala se está armando</h2><p>Muy pronto vas a poder recorrerla.</p><button class='ac2-btn' data-a='volver'>Volver al plano</button></div></div>";
    var ala=ALAS[s.ala-1], ok=sellada(id), P0=cargar(), pasos=P0.e[id]||[];
    var sig=SALAS[n] ? SALAS[n] : null;
    h+=barra("Ala "+s.ala+" · "+esc(ala.t)+" <b>› Sala "+n+"</b>", (sig && datos(sig.id) ? "<button class='ac2-pill sig' data-a='salasig' data-v='"+sig.id+"'><span>Sala "+(n+1)+"</span>"+ic('flecha')+"</button>" : ""));
    h+="<div class='ac2-pared' style='--c:"+s.c+"'><div class='ac2-wrap'><div class='ac2-cab'><div><div class='ac2-kick'>Sala "+n+" · "+esc(ala.t)+"</div><h1>"+esc(s.t)+"</h1><p>"+esc(d.intro)+"</p>"+
      "<div class='ac2-placa'><span>"+d.piezas.length+" piezas</span><span>"+minutos(id)+" min</span><span>1 ejercicio</span><span>"+(ok?"Sala sellada":"Examen para sellar")+"</span></div></div>"+
      "<div class='ac2-marco'>"+ic(id)+(ok?"<span class='ac2-sellito'>"+ic('check')+"</span>":"")+"</div></div></div></div>";
    // piezas
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-tit'><h2>Las piezas de la sala</h2><span>Leelas en orden o saltá a la que te llame.</span></div><div class='ac2-piezas'>";
    d.piezas.forEach(function(p,i){
      h+="<article class='ac2-card ac2-pz'><div class='top' style='--c:"+s.c+"'><b>"+(i+1)+"</b><div><small>"+esc(p.e)+"</small><h3>"+esc(p.t)+"</h3></div></div><div class='cu'><p>"+esc(p.x)+"</p>"+
        (p.notas&&p.notas.length?"<div class='nt'>"+p.notas.map(function(x){ return "<i>"+esc(x)+"</i>"; }).join('')+"</div>":"")+
        (p.dato?"<div class='dato'><b>Dato</b> "+esc(p.dato)+"</div>":"")+"</div></article>"; });
    h+="</div></div></div>";
    // olelo en el catálogo
    var ol=d.oler ? perfumesCon(d.oler.notas, 4) : [];
    if(ol.length){
      h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-card ac2-oler'><div class='izq'><div class='ac2-kick'>Olelo en el catálogo</div><h2>Llevalo a la nariz</h2><p>"+esc(d.oler.txt)+"</p></div><div class='ac2-ols'>";
      ol.forEach(function(o){ var np=nombreP(o.p);
        h+="<button class='ac2-ol' data-a='prod' data-v='"+o.p.id+"'><span class='f'><img loading='lazy' decoding='async' src='"+esc(o.p.imagen_url)+"' alt=''></span><span class='t'><small>"+esc(np.marca)+"</small><b>"+esc(np.nom)+"</b><em>con "+esc(o.hits.slice(0,3).join(', '))+"</em></span></button>"; });
      h+="</div></div></div></div>";
    }
    // experiencia interactiva (salas de la Academia anterior)
    if(s.extra){ h+="<div class='ac2-sec'><div class='ac2-wrap'><button class='ac2-card ac2-exp' data-a='vieja' data-v='"+s.extra[0]+"'><div class='ico'>"+ic(id)+"</div><div><div class='ac2-kick'>Sala interactiva</div><h3>"+esc(s.extra[1])+"</h3><p>Tocá para abrir la experiencia y probarlo vos.</p></div>"+ic('flecha','fl')+"</button></div></div>"; }
    // ejercicio + examen
    var ej=d.ejercicio, hechos=0; (ej.pasos||[]).forEach(function(_,i){ if(pasos.indexOf(i)>=0) hechos++; });
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-dos'><div class='ac2-card ac2-ej'><div class='ac2-kick'>Ejercicio de la sala</div><h3>"+esc(ej.t)+"</h3><div class='sub'>"+esc(ej.x)+"</div>";
    (ej.pasos||[]).forEach(function(p,i){ var on=pasos.indexOf(i)>=0; h+="<button class='ac2-paso"+(on?' h':'')+"' data-a='paso' data-v='"+i+"'><b>"+(on?ic('check'):(i+1))+"</b><span>"+esc(p)+"</span></button>"; });
    if(ej.tip) h+="<div class='tip'><b>Consejo</b> "+esc(ej.tip)+"</div>";
    h+="<div class='pie'>"+(hechos===(ej.pasos||[]).length?"Ejercicio hecho":"Tocá cada paso cuando lo hagas ("+hechos+" de "+(ej.pasos||[]).length+")")+"</div></div>";
    var mejor=P0.s[id] ? P0.s[id].n : null;
    h+="<div class='ac2-card ac2-ex'><div class='ac2-kick'>Examen de la sala</div><h3>"+(ok?"Sala sellada":"Sellá tu pasaporte")+"</h3><div class='sub'>"+N_SALA+" preguntas sobre lo que viste. Con "+PASA_SALA+" bien, te llevás el sello."+(mejor!=null?" Tu mejor nota: <b>"+mejor+" de "+N_SALA+"</b>.":"")+"</div>"+
      "<div class='ac2-selloG"+(ok?' ok':'')+"' style='--c:"+s.c+"'>"+ic(id)+"<span>SALA "+n+"</span></div>"+
      "<button class='ac2-btn' data-a='quiz' data-v='sala:"+id+"'>"+(ok?"Rendir de nuevo":"Rendir el examen")+" "+ic('flecha')+"</button></div></div></div></div>";
    // sabías que
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-card ac2-sab'><div class='ico'>"+ic('recomendar')+"</div><div><h4>Para contarle a un cliente</h4><p>"+esc(d.sabias)+"</p></div></div>";
    h+="<div class='ac2-fin'>"+(sig && datos(sig.id) ? "<button class='ac2-btn b2' data-a='salasig' data-v='"+sig.id+"'>Seguir a la Sala "+(n+1)+": "+esc(sig.t)+" "+ic('flecha')+"</button>" : "")+"<button class='ac2-btn b2' data-a='volver'>Volver al plano</button></div></div></div>";
    return h;
  }

  // ══ PRUEBAS ══
  function prep(q){ var idx=mezclar([0,1,2,3].slice(0,q.o.length)); return { p:q.p, o:idx.map(function(k){ return q.o[k]; }), ok:idx.indexOf(q.ok), x:q.x }; }
  function iniciar(tipo, id){
    var pool, q={ tipo:tipo, id:id||null, i:0, bien:0, resp:null, fin:false, pasa:null, limite:0, t0:Date.now() };
    if(tipo==='sala'){ var d=datos(id); if(!d) return; q.titulo='Examen · Sala '+nro(id); q.sub=meta(id).t; q.pregs=mezclar(d.quiz).slice(0,N_SALA).map(prep); q.pasa=PASA_SALA; }
    else if(tipo==='final'){ pool=todasLasPreguntas(); q.titulo='Examen final'; q.sub='Todo el museo'; q.pregs=mezclar(pool).slice(0,N_FINAL).map(prep); q.pasa=PASA_FINAL; }
    else if(tipo==='crono'){ pool=todasLasPreguntas(); q.titulo='Contrarreloj'; q.sub='Todas las que puedas en 60 segundos'; q.pregs=mezclar(pool).map(prep); q.limite=60; }
    else if(tipo==='adiv'){ q.titulo='Adiviná la nota'; q.sub='Leé la pista y elegí'; q.pregs=mezclar(extra('AC2_ADIV')).slice(0,10).map(function(a){ var o=mezclar(a.o); return { p:a.pista, o:o, ok:o.indexOf(a.ok), x:'Era '+a.ok+'.' }; }); }
    else if(tipo==='vf'){ q.titulo='¿Verdadero o falso?'; q.sub='Lo que se dice por ahí'; q.pregs=mezclar(extra('AC2_MITOS')).slice(0,12).map(function(m){ return { p:m.m, o:['Verdadero','Falso'], ok:m.v?0:1, x:m.x }; }); }
    if(!q.pregs || !q.pregs.length){ aviso('Esta prueba todavía no está lista'); return; }
    parar(); Q=q; ir('quiz', null, V.v==='quiz');
    if(q.limite){ TMR=setInterval(function(){ if(!Q || Q.fin){ parar(); return; } var r=Q.limite-(Date.now()-Q.t0)/1000;
      if(r<=0){ terminar(); pintar(); return; } var e=document.getElementById('ac2Tmr'); if(e) e.textContent=Math.ceil(r)+' s'; var b=document.getElementById('ac2TmrB'); if(b) b.style.width=Math.max(0,r/Q.limite*100)+'%'; }, 200); }
  }
  function responder(i){ if(!Q || Q.fin || Q.resp!=null) return; Q.resp=i; if(i===Q.pregs[Q.i].ok) Q.bien++;
    if(Q.limite){ pintar(true); setTimeout(function(){ if(Q && !Q.fin) siguiente(); }, 420); } else pintar(true); }
  function siguiente(){ if(!Q || Q.fin) return; Q.i++; Q.resp=null; if(Q.i>=Q.pregs.length) terminar(); pintar(true); if(OV) OV.scrollTop=0; }
  function terminar(){ if(!Q || Q.fin) return; Q.fin=true; parar(); var P0=cargar(); Q.antes=sellos();
    if(Q.tipo==='sala'){ Q.paso=Q.bien>=Q.pasa; if(Q.paso){ Q.nuevo=!P0.s[Q.id]; if(!P0.s[Q.id] || P0.s[Q.id].n<Q.bien) P0.s[Q.id]={ n:Q.bien, f:hoy() }; } }
    else if(Q.tipo==='final'){ Q.paso=Q.bien>=Q.pasa; if(Q.paso && (!P0.fin || P0.fin.n<Q.bien)) P0.fin={ n:Q.bien, f:(P0.fin&&P0.fin.f)||hoy() }; }
    else { Q.record=!(P0.r[Q.tipo]>=Q.bien); if(Q.record) P0.r[Q.tipo]=Q.bien; }
    guardar(); }
  function quizV(){
    if(!Q) return barra('Sala de exámenes')+"<div class='ac2-wrap'><div class='ac2-vacio'><button class='ac2-btn' data-a='volver'>Volver</button></div></div>";
    var h=barra(esc(Q.titulo)+(Q.sub?" <b>› "+esc(Q.sub)+"</b>":""));
    if(Q.fin) return h+resultado();
    var p=Q.pregs[Q.i], tot=Q.limite?null:Q.pregs.length, L='ABCD';
    h+="<div class='ac2-wrap ac2-qz'><div class='ac2-qtop'>"+(tot?"<span>Pregunta "+(Q.i+1)+" de "+tot+"</span><div class='ac2-barra'><i style='width:"+Math.round(Q.i/tot*100)+"%'></i></div>":"<span>Llevás "+Q.bien+" bien</span><div class='ac2-barra tm'><i id='ac2TmrB' style='width:"+Math.max(0,(Q.limite-(Date.now()-Q.t0)/1000)/Q.limite*100)+"%'></i></div><b id='ac2Tmr'>"+Math.ceil(Math.max(0,Q.limite-(Date.now()-Q.t0)/1000))+" s</b>")+"</div>"+
      "<div class='ac2-card ac2-preg'><div class='p'>"+esc(p.p)+"</div>";
    p.o.forEach(function(o,i){ var cls=''; if(Q.resp!=null){ if(i===p.ok) cls=' ok'; else if(i===Q.resp) cls=' mal'; else cls=' no'; }
      h+="<button class='ac2-op"+cls+"' data-a='resp' data-v='"+i+"'"+(Q.resp!=null?" disabled":"")+"><b>"+(Q.resp!=null && i===p.ok?ic('check'):(Q.resp!=null && i===Q.resp?ic('cruz'):L.charAt(i)))+"</b><span>"+esc(o)+"</span></button>"; });
    if(Q.resp!=null && !Q.limite){ h+="<div class='ac2-expl "+(Q.resp===p.ok?'ok':'mal')+"'><b>"+(Q.resp===p.ok?'Correcto.':'No era esa.')+"</b> "+esc(p.x)+"</div><button class='ac2-btn' data-a='sig'>"+(Q.i+1>=Q.pregs.length?'Ver el resultado':'Siguiente')+" "+ic('flecha')+"</button>"; }
    return h+"</div></div>";
  }
  function resultado(){
    var h="<div class='ac2-wrap ac2-qz'><div class='ac2-card ac2-res'>", P0=cargar();
    if(Q.tipo==='sala'){ var s=meta(Q.id), n=nro(Q.id), sig=SALAS[n];
      h+="<div class='ac2-selloG"+(Q.paso?' ok est':'')+"' style='--c:"+s.c+"'>"+ic(Q.id)+"<span>SALA "+n+"</span></div><h2>"+(Q.paso?(Q.nuevo?"Sala sellada":"Aprobaste de nuevo"):"Casi")+"</h2><p class='nota'>"+Q.bien+" de "+Q.pregs.length+" bien</p>"+
        "<p>"+(Q.paso?(Q.nuevo?"Sumaste el sello de «"+esc(s.t)+"» a tu pasaporte. Llevás "+sellos()+" de "+SALAS.length+".":"Ya tenías el sello; quedó tu mejor nota.")
              :"Necesitás "+Q.pasa+" bien para el sello. Dale otra vuelta a la sala y probá de nuevo: las preguntas cambian.")+"</p>";
      var niv=nivel(); if(Q.paso && Q.nuevo){ for(var i=0;i<NIVELES.length;i++){ if(NIVELES[i][0]===niv.n && niv.n>0){ h+="<div class='ac2-sube'>Subiste de nivel: <b>"+esc(niv.nombre)+"</b></div>"; } } }
      h+="<div class='ac2-cta'>"+(Q.paso && sig && datos(sig.id) ? "<button class='ac2-btn' data-a='salasig2' data-v='"+sig.id+"'>Ir a la Sala "+(n+1)+" "+ic('flecha')+"</button>" : "")+
        "<button class='ac2-btn b2' data-a='quiz' data-v='sala:"+Q.id+"'>"+(Q.paso?"Rendir otra vez":"Probar de nuevo")+"</button><button class='ac2-btn b2' data-a='volver'>Volver a la sala</button></div>";
    } else if(Q.tipo==='final'){
      h+="<div class='ac2-selloG"+(Q.paso?' ok est':'')+"' style='--c:#fbe9c6'>"+ic('diploma')+"<span>FINAL</span></div><h2>"+(Q.paso?"Aprobaste el examen final":"Te faltó poco")+"</h2><p class='nota'>"+Q.bien+" de "+Q.pregs.length+" bien</p>"+
        "<p>"+(Q.paso?"Ya podés retirar tu diploma de la Academia Belle.":"Se aprueba con "+Q.pasa+". Repasá las salas donde dudaste y volvé a rendir.")+"</p>"+
        "<div class='ac2-cta'>"+(Q.paso?"<button class='ac2-btn' data-a='diploma'>Ver mi diploma "+ic('flecha')+"</button>":"<button class='ac2-btn' data-a='quiz' data-v='final'>Rendir de nuevo</button>")+"<button class='ac2-btn b2' data-a='volver'>Volver</button></div>";
    } else {
      var tot=Q.limite?Q.i+(Q.resp!=null?1:0):Q.pregs.length;
      h+="<div class='ac2-selloG ok' style='--c:#dff1e2'>"+ic(Q.tipo)+"<span>"+Q.bien+"</span></div><h2>"+(Q.limite?"Se acabó el tiempo":"Terminaste")+"</h2><p class='nota'>"+Q.bien+" bien"+(Q.limite?"":" de "+tot)+"</p>"+
        "<p>"+(Q.record?"Es tu mejor marca hasta ahora.":"Tu mejor marca es "+(P0.r[Q.tipo]||0)+".")+"</p>"+
        "<div class='ac2-cta'><button class='ac2-btn' data-a='quiz' data-v='"+Q.tipo+"'>Jugar de nuevo</button><button class='ac2-btn b2' data-a='volver'>Volver</button></div>";
    }
    return h+"</div></div>";
  }

  // ══ SALA DE EXÁMENES ══
  function examV(){
    var P0=cargar(), n=sellos(), abre=n>=ABRE_FINAL, h=barra('Sala de exámenes');
    h+="<div class='ac2-pared' style='--c:#fbe9c6'><div class='ac2-wrap'><div class='ac2-cab'><div><div class='ac2-kick'>Sala de exámenes</div><h1>Poné a prueba lo que sabés</h1><p>Cuatro juegos para practicar y el examen final, que te da el diploma de la Academia.</p></div><div class='ac2-marco'>"+ic('examen')+"</div></div></div></div>";
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-juegos'>";
    [['crono','Contrarreloj','Todas las preguntas que puedas en 60 segundos.','#d9ecf8'],['adiv','Adiviná la nota','Te damos una pista de a qué huele y vos decís qué nota es.','#fbe9c6'],['vf','¿Verdadero o falso?','Las cosas que se dicen sobre perfumes: ¿son ciertas?','#dff1e2']].forEach(function(j){
      h+="<button class='ac2-card ac2-juego' data-a='quiz' data-v='"+j[0]+"'><div class='ico' style='background:"+j[3]+"'>"+ic(j[0])+"</div><h4>"+j[1]+"</h4><p>"+j[2]+"</p><b class='n'>"+(P0.r[j[0]]!=null?"Tu mejor marca: "+P0.r[j[0]]:"Jugar")+"</b></button>"; });
    h+="<button class='ac2-card ac2-juego fin"+(abre?'':' cerr')+"' data-a='quiz' data-v='final'><div class='ico' style='background:#fbdfe5'>"+ic('diploma')+"</div><h4>Examen final</h4><p>"+N_FINAL+" preguntas de todo el museo. Con "+PASA_FINAL+" bien te llevás el diploma.</p><b class='n'>"+(P0.fin?"Aprobado con "+P0.fin.n+" · ver diploma abajo":(abre?"Rendir":"Se abre con "+ABRE_FINAL+" salas selladas (llevás "+n+")"))+"</b></button></div>";
    if(P0.fin) h+="<div class='ac2-fin'><button class='ac2-btn' data-a='diploma'>Ver mi diploma "+ic('flecha')+"</button></div>";
    h+="<div class='ac2-tit'><h2>Un examen por sala</h2><span>"+n+" de "+SALAS.length+" aprobados</span></div><div class='ac2-lista'>";
    SALAS.forEach(function(s,i){ var d=datos(s.id), st=P0.s[s.id];
      h+="<button class='ac2-fila"+(st?' ok':'')+"' data-a='"+(d?'quiz':'nada')+"' data-v='sala:"+s.id+"'><span class='nn'>"+(i+1)+"</span><span class='ii'>"+ic(s.id)+"</span><span class='tt'>"+esc(s.t)+"</span><span class='ee'>"+(st?"Sellada · "+st.n+" de "+N_SALA:(d?"Rendir":"Muy pronto"))+"</span></button>"; });
    return h+"</div></div></div>";
  }

  // ══ GIMNASIO ══
  function gimV(){
    var g=extra('AC2_GIM'), P0=cargar(), hechos=0, h=barra('Gimnasio de la nariz'); g.forEach(function(_,i){ if(P0.g[i]) hechos++; });
    h+="<div class='ac2-pared' style='--c:#dff1e2'><div class='ac2-wrap'><div class='ac2-cab'><div><div class='ac2-kick'>Gimnasio de la nariz</div><h1>El olfato se entrena</h1><p>Como un músculo: con poco tiempo y cosas que ya tenés en casa. Hacé uno por día y vas a empezar a reconocer notas que antes no notabas.</p>"+
      "<div class='ac2-placa'><span>"+g.length+" ejercicios</span><span>Hiciste "+hechos+"</span></div></div><div class='ac2-marco'>"+ic('gim')+"</div></div></div></div>";
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-filtros'>";
    ['Todos','Fácil','Medio','Difícil'].forEach(function(f){ h+="<button class='ac2-chip"+(GF===f?' on':'')+"' data-a='gimf' data-v='"+f+"'>"+f+"</button>"; });
    h+="</div><div class='ac2-gims'>";
    g.forEach(function(e,i){ if(GF!=='Todos' && e.nivel!==GF) return; var on=!!P0.g[i];
      h+="<details class='ac2-card ac2-gim"+(on?' h':'')+"'><summary><b class='nv n"+(e.nivel==='Fácil'?1:(e.nivel==='Medio'?2:3))+"'>"+esc(e.nivel)+"</b><span class='tt'>"+esc(e.t)+"</span><span class='mm'>"+e.min+" min</span>"+(on?"<span class='hc'>"+ic('check')+"</span>":"")+"</summary><div class='cu'>"+
        "<div class='mat'><b>Necesitás</b> "+esc(e.mat)+"</div><ol>"+e.pasos.map(function(p){ return "<li>"+esc(p)+"</li>"; }).join('')+"</ol><div class='que'><b>Qué entrenás</b> "+esc(e.que)+"</div>"+
        "<button class='ac2-btn"+(on?' b2':'')+"' data-a='gimok' data-v='"+i+"'>"+(on?"Marcar como pendiente":"Listo, lo hice")+"</button></div></details>"; });
    if(!g.length) h+="<div class='ac2-vacio'><p>El gimnasio se está armando.</p></div>";
    return h+"</div></div></div>";
  }

  // ══ BIBLIOTECA ══
  function biblioV(){
    var gl=extra('AC2_GLOS'), mi=extra('AC2_MITOS'), pr=extra('AC2_PREG'), h=barra('Biblioteca');
    h+="<div class='ac2-pared' style='--c:#e6e0f8'><div class='ac2-wrap'><div class='ac2-cab'><div><div class='ac2-kick'>Biblioteca</div><h1>Para consultar cuando quieras</h1><p>Las palabras del mundo del perfume, lo que es cierto y lo que no, y respuestas listas para las preguntas de siempre.</p></div><div class='ac2-marco'>"+ic('biblio')+"</div></div></div></div>";
    h+="<div class='ac2-sec'><div class='ac2-wrap'><div class='ac2-filtros'>";
    [['glos','Glosario ('+gl.length+')'],['mitos','Mitos y verdades ('+mi.length+')'],['preg','Preguntas de clientes ('+pr.length+')']].forEach(function(t){ h+="<button class='ac2-chip"+(BT===t[0]?' on':'')+"' data-a='tab' data-v='"+t[0]+"'>"+t[1]+"</button>"; });
    h+="</div>";
    if(BT==='glos'){
      h+="<input class='ac2-busca' id='ac2Busca' type='search' placeholder='Buscá una palabra: sillage, oud, fijador…' autocomplete='off'><div class='ac2-glos' id='ac2Glos'>";
      var letra='';
      gl.forEach(function(g){ var l=norm(g.t).charAt(0).toUpperCase(); if(l!==letra){ letra=l; h+="<div class='ac2-letra' data-l='1'>"+esc(l)+"</div>"; }
        h+="<div class='ac2-term' data-k='"+esc(norm(g.t+' '+g.d))+"'><b>"+esc(g.t)+"</b><span>"+esc(g.d)+"</span></div>"; });
      h+="</div><div class='ac2-vacio' id='ac2SinRes' style='display:none'><p>No encontramos esa palabra. Probá con otra.</p></div>";
    } else if(BT==='mitos'){
      h+="<div class='ac2-mitos'>";
      mi.forEach(function(m,i){ h+="<div class='ac2-card ac2-mito' data-i='"+i+"'><p class='m'>«"+esc(m.m)+"»</p><div class='bt'><button class='ac2-chip' data-a='mito' data-v='"+i+":1'>Verdadero</button><button class='ac2-chip' data-a='mito' data-v='"+i+":0'>Falso</button></div><div class='r'></div></div>"; });
      h+="</div>";
    } else {
      h+="<div class='ac2-pregs'>";
      pr.forEach(function(q){ h+="<details class='ac2-card ac2-pq'><summary><span>"+esc(q.p)+"</span><i>+</i></summary><div class='r'>"+esc(q.r)+"</div></details>"; });
      h+="</div>";
    }
    return h+"</div></div>";
  }

  // ══ DIPLOMA ══
  function nombreCliente(){ var c=cli(); if(!c) return ''; var n=((c.nombre||'')+' '+(c.apellido||'')).replace(/\s+/g,' ').trim(); return n || ''; }
  function diplomaV(){
    var P0=cargar(), h=barra('Diploma');
    if(!P0.fin) return h+"<div class='ac2-wrap'><div class='ac2-vacio'><h2>Todavía no tenés el diploma</h2><p>Se entrega al aprobar el examen final.</p><button class='ac2-btn' data-a='volver'>Volver</button></div></div>";
    return h+"<div class='ac2-wrap ac2-dipl'><canvas id='ac2Dip' width='1600' height='1130'></canvas><div class='ac2-cta'><button class='ac2-btn' data-a='dipbajar'>Descargar</button><button class='ac2-btn b2' data-a='dipcomp'>Compartir</button></div></div>";
  }
  function dibujarDiploma(){
    var cv=document.getElementById('ac2Dip'); if(!cv) return; var P0=cargar(), x=cv.getContext('2d'), W=1600, H=1130, nom=nombreCliente()||'Alumno de la Academia', niv=nivel();
    function hacer(){
      x.fillStyle='#fbf3e2'; x.fillRect(0,0,W,H);
      x.strokeStyle='#2b3350'; x.lineWidth=10; x.strokeRect(34,34,W-68,H-68); x.lineWidth=3; x.strokeRect(58,58,W-116,H-116);
      x.fillStyle='#e8b86d'; [[58,58],[W-58,58],[58,H-58],[W-58,H-58]].forEach(function(p){ x.beginPath(); x.arc(p[0],p[1],20,0,7); x.fill(); x.lineWidth=3; x.stroke(); });
      x.textAlign='center'; x.fillStyle='#b8863a'; x.font="800 26px 'DM Sans',sans-serif"; try{ x.letterSpacing='10px'; }catch(e){}
      x.fillText('ACADEMIA BELLE · MUSEO Y ESCUELA DEL PERFUME', W/2, 170); try{ x.letterSpacing='0px'; }catch(e){}
      x.fillStyle='#241a0c'; x.font="800 92px 'Unbounded','DM Sans',sans-serif"; x.fillText('Diploma', W/2, 300);
      x.fillStyle='#3f4760'; x.font="500 34px 'DM Sans',sans-serif"; x.fillText('Se otorga a', W/2, 390);
      var t=120; x.font="italic 700 "+t+"px 'Playfair Display',serif"; while(x.measureText(nom).width>W-320 && t>50){ t-=6; x.font="italic 700 "+t+"px 'Playfair Display',serif"; }
      x.fillStyle='#b8863a'; x.fillText(nom, W/2, 530);
      x.strokeStyle='#2b3350'; x.lineWidth=3; x.beginPath(); x.moveTo(W/2-420,575); x.lineTo(W/2+420,575); x.stroke();
      x.fillStyle='#3f4760'; x.font="500 34px 'DM Sans',sans-serif";
      x.fillText('por recorrer el museo y aprobar el examen final', W/2, 650);
      x.fillText('con '+P0.fin.n+' de '+N_FINAL+' respuestas correctas.', W/2, 700);
      x.fillStyle='#241a0c'; x.font="800 40px 'Unbounded','DM Sans',sans-serif"; x.fillText('Nivel: '+niv.nombre, W/2, 800);
      x.fillStyle='#3f4760'; x.font="600 28px 'DM Sans',sans-serif"; x.fillText(fechaLinda(P0.fin.f)+' · '+niv.n+' de '+SALAS.length+' salas selladas', W/2, 860);
      // sello
      x.save(); x.translate(W-290,H-270); x.rotate(-0.2); x.strokeStyle='#7a2a3a'; x.fillStyle='#7a2a3a'; x.lineWidth=6; x.beginPath(); x.arc(0,0,110,0,7); x.stroke(); x.lineWidth=2.5; x.beginPath(); x.arc(0,0,94,0,7); x.stroke();
      x.font="800 20px 'DM Sans',sans-serif"; x.fillText('ACADEMIA', 0, -40); x.font="800 76px 'Playfair Display',serif"; x.fillText('B', 0, 26); x.font="800 20px 'DM Sans',sans-serif"; x.fillText('APROBADO', 0, 62); x.restore();
      x.textAlign='left'; x.fillStyle='#241a0c'; x.font="800 34px 'Unbounded','DM Sans',sans-serif"; x.fillText('Distribuidora Belle', 130, H-170);
      x.fillStyle='#3f4760'; x.font="500 26px 'DM Sans',sans-serif"; x.fillText('distribuidorabelle.com', 130, H-130);
    }
    hacer(); try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(hacer); }catch(e){}
  }
  function diplomaArchivo(cb){ var cv=document.getElementById('ac2Dip'); if(!cv) return; try{ cv.toBlob(function(b){ cb(b); }, 'image/png'); }catch(e){ cb(null); } }
  function bajarDiploma(){ diplomaArchivo(function(b){ if(!b){ aviso('No se pudo armar la imagen'); return; } var u=URL.createObjectURL(b), a=document.createElement('a'); a.href=u; a.download='diploma-academia-belle.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ try{ document.body.removeChild(a); URL.revokeObjectURL(u); }catch(e){} }, 500); }); }
  function compartirDiploma(){ diplomaArchivo(function(b){ try{ var f=b && new File([b],'diploma-academia-belle.png',{type:'image/png'});
      if(f && navigator.canShare && navigator.canShare({files:[f]})){ navigator.share({ files:[f], title:'Mi diploma de la Academia Belle', text:'Terminé la Academia Belle, el museo y escuela del perfume.' }).catch(function(){}); return; } }catch(e){}
    bajarDiploma(); }); }

  // ══ dibujar y escuchar ══
  function pintar(soloCuerpo){
    if(!OV) return; if(V.v!=='quiz') parar();
    if(V.v==='vieja'){ try{ _acState.sec=V.id; _acRender(); }catch(e){ atrasInterno(); } return; }
    var h = V.v==='sala' ? salaV(V.id) : V.v==='quiz' ? quizV() : V.v==='exam' ? examV() : V.v==='gim' ? gimV() : V.v==='biblio' ? biblioV() : V.v==='diploma' ? diplomaV() : hall();
    OV.innerHTML="<div class='ac2 v-"+V.v+"'>"+h+"</div>";
    if(V.v==='diploma') dibujarDiploma();
  }
  function entrarSala(id, mismo){
    if(!datos(id)){ aviso('Esa sala se abre muy pronto'); return; }
    if(!puede(id)){ aviso('Creá tu cuenta gratis para recorrer todo el museo'); setTimeout(pedirCuenta, 700); return; }
    ir('sala', id, !!mismo);
  }
  function clic(e){
    var t=e.target; while(t && t!==OV && !(t.getAttribute && t.getAttribute('data-a'))) t=t.parentNode;
    if(!t || t===OV) return; var a=t.getAttribute('data-a'), v=t.getAttribute('data-v')||'', P0=cargar(), i;
    if(a==='cerrar'){ try{ cerrarAcademia(); }catch(x){} }
    else if(a==='volver') volver();
    else if(a==='cuenta') pedirCuenta();
    else if(a==='sala') entrarSala(v);
    else if(a==='salasig') entrarSala(v, true);
    else if(a==='salasig2'){ if(!datos(v) || !puede(v)){ entrarSala(v, true); return; } Q=null; parar(); V={ v:'sala', id:v }; pintar(); OV.scrollTop=0; }
    else if(a==='ir'){ if(!logueado()){ aviso('Creá tu cuenta gratis para entrar'); setTimeout(pedirCuenta, 700); return; } ir(v, null); }
    else if(a==='vieja') ir('vieja', v);
    else if(a==='prod'){ try{ _acVerProd(parseInt(v,10)); }catch(x){} }
    else if(a==='paso'){ i=parseInt(v,10); var arr=P0.e[V.id]||[], k=arr.indexOf(i); if(k>=0) arr.splice(k,1); else arr.push(i); P0.e[V.id]=arr; guardar(); var y=OV.scrollTop; pintar(); OV.scrollTop=y; }
    else if(a==='quiz'){ var p=v.split(':'); if(!logueado() && !(p[0]==='sala' && p[1]===LIBRE)){ aviso('Creá tu cuenta gratis para rendir'); setTimeout(pedirCuenta, 700); return; }
      if(p[0]==='final' && sellos()<ABRE_FINAL && !P0.fin){ aviso('El examen final se abre con '+ABRE_FINAL+' salas selladas'); return; } iniciar(p[0], p[1]); }
    else if(a==='resp') responder(parseInt(v,10));
    else if(a==='sig') siguiente();
    else if(a==='diploma'){ if(V.v==='quiz'){ Q=null; V={ v:'diploma', id:null }; pintar(); OV.scrollTop=0; } else ir('diploma', null); }
    else if(a==='dipbajar') bajarDiploma();
    else if(a==='dipcomp') compartirDiploma();
    else if(a==='gimf'){ GF=v; pintar(); }
    else if(a==='gimok'){ i=parseInt(v,10); P0.g[i]=P0.g[i]?0:1; guardar(); var y2=OV.scrollTop; pintar(); OV.scrollTop=y2; }
    else if(a==='tab'){ BT=v; pintar(); }
    else if(a==='mito'){ var pm=v.split(':'), m=extra('AC2_MITOS')[+pm[0]], c=t.parentNode.parentNode; if(!m || !c) return; var bien=(pm[1]==='1')===!!m.v;
      c.className='ac2-card ac2-mito '+(m.v?'v':'f'); c.querySelector('.bt').innerHTML="<span class='ver'>"+(m.v?'Verdadero':'Falso')+"</span><span class='ac'>"+(bien?'Acertaste':'No era')+"</span>"; c.querySelector('.r').textContent=m.x; }
  }
  function escribe(e){ var t=e.target; if(!t || t.id!=='ac2Busca') return; var q=norm(t.value).trim(), ts=OV.querySelectorAll('.ac2-term'), n=0, i;
    for(i=0;i<ts.length;i++){ var ok=!q || ts[i].getAttribute('data-k').indexOf(q)>=0; ts[i].style.display=ok?'':'none'; if(ok) n++; }
    var ls=OV.querySelectorAll('.ac2-letra'); for(i=0;i<ls.length;i++) ls[i].style.display=q?'none':'';
    var s=document.getElementById('ac2SinRes'); if(s) s.style.display=n?'none':''; }

  function render(ov){
    if(OV!==ov){ OV=ov; ov.addEventListener('click', clic); ov.addEventListener('input', escribe); }
    P=null; cargar(); traer();  // se relee el avance cada vez que se abre: lo de este aparato y, con cuenta, lo de la base
    V={ v:'hall', id:null }; PILA=[]; Q=null; parar(); pintar();
  }
  window.AC2 = { render:render, alCerrar:alCerrar, volver:volver, estado:function(){ return { v:V.v, id:V.id, pila:PILA.length, sellos:sellos(), q:Q?{ tipo:Q.tipo, i:Q.i, bien:Q.bien, fin:Q.fin, ok:Q.pregs&&Q.pregs[Q.i]?Q.pregs[Q.i].ok:null }:null }; } };
})();
