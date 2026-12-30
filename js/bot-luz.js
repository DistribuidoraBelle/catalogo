/* Luz del bot arriba del Dashboard (pedido de Ger, 30/12/2026).
 * Verde = Belle anda bien · Amarillo = necesita atención (mensajes de clientes
 * sin responder hace más de 10 min, o el chequeo de salud no corre) · Rojo =
 * el chequeo de salud dice que está caída.
 * Todo lo decide la base (rpc/belle_estado, solo admin): acá solo se pinta.
 * Si la consulta falla NO se pinta verde: queda gris con "no se pudo leer". */
(function(){
  var COL = { verde:'#22c55e', amarillo:'#f5b301', rojo:'#ef4444', gris:'#8a8f98' };
  var ult = null, cargando = false;
  function esc(t){ return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function hora(iso){ try{ return new Date(iso).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Argentina/Cordoba'}); }catch(e){ return ''; } }
  function pintar(o){
    var el = document.getElementById('botLuz'); if(!el) return;
    var est = o && o.estado ? o.estado : 'gris';
    var c = COL[est] || COL.gris;
    var tit = o ? (o.titulo || '') : 'No se pudo leer el estado de Belle';
    var det = o ? (o.detalle || (est==='verde' ? 'Contesta normal y no hay mensajes de clientes esperando.' : '')) : 'Reintento en un minuto.';
    var lista = '';
    if (o && o.sin_responder && o.sin_responder.length) {
      lista = '<div class="bl-lista">' + o.sin_responder.slice(0,5).map(function(x){
        return '<div>• ' + esc(String(x.telefono).replace(/^ig:/,'Instagram ')) + ' · hace ' + esc(x.hace_min) + ' min · “' + esc(x.texto || '(foto/audio)') + '”</div>';
      }).join('') + (o.sin_responder.length>5 ? '<div>… y ' + (o.sin_responder.length-5) + ' más</div>' : '') + '</div>';
    }
    var cuando = o && o.chequeo_en ? ' · último chequeo ' + hora(o.chequeo_en) : '';
    el.style.setProperty('--bl', c);
    el.className = 'bl bl-' + est;
    el.innerHTML = '<span class="bl-dot"></span><div class="bl-tx"><b>🤖 ' + esc(tit) + '</b><small>' + esc(det) + esc(cuando) + '</small>' + lista + '</div>' +
      '<span class="bl-ir">Ver chats ›</span>';
  }
  function cargar(){
    if (cargando || !document.getElementById('botLuz')) return;
    if (typeof apiPost !== 'function') return;
    cargando = true;
    Promise.resolve().then(function(){ return apiPost('rpc/belle_estado', {}); }).then(function(o){
      ult = (o && typeof o==='object' && !Array.isArray(o) && o.estado) ? o : null;
      if (!ult) console.warn('[bot-luz] respuesta rara', o);
      pintar(ult);
    }).catch(function(e){ console.warn('[bot-luz] no se pudo leer', e); pintar(null); })
      .then(function(){ cargando = false; });
  }
  // Ger, 30/12: va adentro del recuadro de Dinero, debajo de Semana / Hoy (ahí
  // quedaba un hueco). Si ese recuadro no está, arriba del Dashboard.
  function poner(){
    var pag = document.getElementById('page-dashboard'); if(!pag) return;
    var din = document.getElementById('v2DinSem');
    var card = din && din.closest ? din.closest('.v2-sc') : null;
    var cols = card ? card.querySelector('.cols') : null;
    var d = document.getElementById('botLuz');
    if (!d) {
      d = document.createElement('div'); d.id = 'botLuz'; d.className = 'bl bl-gris';
      d.title = 'Estado del bot de WhatsApp (Belle)';
      d.onclick = function(ev){ if (ev) ev.stopPropagation(); try{ navTo('chatbot', null); }catch(e){} };
      d.innerHTML = '<span class="bl-dot"></span><div class="bl-tx"><b>🤖 Mirando cómo anda Belle…</b></div>';
    }
    if (cols) { if (d.previousElementSibling !== cols) cols.insertAdjacentElement('afterend', d); }
    else if (!d.parentNode) pag.insertBefore(d, pag.firstChild);
  }
  var css = document.createElement('style'); css.id = 'botLuzCss';
  css.textContent =
    '#botLuz{display:flex;align-items:flex-start;gap:.7rem;margin:.8rem 0 0;padding:.75rem .85rem;border-radius:14px;cursor:pointer;' +
    'background:color-mix(in srgb,var(--bl,#8a8f98) 12%,transparent);border:1px solid color-mix(in srgb,var(--bl,#8a8f98) 45%,transparent)}' +
    '#botLuz .bl-dot{flex:0 0 auto;margin-top:.15rem;width:16px;height:16px;border-radius:50%;background:var(--bl,#8a8f98);' +
    'box-shadow:0 0 0 4px color-mix(in srgb,var(--bl,#8a8f98) 25%,transparent),0 0 14px var(--bl,#8a8f98)}' +
    '#botLuz.bl-rojo .bl-dot,#botLuz.bl-amarillo .bl-dot{animation:blLate 1.4s ease-in-out infinite}' +
    '@keyframes blLate{50%{transform:scale(.82);opacity:.7}}' +
    '#botLuz .bl-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:.15rem}' +
    '#botLuz .bl-tx b{font-size:.92rem}#botLuz .bl-tx small{opacity:.8;font-size:.76rem}' +
    '#botLuz .bl-lista{font-size:.74rem;opacity:.9;margin-top:.2rem;line-height:1.35}' +
    '#botLuz .bl-ir{font-size:.72rem;opacity:.7;white-space:nowrap;align-self:flex-end}' +
    '@media (prefers-reduced-motion:reduce){#botLuz .bl-dot{animation:none!important}}';
  document.head.appendChild(css);
  function tick(){ poner(); if (document.visibilityState !== 'hidden') cargar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(tick, 1500); });
  else setTimeout(tick, 1500);
  setInterval(tick, 60000);
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'visible') tick(); });
  window._botLuz = { cargar: cargar, ultimo: function(){ return ult; } };
})();
