/* ══ Cookies y política de privacidad (2026-12-28, pedido de Ger) ══
   1) Cartel flotante abajo la primera vez que se entra (texto de Ger) con Rechazar (gris) y He leído y acepto (dorado).
   2) Ventana con el contrato (legal/politica.md): se abre desde el cartel y desde el pie de la web
      ("Políticas de privacidad", al lado de Defensa del Consumidor).
   3) Páginas sueltas /privacidad/ y /condiciones/ (window._LG_SIN_CARTEL + LG.hoja(archivo, contenedor)).
   La elección se guarda en el aparato (localStorage belle_cookies) con la versión del texto.
   En la prueba (window._LG_PRUEBA) el cartel sale siempre, aunque ya se haya elegido. */
(function(){
  if(window.LG) return;
  var VERSION='1.0', CLAVE='belle_cookies', TEXTO='legal/politica.md';
  var PRUEBA=!!window._LG_PRUEBA;
  var $=function(s,r){ return (r||document).querySelector(s); };
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function leer(){ try{ var o=JSON.parse(localStorage.getItem(CLAVE)||'null'); return (o && o.v===VERSION)?o:null; }catch(e){ return null; } }
  function guardar(eleccion){
    try{ localStorage.setItem(CLAVE, JSON.stringify({eleccion:eleccion, v:VERSION, t:new Date().toISOString()})); }catch(e){}
    // Estadísticas: solo con "Aceptar" (modo de consentimiento de Google)
    try{ var v=eleccion==='aceptar'?'granted':'denied'; if(typeof window.gtag==='function') window.gtag('consent','update',{analytics_storage:v, ad_storage:v, ad_user_data:v, ad_personalization:v}); }catch(e){}
  }

  // ── texto: markdown simple → HTML (solo lo que usa el archivo) ──
  function enLinea(t){
    t=esc(t);
    t=t.replace(/`([^`]+)`/g,'<code>$1</code>');
    t=t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
    t=t.replace(/(https?:\/\/[^\s<)]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
    return t;
  }
  function md(src){
    var L=src.replace(/\r/g,'').split('\n'), h='', par=[], lista=false, tabla=null, idx=0;
    function cierraPar(){ if(par.length){ h+='<p>'+enLinea(par.join(' '))+'</p>'; par=[]; } }
    function cierraLista(){ if(lista){ h+='</ul>'; lista=false; } }
    function cierraTabla(){ if(tabla){ var cab=tabla[0];
      tabla.slice(1).forEach(function(r){ var t='<p><strong>'+enLinea(r[0].replace(/\*\*/g,''))+'.</strong> ';
        for(var i=1;i<r.length;i++) t+=enLinea(cab[i].replace(/\*\*/g,''))+': '+enLinea(r[i])+(i<r.length-1?'. ':'.');
        h+=t.replace(/\?\:/g,'?')+'</p>'; }); tabla=null; } }
    function cierra(){ cierraPar(); cierraLista(); cierraTabla(); }
    L.forEach(function(l){
      var s=l.trim(), m;
      if(!s){ cierra(); return; }
      if(/^\|/.test(s)){ cierraPar(); cierraLista(); if(/^\|[\s:|-]+\|$/.test(s)) return;
        var c=s.replace(/^\||\|$/g,'').split('|').map(function(x){return x.trim();}); (tabla=tabla||[]).push(c); return; }
      cierraTabla();
      if(s==='---'){ cierra(); h+='<hr>'; return; }
      if((m=s.match(/^(#{2,3})\s+(.*)$/))){ cierra(); var n=m[1].length; idx++;
        h+='<h'+n+'>'+enLinea(m[2])+'</h'+n+'>'; return; }
      if((m=s.match(/^- (.*)$/))){ cierraPar(); if(!lista){ h+='<ul>'; lista=true; } h+='<li>'+enLinea(m[1])+'</li>'; return; }
      if(/^\*\*Última actualización/.test(s)){ cierra(); h+='<p class="lg-fecha">'+enLinea(s.replace(/\*\*/g,''))+'</p>'; return; }
      if(/^\*\(/.test(s)){ cierra(); return; }
      if((m=s.match(/^(\d+)\. (.*)$/))){ cierra(); h+='<p>'+m[1]+'. '+enLinea(m[2])+'</p>'; return; }
      if(lista && /^\s{2,}\S/.test(l)){ h=h.replace(/<\/li>$/,' '+enLinea(s)+'</li>'); return; }
      cierraLista(); par.push(s);
    });
    cierra(); return h;
  }
  var _html={};
  function traerTexto(archivo){
    if(_html[archivo]) return Promise.resolve(_html[archivo]);
    return fetch(archivo+'?v='+VERSION,{cache:'no-cache'}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); }).then(function(t){
      return (_html[archivo]=md(t));
    });
  }
  var DOCS={politica:{archivo:TEXTO, titulo:'Política de privacidad y cookies'}, condiciones:{archivo:'legal/condiciones.md', titulo:'Términos y condiciones'}};

  // ── ventana con el texto completo ──
  function cerrarModal(){
    var m=document.getElementById('lgModal'); if(!m) return;
    m.remove(); document.body.style.overflow=window._lgOv||'';
    try{ if(typeof _catModalBackDesregistrar==='function') _catModalBackDesregistrar('lgModal'); }catch(e){}
  }
  function abrirModal(cual){
    if(document.getElementById('lgModal')) return;
    var D=DOCS[cual]||DOCS.politica;
    var m=document.createElement('div'); m.id='lgModal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label',D.titulo);
    m.innerHTML='<div class="lg-hoja">'+
      '<div class="lg-cab"><b>'+D.titulo+'</b><button type="button" class="lg-x" aria-label="Cerrar">✕</button></div>'+
      '<div class="lg-cuerpo" tabindex="0"><p>Cargando…</p></div>'+
      '<div class="lg-pie"><button type="button" class="lg-ok">Cerrar</button></div></div>';
    document.body.appendChild(m);
    window._lgOv=document.body.style.overflow; document.body.style.overflow='hidden';
    try{ if(typeof _catModalBackRegistrar==='function') _catModalBackRegistrar('lgModal', cerrarModal); }catch(e){}
    m.addEventListener('click', function(e){ if(e.target===m) cerrarModal(); });
    $('.lg-x',m).onclick=cerrarModal; $('.lg-ok',m).onclick=cerrarModal;
    var cu=$('.lg-cuerpo',m);
    traerTexto(D.archivo).then(function(h){ cu.innerHTML=h; }).catch(function(){ cu.innerHTML='<p>No se pudo cargar el texto. Probá de nuevo en un rato.</p>'; });
  }

  // ── cartel de la primera vez ──
  function cerrarCartel(){ var c=document.getElementById('lgCartel'); if(!c) return; c.classList.remove('lg-on'); c.classList.add('lg-fuera'); setTimeout(function(){ if(c.parentNode) c.remove(); },450); }
  function cartel(){
    if(document.getElementById('lgCartel')) return;
    var c=document.createElement('div'); c.id='lgCartel'; c.setAttribute('role','dialog'); c.setAttribute('aria-label','Cookies y política de privacidad');
    c.innerHTML='<p>Utilizamos cookies propias y de terceros para mejorar su experiencia de navegación, personalizar contenido y anuncios, analizar el tráfico del sitio y entender de dónde provienen nuestros visitantes. Al navegar por nuestro sitio web, usted acepta este uso.</p>'+
      '<p class="lg-leer">Leer <button type="button" class="lg-link">Políticas de Privacidad y Cookies</button></p>'+
      '<div class="lg-bts"><button type="button" class="lg-bt lg-no">Rechazar</button><button type="button" class="lg-bt lg-si">He leído y acepto</button></div>';
    document.body.appendChild(c);
    $('.lg-link',c).addEventListener('click', function(e){ e.preventDefault(); abrirModal('politica'); });
    $('.lg-si',c).addEventListener('click', function(){ guardar('aceptar'); cerrarCartel(); });
    $('.lg-no',c).addEventListener('click', function(){ guardar('rechazar'); cerrarCartel(); });
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.add('lg-on'); }); });
  }

  // ── link del pie, al lado de Defensa del Consumidor ──
  function pie(){
    if(document.querySelector('.lg-pielink')) return true;
    var a=document.querySelector('footer a[href*="defensadelconsumidor"]'); if(!a) return false;
    var b=document.createElement('button'); b.type='button'; b.className='lg-pielink'; b.textContent='Políticas de privacidad';
    b.onclick=function(){ abrirModal('politica'); };
    var c=document.createElement('button'); c.type='button'; c.className='lg-pielink'; c.textContent='Términos y condiciones';
    c.onclick=function(){ abrirModal('condiciones'); };
    var w=document.createElement('span'); w.className='lg-pielinks'; w.appendChild(b); w.appendChild(c);
    a.parentNode.insertBefore(w, a.nextSibling); return true;
  }

  function hoja(archivo, el){
    return fetch(archivo+'?v='+VERSION,{cache:'no-cache'}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); })
      .then(function(t){ el.innerHTML=md(t); }).catch(function(){ el.innerHTML='<p>No se pudo cargar el texto. Probá de nuevo en un rato.</p>'; });
  }
  window.LG={abrir:abrirModal, cartel:cartel, hoja:hoja, eleccion:function(){ var o=leer(); return o&&o.eleccion; }};
  if(window._LG_SIN_CARTEL) return;
  function arrancar(){
    if(!pie()){ var n=0, t=setInterval(function(){ if(pie()||++n>40) clearInterval(t); },500); }
    if(PRUEBA || !leer()) setTimeout(cartel, 1200);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
