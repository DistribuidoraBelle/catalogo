/* ══ Cookies y política de privacidad (2026-12-28, pedido de Ger) ══
   1) Cartel flotante abajo la primera vez que se entra: casilla "Leí la política…" + Rechazar (siempre activo, gris)
      y Aceptar (dorado; se habilita recién al tildar la casilla).
   2) Ventana con el texto completo (Partes 1 y 2 de docs/legal/politica-privacidad-y-cookies.md): se abre desde el
      cartel y desde el pie de la web ("Políticas de privacidad", al lado de Defensa del Consumidor).
   La elección se guarda en el aparato (localStorage belle_cookies) con la versión del texto.
   En la prueba (window._LG_PRUEBA) el cartel sale siempre, aunque ya se haya elegido. */
(function(){
  if(window.LG) return;
  var VERSION='1.0', CLAVE='belle_cookies', TEXTO='docs/legal/politica-privacidad-y-cookies.md';
  var PRUEBA=!!window._LG_PRUEBA;
  var $=function(s,r){ return (r||document).querySelector(s); };
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function leer(){ try{ var o=JSON.parse(localStorage.getItem(CLAVE)||'null'); return (o && o.v===VERSION)?o:null; }catch(e){ return null; } }
  function guardar(eleccion){
    try{ localStorage.setItem(CLAVE, JSON.stringify({eleccion:eleccion, v:VERSION, t:new Date().toISOString()})); }catch(e){}
    // Estadísticas: solo con "Aceptar" (modo de consentimiento de Google)
    try{ if(typeof window.gtag==='function') window.gtag('consent','update',{analytics_storage: eleccion==='aceptar'?'granted':'denied'}); }catch(e){}
  }

  // ── texto: markdown simple → HTML (solo lo que usa el archivo) ──
  function enLinea(t){
    t=esc(t);
    t=t.replace(/`([^`]+)`/g,'<code>$1</code>');
    t=t.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
    t=t.replace(/(https?:\/\/[^\s<)]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
    t=t.replace(/\[([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9 ,.\/Y-]{2,})\]/g,'<span class="lg-falta">[$1]</span>');
    return t;
  }
  function md(src){
    var L=src.replace(/\r/g,'').split('\n'), h='', par=[], lista=false, tabla=null, idx=0;
    function cierraPar(){ if(par.length){ h+='<p>'+enLinea(par.join(' '))+'</p>'; par=[]; } }
    function cierraLista(){ if(lista){ h+='</ul>'; lista=false; } }
    function cierraTabla(){ if(tabla){ var t='<div class="lg-tw"><table><thead><tr>'+tabla[0].map(function(c){return '<th>'+enLinea(c)+'</th>';}).join('')+'</tr></thead><tbody>';
      tabla.slice(1).forEach(function(r){ t+='<tr>'+r.map(function(c){return '<td>'+enLinea(c)+'</td>';}).join('')+'</tr>'; }); h+=t+'</tbody></table></div>'; tabla=null; } }
    function cierra(){ cierraPar(); cierraLista(); cierraTabla(); }
    L.forEach(function(l){
      var s=l.trim(), m;
      if(!s){ cierra(); return; }
      if(/^\|/.test(s)){ cierraPar(); cierraLista(); if(/^\|[\s:|-]+\|$/.test(s)) return;
        var c=s.replace(/^\||\|$/g,'').split('|').map(function(x){return x.trim();}); (tabla=tabla||[]).push(c); return; }
      cierraTabla();
      if(s==='---'){ cierra(); h+='<hr>'; return; }
      if((m=s.match(/^(#{2,3})\s+(.*)$/))){ cierra(); var n=m[1].length; idx++;
        h+='<h'+n+' id="lgS'+idx+'">'+enLinea(m[2].replace(/^PARTE \d+ · /,''))+'</h'+n+'>'; return; }
      if((m=s.match(/^- (.*)$/))){ cierraPar(); if(!lista){ h+='<ul>'; lista=true; } h+='<li>'+enLinea(m[1])+'</li>'; return; }
      if(/^\*\*Última actualización/.test(s)){ cierra(); h+='<p class="lg-fecha">'+enLinea(s.replace(/\*\*/g,''))+'</p>'; return; }
      if(lista && /^\s{2,}\S/.test(l)){ h=h.replace(/<\/li>$/,' '+enLinea(s)+'</li>'); return; }
      cierraLista(); par.push(s);
    });
    cierra(); return h;
  }
  var _html=null;
  function traerTexto(){
    if(_html) return Promise.resolve(_html);
    return fetch(TEXTO+'?v='+VERSION,{cache:'no-cache'}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.text(); }).then(function(t){
      var a=t.indexOf('## PARTE 1'), b=t.indexOf('## PARTE 3');
      if(a<0) throw new Error('sin parte 1');
      t=t.slice(a, b>a?b:t.length).replace(/\n---\s*$/,'');
      // en la web la casilla de "Configurar cookies" es el mismo cartel: se nombra así
      t=t.replace(/desde el enlace «Configurar cookies»/,'desde «Políticas de privacidad», al pie de la web');
      return (_html=md(t));
    });
  }

  // ── ventana con el texto completo ──
  function cerrarModal(){
    var m=document.getElementById('lgModal'); if(!m) return;
    m.remove(); document.body.style.overflow=window._lgOv||'';
    try{ if(typeof _catModalBackDesregistrar==='function') _catModalBackDesregistrar('lgModal'); }catch(e){}
  }
  function abrirModal(){
    if(document.getElementById('lgModal')) return;
    var m=document.createElement('div'); m.id='lgModal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label','Política de privacidad y cookies');
    m.innerHTML='<div class="lg-hoja">'+
      '<div class="lg-cab"><img src="img/belle-b.png" alt=""><div><b>Política de privacidad y cookies</b><small>Distribuidora Belle · versión '+VERSION+'</small></div>'+
      '<button type="button" class="lg-x" aria-label="Cerrar">✕</button></div>'+
      '<div class="lg-tabs"><button type="button" class="lg-tab on" data-ir="priv">Privacidad</button><button type="button" class="lg-tab" data-ir="cook">Cookies</button><button type="button" class="lg-tab" data-ir="der">Tus derechos</button><button type="button" class="lg-tab" data-ir="bor">Borrar tus datos</button></div>'+
      '<div class="lg-cuerpo" tabindex="0"><p style="color:#8a7a65">Cargando…</p></div>'+
      '<div class="lg-pie"><button type="button" class="lg-ok">Entendido</button></div></div>';
    document.body.appendChild(m);
    window._lgOv=document.body.style.overflow; document.body.style.overflow='hidden';
    try{ if(typeof _catModalBackRegistrar==='function') _catModalBackRegistrar('lgModal', cerrarModal); }catch(e){}
    m.addEventListener('click', function(e){ if(e.target===m) cerrarModal(); });
    $('.lg-x',m).onclick=cerrarModal; $('.lg-ok',m).onclick=cerrarModal;
    var cu=$('.lg-cuerpo',m);
    function buscar(re){ var hs=cu.querySelectorAll('h2,h3'); for(var i=0;i<hs.length;i++){ if(re.test(hs[i].textContent)) return hs[i]; } return null; }
    var DEST={priv:/POLÍTICA DE PRIVACIDAD/i, cook:/POLÍTICA DE COOKIES/i, der:/Tus derechos/i, bor:/Cómo borrar/i};
    Array.prototype.forEach.call(m.querySelectorAll('.lg-tab'), function(b){
      b.onclick=function(){ var h=buscar(DEST[b.getAttribute('data-ir')]); if(h) cu.scrollTo({top:h.offsetTop-8,behavior:'smooth'}); };
    });
    cu.addEventListener('scroll', function(){
      var on='priv', y=cu.scrollTop+40;
      ['priv','cook','der','bor'].forEach(function(k){ var h=buscar(DEST[k]); if(h && h.offsetTop<=y) on=k; });
      if(on==='der'||on==='bor'){ var hc=buscar(DEST.cook); if(hc && hc.offsetTop<=y) on='cook'; }
      Array.prototype.forEach.call(m.querySelectorAll('.lg-tab'), function(b){ b.classList.toggle('on', b.getAttribute('data-ir')===on); });
    }, {passive:true});
    traerTexto().then(function(h){ cu.innerHTML=h; }).catch(function(){ cu.innerHTML='<p>No se pudo cargar el texto. Probá de nuevo en un rato.</p>'; });
  }

  // ── cartel de la primera vez ──
  var ICONO='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4a16 16 0 1 0 16 16 5 5 0 0 1-6-5 5 5 0 0 1-5-6 5 5 0 0 1-5-5z" fill="#d9a53a" stroke="#1d1a16" stroke-width="2.4" stroke-linejoin="round"/><circle cx="13" cy="17" r="2.4" fill="#6b3f12"/><circle cx="19" cy="27" r="2.6" fill="#6b3f12"/><circle cx="27" cy="23" r="2" fill="#6b3f12"/><circle cx="12.5" cy="26" r="1.5" fill="#6b3f12"/></svg>';
  var CHECK='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function cerrarCartel(){ var c=document.getElementById('lgCartel'); if(!c) return; c.classList.remove('lg-on'); c.classList.add('lg-fuera'); setTimeout(function(){ if(c.parentNode) c.remove(); },450); }
  function cartel(){
    if(document.getElementById('lgCartel')) return;
    var c=document.createElement('div'); c.id='lgCartel'; c.setAttribute('role','dialog'); c.setAttribute('aria-label','Cookies y política de privacidad');
    c.innerHTML='<div class="lg-top"><div class="lg-ico">'+ICONO+'</div><div>'+
      '<h4>Tu privacidad nos importa</h4>'+
      '<p>Usamos cookies necesarias para que la web funcione (tu sesión y tu carrito) y, si nos dejás, cookies de estadísticas para saber qué secciones se usan más. No usamos cookies de publicidad.</p></div></div>'+
      '<label class="lg-chk"><input type="checkbox" id="lgLei"><span class="lg-box">'+CHECK+'</span>'+
      '<span>Leí la <button type="button" class="lg-link">Política de privacidad y cookies</button></span></label>'+
      '<div class="lg-aviso">Tildá la casilla para poder aceptar.</div>'+
      '<div class="lg-bts"><button type="button" class="lg-bt lg-no">Rechazar</button><button type="button" class="lg-bt lg-si lg-off" aria-disabled="true">Aceptar</button></div>';
    document.body.appendChild(c);
    var chk=$('#lgLei',c), lab=$('.lg-chk',c), si=$('.lg-si',c), no=$('.lg-no',c);
    function pinta(){ lab.classList.toggle('ok',chk.checked); si.classList.toggle('lg-off',!chk.checked); si.setAttribute('aria-disabled',chk.checked?'false':'true'); if(chk.checked){ si.classList.remove('lg-late'); void si.offsetWidth; si.classList.add('lg-late'); } }
    chk.addEventListener('change', pinta);
    $('.lg-link',c).addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); abrirModal(); });
    // tocar "Aceptar" apagado: la casilla avisa que falta tildarla
    si.addEventListener('click', function(){
      if(!chk.checked){ lab.classList.remove('lg-sacude'); void lab.offsetWidth; lab.classList.add('lg-sacude'); return; }
      guardar('aceptar'); cerrarCartel(); });
    no.addEventListener('click', function(){ guardar('rechazar'); cerrarCartel(); });
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.add('lg-on'); }); });
  }

  // ── link del pie, al lado de Defensa del Consumidor ──
  function pie(){
    if(document.querySelector('.lg-pielink')) return true;
    var a=document.querySelector('footer a[href*="defensadelconsumidor"]'); if(!a) return false;
    var b=document.createElement('button'); b.type='button'; b.className='lg-pielink'; b.textContent='Políticas de privacidad';
    b.onclick=abrirModal; a.parentNode.insertBefore(b, a.nextSibling); return true;
  }

  window.LG={abrir:abrirModal, cartel:cartel, eleccion:function(){ var o=leer(); return o&&o.eleccion; }};
  function arrancar(){
    if(!pie()){ var n=0, t=setInterval(function(){ if(pie()||++n>40) clearInterval(t); },500); }
    if(PRUEBA || !leer()) setTimeout(cartel, 1200);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
