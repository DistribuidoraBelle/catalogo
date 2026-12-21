/* ═══════════════════════════════════════════════════════════════════════════════════════════════
   AÑO NUEVO 2027 (2026-12-21, pedido de Ger) — tapa del Inicio + aviso de vacaciones de logística
   · Tapa: cielo de noche con FUEGOS ARTIFICIALES animados (lienzo, física de verdad: el cohete sube con estela, explota en
     el punto más alto y cada chispa cae con gravedad y roce, deja estela y se apaga titilando; hay peonía, crisantemo,
     sauce dorado, anillo, palmera y estrellas que crepitan), "2027" en grande y la cuenta regresiva a las 00:00 de Argentina.
     Los fuegos salen a los COSTADOS, el centro queda libre para el saludo. El buscador y los botones quedan como siempre.
   · Aviso: del 1 al 12 de enero no hay repartos (logística de vacaciones), solo retiro en el local; pedir antes; el resto
     de los días se trabaja normal. Con el calendario dibujado de enero.
   Hoy solo lo carga prueba-anio-nuevo.html (window._AN_PRUEBA). Respeta html.lite y prefers-reduced-motion.
   ═══════════════════════════════════════════════════════════════════════════════════════════════ */
(function(){
  if(window._AN_OK) return; window._AN_OK=true;
  // ── fechas (Argentina, -03:00) ──
  var ANIO=2027;
  var FIN_ANIO=new Date(ANIO+'-01-01T00:00:00-03:00').getTime();
  var VAC_DESDE=1, VAC_HASTA=12;                 // días de enero sin repartos
  var VAC_FIN=new Date(ANIO+'-01-'+(VAC_HASTA+1<10?'0':'')+(VAC_HASTA+1)+'T00:00:00-03:00').getTime();
  var PRUEBA=!!window._AN_PRUEBA;
  var H=document.documentElement;
  var LITE=/\blite\b/.test(H.className), QUIETO=false;
  try{ QUIETO=window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}

  // tipografía del saludo
  try{ if(!document.getElementById('anFont')){ var f=document.createElement('link'); f.id='anFont'; f.rel='stylesheet';
    f.href='https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Inter:wght@400;600;700;800&display=swap'; document.head.appendChild(f); } }catch(e){}

  function pad(n){ return (n<10?'0':'')+n; }
  function hoyAR(){ var d=new Date(Date.now()-3*3600000); return { y:d.getUTCFullYear(), m:d.getUTCMonth()+1, d:d.getUTCDate() }; }

  // ═════════════════════════════ FUEGOS ARTIFICIALES ═════════════════════════════
  var FW=(function(){
    var cv=null, cx=null, W=0, Hh=0, DPR=1, parts=[], cohetes=[], flashes=[], raf=0, prox=0, ult=0, visible=true, corriendo=false;
    var MAXP=LITE?500:2400;
    var PALETA=[ // tonos de fuegos reales: oro, plata, rojo estroncio, verde bario, azul cobre, violeta, naranja
      {h:43,s:95,l:62},{h:43,s:95,l:62},{h:0,s:0,l:92},{h:355,s:90,l:58},{h:130,s:80,l:55},{h:215,s:95,l:62},{h:280,s:80,l:66},{h:25,s:100,l:58}];
    function rnd(a,b){ return a+Math.random()*(b-a); }
    function elegir(a){ return a[(Math.random()*a.length)|0]; }
    function medir(){
      if(!cv) return; var r=cv.getBoundingClientRect(); DPR=Math.min(2, window.devicePixelRatio||1);
      W=Math.max(1,r.width); Hh=Math.max(1,r.height);
      cv.width=Math.round(W*DPR); cv.height=Math.round(Hh*DPR); cx.setTransform(DPR,0,0,DPR,0,0);
    }
    function escala(){ return W<700 ? .36 : Math.max(.6, Math.min(1.25, W/1300)); }   // celular: fuegos chicos en los bordes, el saludo queda limpio
    // dónde explotan: a los costados (el centro queda para el saludo)
    function zona(){
      var cel=W<700, lado=Math.random()<.5?0:1;
      var x= lado? rnd(cel?.80:.73, cel?.99:.95)*W : rnd(cel?.01:.05, cel?.20:.27)*W;
      var y= cel? (Math.random()<.6? rnd(.06,.30)*Hh : rnd(.62,.80)*Hh) : rnd(.10,.48)*Hh;
      return {x:x,y:y};
    }
    function lanzar(){
      var z=zona(), g=.055*escala();
      var x0=z.x+rnd(-60,60)*escala(), y0=Hh+10, dy=y0-z.y;
      var vy=-Math.sqrt(2*g*dy);                       // justo para llegar a esa altura
      var t=-vy/g, vx=(z.x-x0)/t;
      cohetes.push({x:x0,y:y0,vx:vx,vy:vy,g:g,c:elegir(PALETA),tipo:elegir(['peonia','peonia','crisantemo','crisantemo','sauce','corona','palmera','doble','crepita']),vida:0});
    }
    function chispa(o){ if(parts.length<MAXP) parts.push(o); }
    function explotar(c){
      var s=escala(), k=LITE?.55:1, x=c.x, y=c.y, col=c.c, i, n, a, v, sp;
      flashes.push({x:x,y:y,r:170*s,a:.6,c:col});
      var base={x:x,y:y,px:x,py:y,h:col.h,s:col.s,l:col.l};
      var mk=function(vx,vy,o){ var p={x:x,y:y,px:x,py:y,vx:vx,vy:vy,h:col.h,s:col.s,l:col.l,a:1,ar:.012,arr:.965,g:.045*s,w:1.7,tw:false,cr:false}; for(var q in o) p[q]=o[q]; chispa(p); };
      if(c.tipo==='anillo'){
        n=Math.round(64*k); var inc=rnd(-.9,.9), sy=rnd(.35,.8); sp=rnd(3.2,4.2)*s;
        for(i=0;i<n;i++){ a=i/n*Math.PI*2; var ex=Math.cos(a)*sp, ey=Math.sin(a)*sp*sy;
          mk(ex*Math.cos(inc)-ey*Math.sin(inc), ex*Math.sin(inc)+ey*Math.cos(inc), {ar:.011,w:1.9}); }
        // núcleo de otro color
        var c2=elegir(PALETA); for(i=0;i<Math.round(24*k);i++){ a=Math.random()*Math.PI*2; v=Math.random()*1.4*s; mk(Math.cos(a)*v,Math.sin(a)*v,{h:c2.h,s:c2.s,l:c2.l,ar:.02}); }
        return;
      }
      if(c.tipo==='sauce'){   // sauce dorado: chispas lentas, largas, que caen como ramas
        n=Math.round(150*k);
        for(i=0;i<n;i++){ a=Math.random()*Math.PI*2; v=Math.sqrt(Math.random())*rnd(4,5.2)*s;
          mk(Math.cos(a)*v,Math.sin(a)*v,{h:40,s:90,l:58,ar:rnd(.004,.006),arr:.972,g:.03*s,w:1.6,tw:true}); }
        return;
      }
      if(c.tipo==='corona'){  // corona de brocado: oro muy denso que queda colgando y brilla
        n=Math.round(190*k);
        for(i=0;i<n;i++){ a=Math.random()*Math.PI*2; v=Math.pow(Math.random(),.3)*rnd(4.4,5.4)*s;
          mk(Math.cos(a)*v,Math.sin(a)*v,{h:rnd(36,46),s:95,l:60,ar:rnd(.005,.008),arr:.968,g:.034*s,w:1.8,tw:true}); }
        return;
      }
      if(c.tipo==='palmera'){ // palmera: pocos brazos gruesos que se abren y caen
        n=Math.round(rnd(8,11));
        for(i=0;i<n;i++){ a=i/n*Math.PI*2+rnd(-.1,.1); v=rnd(5,6)*s;
          for(var j=0;j<Math.round(7*k);j++){ var f=1-j*.07; mk(Math.cos(a)*v*f,Math.sin(a)*v*f-.4*s,{h:42,s:95,l:60,ar:.008,arr:.972,g:.035*s,w:2.4-j*.2,tw:true}); } }
        return;
      }
      n=Math.round((c.tipo==='crisantemo'?200:160)*k);
      var col2=c.tipo==='doble'?elegir(PALETA):null;
      for(i=0;i<n;i++){
        a=Math.random()*Math.PI*2;
        v=Math.pow(Math.random(),.35)*rnd(5,6.4)*s;   // esfera vista de frente: más chispas hacia el borde
        var o={};
        if(col2 && i%2){ o.h=col2.h; o.s=col2.s; o.l=col2.l; }
        if(c.tipo==='crisantemo'){ o.ar=rnd(.007,.010); o.tw=true; o.w=1.5; o.cola=true; }
        if(c.tipo==='crepita'){ o.cr=Math.random()<.55; o.ar=rnd(.010,.014); }
        if(c.tipo==='peonia'){ o.ar=rnd(.010,.014); o.tw=Math.random()<.3; }
        mk(Math.cos(a)*v,Math.sin(a)*v,o);
      }
    }
    function paso(dt){
      // cohetes: suben con estela de chispas naranjas
      for(var i=cohetes.length-1;i>=0;i--){ var c=cohetes[i];
        c.vy+=c.g*dt; c.x+=c.vx*dt; c.y+=c.vy*dt; c.vida+=dt;
        if(Math.random()<.9) chispa({x:c.x,y:c.y,px:c.x,py:c.y,vx:rnd(-.25,.25),vy:rnd(.3,1),h:32,s:100,l:62,a:.9,ar:.05,arr:.94,g:.02,w:1.2});
        if(c.vy>=-.4){ explotar(c); cohetes.splice(i,1); }
      }
      for(var k=parts.length-1;k>=0;k--){ var p=parts[k];
        p.px=p.x; p.py=p.y;
        var arr=Math.pow(p.arr,dt);
        p.vx*=arr; p.vy=p.vy*arr+p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
        p.a-=p.ar*dt;
        if(p.cr && p.a<.45 && !p.crep){ p.crep=true;   // crepita: se parte en destellos blancos
          for(var q=0;q<3;q++){ var an=Math.random()*Math.PI*2, vv=rnd(.6,1.4); chispa({x:p.x,y:p.y,px:p.x,py:p.y,vx:p.vx*.3+Math.cos(an)*vv,vy:p.vy*.3+Math.sin(an)*vv,h:50,s:20,l:95,a:.95,ar:.06,arr:.92,g:.02,w:1.1}); }
          p.a=0; }
        if(p.a<=0) parts.splice(k,1);
      }
      for(var f=flashes.length-1;f>=0;f--){ flashes[f].a-=.09*dt; if(flashes[f].a<=0) flashes.splice(f,1); }
    }
    function dibujar(){
      // borra de a poco lo anterior: así cada chispa deja su estela
      cx.globalCompositeOperation='destination-out';
      cx.fillStyle='rgba(0,0,0,'+(LITE?.3:.14)+')'; cx.fillRect(0,0,W,Hh);
      cx.globalCompositeOperation='lighter';
      for(var f=0;f<flashes.length;f++){ var F=flashes[f], gr=cx.createRadialGradient(F.x,F.y,0,F.x,F.y,F.r);
        gr.addColorStop(0,'hsla('+F.c.h+','+F.c.s+'%,85%,'+(F.a*.8)+')'); gr.addColorStop(.25,'hsla('+F.c.h+','+F.c.s+'%,60%,'+(F.a*.25)+')'); gr.addColorStop(1,'hsla('+F.c.h+','+F.c.s+'%,50%,0)');
        cx.fillStyle=gr; cx.beginPath(); cx.arc(F.x,F.y,F.r,0,Math.PI*2); cx.fill(); }
      cx.lineCap='round';
      for(var i=0;i<parts.length;i++){ var p=parts[i], a=p.a;
        if(p.tw && a<.55) a*= (Math.random()<.5?.25:1);          // titila al apagarse
        if(a<=0) continue;
        var l=Math.min(98, p.l+(1-p.a)*-10+ (p.a>.8?18:0));       // recién explotada: más blanca
        cx.strokeStyle='hsla('+p.h+','+p.s+'%,'+l+'%,'+a+')';
        cx.lineWidth=p.w;
        cx.beginPath(); cx.moveTo(p.px,p.py); cx.lineTo(p.x+(p.x-p.px)*.6,p.y+(p.y-p.py)*.6); cx.stroke();
        if(!LITE){ cx.fillStyle='hsla('+p.h+','+p.s+'%,'+(p.a>.6?90:65)+'%,'+(a*.22)+')'; cx.beginPath(); cx.arc(p.x,p.y,p.w*2.4,0,Math.PI*2); cx.fill(); }   // halo: brilla como luz, no como pintura
      }
      for(var c=0;c<cohetes.length;c++){ var R=cohetes[c]; cx.fillStyle='rgba(255,236,190,.95)'; cx.beginPath(); cx.arc(R.x,R.y,1.8,0,Math.PI*2); cx.fill(); }
      cx.globalCompositeOperation='source-over';
    }
    function cuadro(t){
      raf=0; if(!corriendo) return;
      if(!cv || !cv.isConnected){ corriendo=false; return; }
      var dt=ult?Math.min(3,(t-ult)/16.667):1; ult=t;
      if(t>prox){ lanzar(); if(Math.random()<.22) setTimeout(function(){ if(corriendo) lanzar(); },rnd(120,320)); if(Math.random()<.12) setTimeout(function(){ if(corriendo) lanzar(); },rnd(350,600));
        prox=t+rnd(LITE?1400:650, LITE?2600:1500); }
      paso(dt); dibujar();
      raf=requestAnimationFrame(cuadro);
    }
    function seguir(){ if(corriendo||!cv) return; if(document.hidden||!visible) return; corriendo=true; ult=0; raf=requestAnimationFrame(cuadro); }
    function parar(){ corriendo=false; if(raf) cancelAnimationFrame(raf); raf=0; }
    function quieto(){ // movimiento reducido: un cuadro fijo con algunas explosiones ya abiertas
      medir(); for(var i=0;i<5;i++){ var z=zona(); explotar({x:z.x,y:z.y,c:elegir(PALETA),tipo:elegir(['peonia','anillo','sauce'])}); }
      for(var s=0;s<26;s++){ paso(1); } dibujar();
    }
    return {
      poner:function(canvas){
        if(cv===canvas) return; parar(); cv=canvas; cx=cv.getContext('2d'); parts=[]; cohetes=[]; flashes=[]; medir();
        if(QUIETO){ quieto(); return; }
        try{ new IntersectionObserver(function(es){ visible=es[0].isIntersecting; if(visible) seguir(); else parar(); }).observe(cv); }catch(e){}
        prox=0; seguir();
      },
      medir:medir, seguir:seguir, parar:parar
    };
  })();
  document.addEventListener('visibilitychange',function(){ if(document.hidden) FW.parar(); else FW.seguir(); });
  window.addEventListener('resize',function(){ FW.medir(); });

  // ═════════════════════════════ PORTADA ═════════════════════════════
  function cielo(f){
    var c=document.getElementById('anCielo');
    if(!c){ c=document.createElement('div'); c.id='anCielo'; var h='';
      for(var i=0;i<70;i++) h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;top:'+(Math.random()*85).toFixed(1)+'%;animation-delay:-'+(Math.random()*4).toFixed(1)+'s;transform:scale('+(Math.random()<.15?1.6:1)+')"></i>';
      c.innerHTML=h; }
    if(c.parentNode!==f) f.appendChild(c);
    var cv=document.getElementById('anFuegos');
    if(!cv){ cv=document.createElement('canvas'); cv.id='anFuegos'; cv.setAttribute('aria-hidden','true'); }
    if(cv.parentNode!==f) f.appendChild(cv);
    FW.poner(cv); FW.medir();
  }
  function cuenta(){
    var falta=FIN_ANIO-Date.now();
    if(falta<=0) return null;
    var s=Math.floor(falta/1000);
    return { d:Math.floor(s/86400), h:Math.floor(s%86400/3600), m:Math.floor(s%3600/60), s:s%60 };
  }
  function tapaHTML(){
    var c=cuenta();
    var anio='<div class="an-y" aria-label="'+ANIO+'">'+String(ANIO).split('').map(function(x){ return '<span>'+x+'</span>'; }).join('')+'</div>';
    if(!c) return '<div class="an-k">Belle te desea</div>'+anio+'<div class="an-s">¡Feliz '+ANIO+'!</div><div class="an-cdl">Gracias por elegirnos. Que sea un gran año.</div>';
    return '<div class="an-k">Belle te desea</div>'+anio+'<div class="an-s">¡Feliz Año Nuevo!</div>'+
      '<div class="an-cd" role="timer" aria-label="Cuenta regresiva para el '+ANIO+'"><div><b data-an="d">'+c.d+'</b><small>días</small></div><div><b data-an="h">'+pad(c.h)+'</b><small>horas</small></div><div><b data-an="m">'+pad(c.m)+'</b><small>min</small></div><div><b data-an="s">'+pad(c.s)+'</b><small>seg</small></div></div>'+
      '<div class="an-cdl">para recibir el '+ANIO+' juntos</div>';
  }
  function tapa(wrap){
    var t=document.getElementById('anTapa'), inp=document.getElementById('hbInput');
    if(!t){ t=document.createElement('div'); t.id='anTapa'; t.innerHTML=tapaHTML(); t._fin=!cuenta(); }
    var ref=inp && inp.parentNode===wrap ? inp : wrap.firstChild;
    if(t.parentNode!==wrap || t.nextSibling!==ref){ wrap.insertBefore(t, ref); try{ if(window._hbArmar) window._hbArmar(); }catch(e){} }
  }
  function tic(){
    var t=document.getElementById('anTapa'); if(!t) return;
    var c=cuenta();
    if(!c){ if(!t._fin){ t._fin=true; t.innerHTML=tapaHTML(); } return; }
    var q=function(k,v){ var e=t.querySelector('[data-an="'+k+'"]'); if(e && e.textContent!==v) e.textContent=v; };
    q('d',String(c.d)); q('h',pad(c.h)); q('m',pad(c.m)); q('s',pad(c.s));
  }

  // ═════════════════════════════ AVISO DE VACACIONES ═════════════════════════════
  function vacHTML(){
    var hoy=hoyAR(), enero=(hoy.y===ANIO && hoy.m===1);
    var dow=(new Date(Date.UTC(ANIO,0,1)).getUTCDay()+6)%7;   // lunes = 0
    var g='';['LU','MA','MI','JU','VI','SÁ','DO'].forEach(function(d){ g+='<div class="an-dw">'+d+'</div>'; });
    for(var i=0;i<dow;i++) g+='<div class="an-d e"></div>';
    for(var d=1;d<=31;d++){ var off=d>=VAC_DESDE&&d<=VAC_HASTA;
      g+='<div class="an-d'+(off?' off':'')+(enero&&hoy.d===d?' hoy':'')+'" title="'+d+' de enero: '+(off?'sin repartos, solo retiro en el local':'trabajamos normal')+'">'+d+(off?'<small>RETIRO</small>':'')+'</div>'; }
    return '<div><div class="an-ve">AVISO IMPORTANTE · ENERO</div>'+
      '<h3>Del '+VAC_DESDE+' al '+VAC_HASTA+' de enero <em>no hay repartos</em></h3>'+
      '<p>Nuestro equipo de logística se toma unos días de descanso. Durante esas fechas <b>no hacemos entregas ni envíos</b>: solo podés retirar tu pedido en el local.</p>'+
      '<div class="an-pill an-p3">📦 ¿Sos del interior o necesitás envío? Hacé tu pedido antes del 31 de diciembre.</div>'+
      '<div class="an-pill an-p1">🚫 '+VAC_DESDE+' al '+VAC_HASTA+' de enero: sin repartos · solo retiro en el local</div>'+
      '<div class="an-pill an-p2">✅ Desde el '+(VAC_HASTA+1)+' de enero, todo vuelve a la normalidad</div></div>'+
      '<div class="an-cal" aria-label="Calendario de enero '+ANIO+'"><div class="an-rings"><i></i><i></i><i></i><i></i></div><div class="an-calh">Enero '+ANIO+'</div>'+
      '<div class="an-grid">'+g+'</div>'+
      '<div class="an-leg"><span><i style="background:#c0392b"></i>Sin repartos: solo retiro en el local</span><span><i style="background:#e4f2e6;border:1px solid #9cc9a5"></i>Trabajamos normal</span></div></div>';
  }
  function vac(wrap){
    if(!PRUEBA && Date.now()>=VAC_FIN){ var v0=document.getElementById('anVac'); if(v0) v0.remove(); return; }
    var v=document.getElementById('anVac');
    if(!v){ v=document.createElement('div'); v.id='anVac'; v.setAttribute('role','note'); v.innerHTML=vacHTML(); }
    if(v.parentNode===wrap) return;                    // ya está: no se mueve (respeta a los otros bloques que se acomodan solos)
    var ep=document.getElementById('envioPromo'), rc=document.getElementById('hbRects');
    var ref=(ep && ep.parentNode===wrap)?ep:(rc && rc.parentNode===wrap?rc:null);
    if(ref) wrap.insertBefore(v, ref); else wrap.appendChild(v);
  }

  // ═════════════════════════════ ARMADO ═════════════════════════════
  function enInicio(){ var hp=document.getElementById('homePage'); return !!hp && hp.style.display!=='none'; }
  function armar(){
    try{
      var f=document.getElementById('hbFoto'), wrap=document.getElementById('hbWrap');
      if(!f||!wrap) return;
      H.classList.add('an');
      cielo(f); tapa(wrap); vac(wrap);
      if(enInicio()) FW.seguir(); else FW.parar();
    }catch(e){ try{ console.warn('[año nuevo]',e); }catch(_){} }
  }
  var pend=null;
  try{ new MutationObserver(function(){ if(pend) return; pend=setTimeout(function(){ pend=null; armar(); },60); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(tic,1000);
  armar(); [300,1000,2500,5000].forEach(function(ms){ setTimeout(armar,ms); });
  window._anArmar=armar;
})();
