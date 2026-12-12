/* ════════════════════════════════════════════════════════════════════
   REPORTES PRO (2026-12-04) — motor de gráficos nuevo + pestaña "Resumen"
   Archivo aparte a propósito: si no carga o falla, belle.html sigue con los
   gráficos de siempre (cada función nueva cae a la vieja si tira error).

   · Los gráficos se dibujan al ancho REAL del contenedor (texto nítido en
     el celular, se redibujan al girar/achicar) — antes era un SVG escalado.
   · Un solo eje por gráfico: lo que antes iba en "eje derecho" (%, ticket)
     ahora va en su propio panel chico debajo, con el mismo eje de tiempo.
   · Paleta validada (daltonismo + contraste) en modo oscuro y claro.
   · No calcula plata por su cuenta: usa los mismos helpers auditados de
     belle.html (_repCaja, _repCostoFactory, _repGastos, _repAparte…).
   ════════════════════════════════════════════════════════════════════ */
(function(){
"use strict";
if(window.RP) return;
var RP = window.RP = { v:"26120502" };

// ───────────────────────── utilidades ─────────────────────────
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function miles(n){ return Math.round(n||0).toLocaleString("es-AR"); }
function dec(x){ var r=Math.round(x*10)/10; return (r%1===0 ? String(r) : r.toFixed(1)).replace(".",","); }
function plata(n){ n=Math.round(n||0); return (n<0?"−":"")+"$"+miles(Math.abs(n)); }
function abrev(n){ var s=n<0?"−":""; n=Math.abs(n||0);
  if(n>=1e9) return s+dec(n/1e9)+" MM"; if(n>=1e6) return s+dec(n/1e6)+"M"; if(n>=1e4) return s+Math.round(n/1e3)+"K"; if(n>=1e3) return s+dec(n/1e3)+"K"; return s+String(Math.round(n*10)/10).replace(".",","); }
function plataAb(n){ return (n<0?"−":"")+"$"+abrev(Math.abs(n||0)); }
function fv(v,f){ if(v==null||isNaN(v)) return "—"; if(f==="pct") return dec(v)+"%"; if(f==="unid") return miles(v)+" u"; if(f==="dias") return dec(v)+" d"; if(f==="num") return miles(v); return plata(v); }
function fe(v,f){ if(f==="pct") return dec(v)+"%"; if(f==="unid"||f==="dias"||f==="num") return abrev(v); return plataAb(v); }
function num(x){ var n=parseFloat(x); return isNaN(n)?0:n; }
RP.plata=plata; RP.plataAb=plataAb; RP.esc=esc; RP.fv=fv;

// Paleta: 6 colores en orden fijo (validado: daltonismo ΔE ≥ 10, contraste ≥ 3:1 en oscuro).
var SLOT={"#c9963a":1,"#e8b86d":1,"#e4b96c":1,"#d28e05":1,"#4caf82":2,"#2f8f6a":2,"#7fd4a8":2,"#4fc38a":2,"#e0655a":3,"#e05c6e":3,"#e0b43c":3,"#5a9fd4":4,"#d4589a":5,"#9a8fd4":6,"#9a8fb5":6,"#6366f1":6,"#9b7fd4":6};
function colores(lista){
  var usados={}, out=[];
  lista.forEach(function(c){ var k=SLOT[String(c||"").toLowerCase()]; if(k && !usados[k]){ usados[k]=1; out.push(k); } else out.push(0); });
  out=out.map(function(k){ if(k) return k; for(var i=1;i<=6;i++){ if(!usados[i]){ usados[i]=1; return i; } } return 0; });
  return out.map(function(k,i){ return k ? "var(--rp"+k+")" : (lista[i]||"var(--tx3)"); });
}
RP.colores=colores;

function css(){
  if(document.getElementById("rp-css")) return;
  var st=document.createElement("style"); st.id="rp-css";
  st.textContent=
  "html{--rp1:#d28e05;--rp2:#00a888;--rp3:#e76624;--rp4:#338ced;--rp5:#e24d8b;--rp6:#9887ef;--rp-grid:rgba(255,255,255,.07);--rp-eje:rgba(255,255,255,.24);--rp-fantasma:rgba(255,255,255,.34);--rp-ok:#4fc38a;--rp-mal:#ef6b7b;--rp-okbg:rgba(79,195,138,.13);--rp-malbg:rgba(239,107,123,.13)}"+
  "html[data-theme='light']{--rp1:#d99000;--rp2:#00a583;--rp3:#ec6a2a;--rp4:#257de0;--rp5:#e0609a;--rp6:#6a4ce2;--rp-grid:rgba(30,34,48,.09);--rp-eje:rgba(30,34,48,.32);--rp-fantasma:rgba(30,34,48,.38);--rp-ok:#12814a;--rp-mal:#c93645;--rp-okbg:rgba(29,154,90,.12);--rp-malbg:rgba(214,65,79,.1)}"+
  ".rpc{position:relative;width:100%;min-height:60px}.rpc svg{display:block;width:100%;overflow:visible;font-family:inherit}.rpc svg text{font-variant-numeric:tabular-nums}"+
  ".rp-leg{display:flex;flex-wrap:wrap;gap:.3rem .45rem;margin:0 0 .55rem}"+
  ".rp-leg button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:.4rem;font:inherit;font-size:.72rem;color:var(--tx2);cursor:pointer;padding:.24rem .55rem;border:1px solid var(--bd);border-radius:999px;background:var(--sur2);line-height:1.3;-webkit-tap-highlight-color:transparent}"+
  ".rp-leg button:hover{border-color:var(--tx3)}.rp-leg button:focus-visible{outline:2px solid var(--acc);outline-offset:1px}"+
  ".rp-leg button.off{opacity:.42}.rp-leg button.off b{text-decoration:line-through}"+
  ".rp-leg i{width:10px;height:10px;border-radius:3px;flex-shrink:0}.rp-leg i.ln{height:3px;width:14px;border-radius:2px}.rp-leg i.ds{height:0;width:14px;border-top:2px dashed;background:none!important;border-radius:0}"+
  ".rp-leg b{font-weight:600;color:var(--tx)}.rp-leg small{font-size:.66rem;color:var(--tx3);font-variant-numeric:tabular-nums}"+
  ".rp-tip{position:absolute;pointer-events:none;z-index:6;background:var(--sur2);border:1px solid var(--bd);border-radius:10px;padding:.5rem .65rem;font-size:.72rem;color:var(--tx);box-shadow:0 12px 30px rgba(0,0,0,.34);display:none;min-width:158px;max-width:280px}"+
  ".rp-tip .t{font-weight:700;color:var(--tx);margin-bottom:.3rem;font-size:.72rem}"+
  ".rp-tip .r{display:flex;justify-content:space-between;align-items:center;gap:.9rem;line-height:1.55;color:var(--tx2)}.rp-tip .r b{color:var(--tx);font-variant-numeric:tabular-nums;white-space:nowrap}"+
  ".rp-tip .r i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:.4rem}.rp-tip .x{margin-top:.3rem;padding-top:.3rem;border-top:1px solid var(--bd);color:var(--tx3);font-size:.66rem;line-height:1.45}"+
  ".rp-nota{font-size:.64rem;color:var(--tx3);margin-top:.35rem;line-height:1.45}"+
  ".rp-det{margin-top:.5rem}.rp-det>summary{cursor:pointer;font-size:.68rem;color:var(--tx3);list-style:none;display:inline-flex;align-items:center;gap:.3rem;padding:.2rem 0;user-select:none}.rp-det>summary::-webkit-details-marker{display:none}"+
  ".rp-det>summary:before{content:'▸';font-size:.7rem}.rp-det[open]>summary:before{content:'▾'}.rp-det>summary:hover{color:var(--tx2)}"+
  ".rp-tw{overflow-x:auto;margin-top:.4rem;border:1px solid var(--bd);border-radius:8px}"+
  ".rp-t{width:100%;border-collapse:collapse;font-size:.68rem;font-variant-numeric:tabular-nums}.rp-t th,.rp-t td{padding:.38rem .55rem;text-align:right;white-space:nowrap;color:var(--tx2)}"+
  ".rp-t th{color:var(--tx3);font-weight:600;background:var(--sur2)}.rp-t tr+tr td{border-top:1px solid var(--bd)}"+
  ".rp-t th:first-child,.rp-t td:first-child{text-align:left;position:sticky;left:0;background:var(--sur);color:var(--tx);font-weight:600}.rp-t th:first-child{background:var(--sur2)}"+
  ".rp-t td:last-child,.rp-t th:last-child{border-left:1px solid var(--bd);color:var(--tx);font-weight:700}.rp-t td i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:.4rem}"+
  ".rp-vacio{text-align:center;color:var(--tx3);padding:1.6rem .5rem;font-size:.78rem}"+
  // barras de ranking
  ".rp-rank{display:grid;grid-template-columns:1.4rem minmax(0,1.25fr) minmax(70px,1fr) auto auto;grid-auto-flow:row dense;align-items:center;gap:.5rem .6rem;font-size:.74rem}"+
  ".rp-rk{display:contents}"+
  ".rp-rk .n{grid-column:1;color:var(--tx3);font-size:.68rem;text-align:right;font-variant-numeric:tabular-nums}.rp-rk .l{grid-column:2;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
  ".rp-rk .b{grid-column:3;height:8px;background:var(--rp-grid);border-radius:4px;overflow:hidden}.rp-rk .b i{display:block;height:100%;background:var(--rp1);border-radius:0 4px 4px 0;min-width:2px}"+
  ".rp-rk .v{grid-column:4;color:var(--tx);font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right}.rp-rk .p{grid-column:5;color:var(--tx3);font-size:.66rem;text-align:right;font-variant-numeric:tabular-nums;min-width:2.3rem}"+
  "@media(max-width:640px){.rp-rank{grid-template-columns:1.2rem minmax(0,1fr) auto auto;grid-auto-flow:row;row-gap:.2rem}.rp-rk .v{grid-column:3}.rp-rk .p{grid-column:4}.rp-rk .b{grid-column:2 / -1;height:6px;margin-bottom:.4rem}}"+
  // barra segmentada (reemplaza a la dona)
  ".rp-seg{width:100%}.rp-seg-tot{display:flex;align-items:baseline;gap:.5rem;margin-bottom:.5rem}.rp-seg-tot b{font-size:1.15rem;font-weight:700;color:var(--tx)}.rp-seg-tot span{font-size:.66rem;color:var(--tx3)}"+
  ".rp-seg-bar{display:flex;gap:2px;height:14px;border-radius:7px;overflow:hidden;background:var(--rp-grid)}.rp-seg-bar i{display:block;min-width:3px}"+
  ".rp-seg-leg{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:.34rem .6rem;margin-top:.65rem;font-size:.74rem;align-items:center;max-width:560px}"+
  ".rp-seg-leg i{width:10px;height:10px;border-radius:3px}.rp-seg-leg span{color:var(--tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rp-seg-leg b{color:var(--tx);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}.rp-seg-leg em{font-style:normal;color:var(--tx3);font-size:.68rem;text-align:right;font-variant-numeric:tabular-nums;min-width:2.4rem}"+
  // tarjetas de número
  ".rp-kpi{background:var(--sur);border:1px solid var(--bd);border-radius:12px;padding:.85rem 1rem;min-width:0;position:relative;overflow:hidden}"+
  ".rp-kpi .k{font-size:.68rem;color:var(--tx3);font-weight:600;margin-bottom:.35rem;display:flex;align-items:center;gap:.4rem;line-height:1.3}"+
  ".rp-kpi .k i{width:8px;height:8px;border-radius:2px;flex-shrink:0}"+
  ".rp-kpi .val{font-size:1.42rem;font-weight:700;color:var(--tx);line-height:1.12;letter-spacing:-.01em;word-break:break-word}"+
  ".rp-kpi.neg .val{color:var(--rp-mal)}"+
  ".rp-kpi .s{font-size:.66rem;color:var(--tx3);margin-top:.3rem;line-height:1.45}"+
  ".rp-dl{display:inline-flex;align-items:center;gap:.25rem;font-size:.66rem;font-weight:700;padding:.12rem .42rem;border-radius:999px;margin-top:.4rem;font-variant-numeric:tabular-nums}"+
  ".rp-dl.ok{color:var(--rp-ok);background:var(--rp-okbg)}.rp-dl.mal{color:var(--rp-mal);background:var(--rp-malbg)}.rp-dl.neu{color:var(--tx3);background:var(--rp-grid)}"+
  ".rp-dls{font-size:.62rem;color:var(--tx3);margin-top:.22rem;line-height:1.4}"+
  ".rp-spark{display:block;width:100%;height:30px;margin-top:.5rem;overflow:visible}"+
  "@media(prefers-reduced-motion:no-preference){.rpc.rp-in svg{animation:rpIn .45s cubic-bezier(.2,.8,.3,1) both}}@keyframes rpIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}";
  document.head.appendChild(st);
}

// ───────────────────────── montaje ─────────────────────────
var specs={}, orden=[], seq=0, agendado=false;
var nuevos=document.getElementsByClassName("rpc-n");
function reg(spec){
  css();
  var id="rpc"+(++seq); spec.id=id; spec.off={}; specs[id]=spec; orden.push(id); agendar();
  return "<div class='rpc rpc-n' id='"+id+"'></div>";
}
function agendar(){ if(agendado) return; agendado=true; (window.requestAnimationFrame||function(f){return setTimeout(f,16);})(function(){ agendado=false; montar(); }); }
var RO=null;
try{ if(window.ResizeObserver) RO=new ResizeObserver(function(ents){ ents.forEach(function(e){ var sp=specs[e.target.id]; if(!sp) return; var w=Math.round(e.contentRect.width); if(w>0 && w!==sp.w) dibujar(sp,false); }); }); }catch(e){}
function montar(){
  var l=[].slice.call(nuevos);
  l.forEach(function(el){ el.classList.remove("rpc-n"); var sp=specs[el.id]; if(!sp) return; sp.el=el; dibujar(sp,true); if(RO){ try{ RO.observe(el); }catch(e){} } });
  // limpieza: se guardan los últimos 300; los más viejos que ya no están en pantalla se sueltan
  while(orden.length>300){ var id=orden[0], sp=specs[id]; if(sp && sp.el && document.documentElement.contains(sp.el)) break; orden.shift(); if(sp && sp.el && RO){ try{ RO.unobserve(sp.el); }catch(e){} } delete specs[id]; }
}
try{ new MutationObserver(function(){ if(nuevos.length) agendar(); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
window.addEventListener("resize", function(){ if(RO) return; Object.keys(specs).forEach(function(id){ var sp=specs[id]; if(sp.el && document.documentElement.contains(sp.el)) dibujar(sp,false); }); });
function dibujar(sp, primera){
  var el=sp.el; if(!el) return;
  var w=Math.round(el.clientWidth); if(w<=0) return;
  sp.w=w;
  try{ if(sp.tipo==="xy") dibXY(sp,w); }
  catch(e){ try{ console.warn("[rp] gráfico", e); }catch(_){} if(sp.respaldo){ try{ el.innerHTML=sp.respaldo(); }catch(_e){} } return; }
  if(primera){ el.classList.add("rp-in"); setTimeout(function(){ el.classList.remove("rp-in"); }, 700); }
}

// ───────────────────────── gráfico XY (líneas, áreas, barras) ─────────────────────────
function ticks(min,max,n){
  if(!isFinite(min)) min=0; if(!isFinite(max)) max=0;
  if(min>0) min=0; if(max<0) max=0; if(max===min) max=min+1;
  var raw=(max-min)/n, exp=Math.pow(10,Math.floor(Math.log(raw)/Math.LN10)), f=raw/exp, best=10;
  [1,2,2.5,5,10].forEach(function(c){ if(c>=f-1e-9 && c<best) best=c; });
  var step=best*exp, lo=Math.floor(min/step+1e-9)*step, hi=Math.ceil(max/step-1e-9)*step; if(hi===lo) hi=lo+step;
  var t=[]; for(var v=lo; v<=hi+step*0.001; v+=step) t.push(Math.round(v*1e6)/1e6);
  return {min:lo,max:hi,step:step,ticks:t};
}
function resumenSerie(s){
  var vals=s.datos.filter(function(d){ return d!=null && !isNaN(d); });
  if(!vals.length) return "";
  var tot=vals.reduce(function(a,b){return a+b;},0);
  if(s.resumen===false) return "";
  if(s.fmt==="pct"||s.fmt==="dias"||s.promedio) return "prom. "+fv(tot/vals.length,s.fmt);
  if(s.acumulado) return fv(vals[vals.length-1],s.fmt);
  return fv(tot,s.fmt);
}
function dibXY(sp,W){
  var el=sp.el, o=sp.opts||{}, labels=sp.labels, n=labels.length, todas=sp.series, id=sp.id;
  var movil=W<560;
  var vis=todas.filter(function(s,i){ return !sp.off[i]; });
  // paneles: uno por unidad. Principal = eje izquierdo; cada formato del "eje derecho" va en su panel chico.
  var prim=vis.filter(function(s){ return s.eje!=="der"; }), der=vis.filter(function(s){ return s.eje==="der"; });
  var paneles=[];
  if(prim.length) paneles.push({series:prim, fmt:o.fmtIzq||prim[0].fmt||"money", ppal:true});
  var grupos={}, ordenG=[];
  der.forEach(function(s){ var k=(s.fmt||"pct")+(s.fmt==="pct"||!s.fmt?"":"·"+s.nombre); if(!grupos[k]){ grupos[k]=[]; ordenG.push(k); } grupos[k].push(s); });
  ordenG.forEach(function(k){ paneles.push({series:grupos[k], fmt:grupos[k][0].fmt||"pct", ppal:!paneles.length}); });
  var lineasH=o.lineasH||[];
  var hP=Math.round(Math.min(o.h||300, movil?230:320)), hS=movil?92:112, sep=30, top=18, bot=26;
  // escalas
  var plMax=0;
  paneles.forEach(function(p){
    var mn=0,mx=0; p.series.forEach(function(s){ s.datos.forEach(function(d){ if(d==null||isNaN(d)) return; if(d<mn)mn=d; if(d>mx)mx=d; }); });
    if(p.ppal) lineasH.forEach(function(l){ if(l.v<mn)mn=l.v; if(l.v>mx)mx=l.v; });
    p.h=p.ppal?hP:hS; p.t=ticks(mn,mx,p.ppal?(movil?4:5):2);
    p.t.ticks.forEach(function(v){ var L=fe(v,p.fmt).length*6.4+12; if(L>plMax) plMax=L; });
  });
  var pl=Math.max(34,Math.round(plMax)), pr=10, iw=W-pl-pr, slot=iw/Math.max(1,n);
  var x=function(i){ return pl+slot*(i+0.5); };
  var y0=top; paneles.forEach(function(p,pi){ p.y=y0; y0+=p.h+(pi<paneles.length-1?sep:0); });
  var H=y0+bot;
  function yDe(p){ return function(v){ return p.y+p.h-(v-p.t.min)/(p.t.max-p.t.min)*p.h; }; }
  var svg="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' role='img' aria-label='"+esc(todas.map(function(s){return s.nombre;}).join(", "))+"'><defs>";
  todas.forEach(function(s,i){ svg+="<linearGradient id='"+id+"g"+i+"' x1='0' y1='0' x2='0' y2='1'><stop offset='0%' style='stop-color:"+s._c+";stop-opacity:.2'/><stop offset='100%' style='stop-color:"+s._c+";stop-opacity:0'/></linearGradient>"; });
  svg+="</defs>";
  var puntos=[];   // para el hover: {serie, y(i)}
  paneles.forEach(function(p){
    var yy=yDe(p);
    if(!p.ppal) svg+="<text x='"+pl+"' y='"+(p.y-9)+"' font-size='10' style='fill:var(--tx3)'>"+esc(p.series.map(function(s){return s.nombre;}).join(" · "))+"</text>";
    p.t.ticks.forEach(function(v){
      var py=yy(v), cero=Math.abs(v)<1e-9;
      svg+="<line x1='"+pl+"' y1='"+py.toFixed(1)+"' x2='"+(W-pr)+"' y2='"+py.toFixed(1)+"' style='stroke:"+(cero?"var(--rp-eje)":"var(--rp-grid)")+"' stroke-width='1'/>";
      svg+="<text x='"+(pl-7)+"' y='"+(py+3.5).toFixed(1)+"' text-anchor='end' font-size='10' style='fill:var(--tx3)'>"+fe(v,p.fmt)+"</text>";
    });
    if(p.ppal) lineasH.forEach(function(l){
      var py=yy(l.v);
      svg+="<line x1='"+pl+"' y1='"+py.toFixed(1)+"' x2='"+(W-pr)+"' y2='"+py.toFixed(1)+"' style='stroke:var(--rp-fantasma)' stroke-width='1.4' stroke-dasharray='5 4'/>";
      if(l.label) svg+="<text x='"+(W-pr-2)+"' y='"+(py-5).toFixed(1)+"' text-anchor='end' font-size='10' style='fill:var(--tx2)'>"+esc(l.label)+" · "+fe(l.v,p.fmt)+"</text>";
    });
    // barras
    var bars=p.series.filter(function(s){ return s.tipo==="bar"; }), nb=bars.length;
    if(nb){
      var gap=2, bw=Math.max(2,Math.min(24,(slot*0.76-(nb-1)*gap)/nb)), tot=bw*nb+gap*(nb-1), b0=yy(0);
      bars.forEach(function(s,bi){
        var maxI=-1, maxV=-Infinity;
        s.datos.forEach(function(d,i){
          if(d==null||isNaN(d)) return; if(d>maxV){ maxV=d; maxI=i; }
          var py=yy(d), xx=x(i)-tot/2+bi*(bw+gap), h=Math.abs(b0-py); if(h<1 && d!==0) h=1; if(h<=0) return;
          var r=Math.min(4,bw/2,h), pos=d>=0;
          var pth = pos
            ? "M"+xx.toFixed(1)+","+b0.toFixed(1)+" V"+(b0-h+r).toFixed(1)+" Q"+xx.toFixed(1)+","+(b0-h).toFixed(1)+" "+(xx+r).toFixed(1)+","+(b0-h).toFixed(1)+" H"+(xx+bw-r).toFixed(1)+" Q"+(xx+bw).toFixed(1)+","+(b0-h).toFixed(1)+" "+(xx+bw).toFixed(1)+","+(b0-h+r).toFixed(1)+" V"+b0.toFixed(1)+" Z"
            : "M"+xx.toFixed(1)+","+b0.toFixed(1)+" V"+(b0+h-r).toFixed(1)+" Q"+xx.toFixed(1)+","+(b0+h).toFixed(1)+" "+(xx+r).toFixed(1)+","+(b0+h).toFixed(1)+" H"+(xx+bw-r).toFixed(1)+" Q"+(xx+bw).toFixed(1)+","+(b0+h).toFixed(1)+" "+(xx+bw).toFixed(1)+","+(b0+h-r).toFixed(1)+" V"+b0.toFixed(1)+" Z";
          svg+="<path d='"+pth+"' style='fill:"+s._c+"'"+(s.opacidad?" opacity='"+s.opacidad+"'":"")+"/>";
        });
        // rótulo solo en el pico de la primera serie de barras
        if(bi===0 && maxI>=0 && maxV>0 && o.valorFinal!==false && n>1){
          var lx=x(maxI)-tot/2+bw/2, ly=yy(maxV)-6, anc=lx<pl+34?"start":(lx>W-pr-34?"end":"middle");
          svg+="<text x='"+lx.toFixed(1)+"' y='"+ly.toFixed(1)+"' text-anchor='"+anc+"' font-size='10.5' font-weight='700' style='fill:var(--tx)'>"+fe(maxV,s.fmt||p.fmt)+"</text>";
        }
        puntos.push({s:s, y:yy, bar:true});
      });
    }
    // líneas y áreas
    var finales=[];
    p.series.forEach(function(s){
      if(s.tipo==="bar") return;
      var segs=[], cur=[], ult=null;
      s.datos.forEach(function(d,i){ if(d==null||isNaN(d)){ if(cur.length){ segs.push(cur); cur=[]; } return; } var pt=[x(i),yy(d),d]; cur.push(pt); ult=pt; });
      if(cur.length) segs.push(cur);
      var si=todas.indexOf(s), fant=!!s.fantasma, col=fant?"var(--rp-fantasma)":s._c;
      segs.forEach(function(sg){
        var d="M"+sg.map(function(q){ return q[0].toFixed(1)+","+q[1].toFixed(1); }).join(" L");
        if(s.tipo==="area" && sg.length>1){ var b=yy(0); svg+="<path d='"+d+" L"+sg[sg.length-1][0].toFixed(1)+","+b.toFixed(1)+" L"+sg[0][0].toFixed(1)+","+b.toFixed(1)+" Z' fill='url(#"+id+"g"+si+")'/>"; }
        if(sg.length>1) svg+="<path d='"+d+"' fill='none' style='stroke:"+col+"' stroke-width='"+(fant?1.6:2)+"' stroke-linejoin='round' stroke-linecap='round'"+((s.dash||fant)?" stroke-dasharray='5 4'":"")+(s.opacidad?" opacity='"+s.opacidad+"'":"")+"/>";
        else svg+="<circle cx='"+sg[0][0].toFixed(1)+"' cy='"+sg[0][1].toFixed(1)+"' r='3.5' style='fill:"+col+";stroke:var(--sur)' stroke-width='2'/>";
      });
      if(n<=14 && !s.sinPuntos && !fant) segs.forEach(function(sg){ if(sg.length>1) sg.forEach(function(q){ svg+="<circle cx='"+q[0].toFixed(1)+"' cy='"+q[1].toFixed(1)+"' r='3' style='fill:"+col+";stroke:var(--sur)' stroke-width='2'/>"; }); });
      if(ult && !s.sinFinal && !fant && !s.sinPuntos){ svg+="<circle cx='"+ult[0].toFixed(1)+"' cy='"+ult[1].toFixed(1)+"' r='4' style='fill:"+col+";stroke:var(--sur)' stroke-width='2'/>"; finales.push({pt:ult,s:s}); }
      puntos.push({s:s, y:yy, col:col});
    });
    // rótulo del último valor (como mucho 2 por panel, sin pisarse)
    if(o.valorFinal!==false && finales.length && finales.length<=2){
      finales.sort(function(a,b){ return a.pt[1]-b.pt[1]; });
      var prevY=-99;
      finales.forEach(function(f){
        var ly=f.pt[1]-9; if(ly<p.y+2) ly=f.pt[1]+16; if(Math.abs(ly-prevY)<13) ly=prevY+13; prevY=ly;
        var derecha=f.pt[0]>W-pr-70;
        svg+="<text x='"+(derecha?f.pt[0]-8:f.pt[0]+8).toFixed(1)+"' y='"+ly.toFixed(1)+"' text-anchor='"+(derecha?"end":"start")+"' font-size='10.5' font-weight='700' style='fill:var(--tx);paint-order:stroke;stroke:var(--sur);stroke-width:3px'>"+fe(f.pt[2],f.s.fmt||p.fmt)+"</text>";
      });
    }
  });
  // rótulos del eje X (sin girar; se saltean o se recortan según el lugar)
  var maxLen=0; labels.forEach(function(l){ var L=String(l).length; if(L>maxLen) maxLen=L; });
  var anchoLbl=maxLen*6.2+10, paso=1, recorte=0;
  if(anchoLbl>slot){ if(n<=14 && maxLen>6){ recorte=Math.max(3,Math.floor((slot-4)/6.2)); if(recorte<4){ recorte=0; paso=Math.ceil(anchoLbl/slot); } } else paso=Math.ceil(anchoLbl/slot); }
  var yX=H-8;
  for(var i=0;i<n;i++){
    var ult=i===n-1;
    if(i%paso!==0 && !(ult && (n-1)%paso>=paso*0.6)) continue;
    if(!ult && paso>1 && (n-1-i)<paso*0.6 && (n-1)%paso!==0) continue;
    var t=String(labels[i]); if(recorte && t.length>recorte) t=t.slice(0,recorte-1)+"…";
    svg+="<text x='"+x(i).toFixed(1)+"' y='"+yX+"' text-anchor='middle' font-size='10' style='fill:var(--tx3)'>"+esc(t)+"</text>";
  }
  // capa de hover
  var yA=paneles[0].y, yB=paneles[paneles.length-1].y+paneles[paneles.length-1].h;
  svg+="<line class='rp-guia' x1='0' y1='"+yA+"' x2='0' y2='"+yB+"' style='stroke:var(--rp-eje);display:none' stroke-width='1'/>";
  puntos.forEach(function(q,qi){ if(!q.bar) svg+="<circle class='rp-hp' data-q='"+qi+"' r='4.5' style='fill:"+q.col+";stroke:var(--sur);display:none' stroke-width='2'/>"; });
  svg+="<rect class='rp-hit' x='"+pl+"' y='"+yA+"' width='"+Math.max(1,iw)+"' height='"+(yB-yA)+"' fill='transparent' style='cursor:crosshair'/></svg>";
  // leyenda (con el resumen de cada serie; se puede tocar para ocultar/mostrar)
  var leg="";
  if(todas.length>1 || lineasH.length){
    leg="<div class='rp-leg'>";
    todas.forEach(function(s,i){
      var res=resumenSerie(s), cls=s.fantasma||s.dash?"ds":(s.tipo==="bar"?"":"ln");
      leg+="<button type='button' class='"+(sp.off[i]?"off":"")+"' onclick=\"RP.tog('"+id+"',"+i+")\" title='Tocá para ocultar o mostrar'><i class='"+cls+"' style='background:"+(s.fantasma?"var(--rp-fantasma)":s._c)+";border-color:"+(s.fantasma?"var(--rp-fantasma)":s._c)+"'></i><b>"+esc(s.nombre)+"</b>"+(res?"<small>"+res+"</small>":"")+"</button>";
    });
    leg+="</div>";
  } else if(todas.length===1){
    var r1=resumenSerie(todas[0]);
    if(r1) leg="<div class='rp-leg'><button type='button' style='cursor:default'><i class='"+(todas[0].tipo==="bar"?"":"ln")+"' style='background:"+todas[0]._c+"'></i><b>"+esc(todas[0].nombre)+"</b><small>"+r1+"</small></button></div>";
  }
  var nota=o.nota?"<div class='rp-nota'>"+o.nota+"</div>":"";
  var abierto=el.querySelector(".rp-det"); abierto=abierto?abierto.open:!!o.tabla;
  el.innerHTML=leg+svg+"<div class='rp-tip'></div>"+nota+tablaXY(sp,abierto);
  // eventos
  var hit=el.querySelector(".rp-hit"), tip=el.querySelector(".rp-tip"), guia=el.querySelector(".rp-guia"), hps=el.querySelectorAll(".rp-hp"), svgEl=el.querySelector("svg");
  function mover(cx,cy){
    var rc=svgEl.getBoundingClientRect(), px=cx-rc.left, i=Math.floor((px-pl)/slot); if(i<0) i=0; if(i>n-1) i=n-1;
    var gx=x(i); guia.setAttribute("x1",gx); guia.setAttribute("x2",gx); guia.style.display="block";
    for(var k=0;k<hps.length;k++){ var q=puntos[parseInt(hps[k].getAttribute("data-q"),10)], d=q.s.datos[i]; if(d==null||isNaN(d)){ hps[k].style.display="none"; continue; } hps[k].setAttribute("cx",gx); hps[k].setAttribute("cy",q.y(d)); hps[k].style.display="block"; }
    var h="<div class='t'>"+esc(String((o.labelsLargos&&o.labelsLargos[i])||labels[i]))+"</div>", hay=false;
    vis.forEach(function(s){ var d=s.datos[i]; if(d==null||isNaN(d)) return; hay=true; h+="<div class='r'><span><i style='background:"+(s.fantasma?"var(--rp-fantasma)":s._c)+"'></i>"+esc(s.nombre)+"</span><b>"+fv(d,s.fmt||(s.eje==="der"?"pct":(o.fmtIzq||"money")))+"</b></div>"; });
    if(!hay) h+="<div class='r'><span>Sin datos todavía</span></div>";
    var s0=vis[0];
    if(hay && s0 && !s0.acumulado && !s0.fantasma && s0.fmt!=="pct" && s0.fmt!=="dias" && n>1 && s0.datos[i]!=null){
      var tot=0; s0.datos.forEach(function(d){ if(d!=null&&!isNaN(d)) tot+=d; });
      if(tot>0) h+="<div class='x'>"+dec(s0.datos[i]/tot*100)+"% de "+esc(s0.nombre.toLowerCase())+" del período</div>";
    }
    if(o.tipExtra){ try{ var ex=o.tipExtra(i); if(ex) h+="<div class='x'>"+ex+"</div>"; }catch(e){} }
    tip.innerHTML=h; tip.style.display="block";
    var er=el.getBoundingClientRect(), tw=tip.offsetWidth||170, left=(cx-er.left)+14; if(left+tw>er.width) left=(cx-er.left)-tw-14; if(left<0) left=0;
    tip.style.left=left+"px"; tip.style.top=Math.max(0,(rc.top-er.top)+yA+4)+"px";
  }
  function salir(){ tip.style.display="none"; guia.style.display="none"; for(var k=0;k<hps.length;k++) hps[k].style.display="none"; }
  hit.addEventListener("mousemove", function(e){ mover(e.clientX,e.clientY); });
  hit.addEventListener("mouseleave", salir);
  hit.addEventListener("touchstart", function(e){ var t=e.touches[0]; if(t) mover(t.clientX,t.clientY); }, {passive:true});
  hit.addEventListener("touchmove", function(e){ var t=e.touches[0]; if(t) mover(t.clientX,t.clientY); }, {passive:true});
  hit.addEventListener("touchend", function(){ setTimeout(salir,1800); }, {passive:true});
}
function tablaXY(sp,abierto){
  var labels=sp.labels, o=sp.opts||{};
  if(o.sinTabla || !labels.length) return "";
  var h="<details class='rp-det'"+(abierto?" open":"")+"><summary>Ver los números</summary><div class='rp-tw'><table class='rp-t'><thead><tr><th></th>";
  labels.forEach(function(l){ h+="<th>"+esc(String(l))+"</th>"; });
  h+="<th>Total / prom.</th></tr></thead><tbody>";
  sp.series.forEach(function(s){
    var f=s.fmt||(s.eje==="der"?"pct":(o.fmtIzq||"money"));
    h+="<tr><td><i style='background:"+(s.fantasma?"var(--rp-fantasma)":s._c)+"'></i>"+esc(s.nombre)+"</td>";
    var tot=0,c=0; s.datos.forEach(function(d){ if(d==null||isNaN(d)){ h+="<td>—</td>"; return; } tot+=d; c++; h+="<td>"+fv(d,f)+"</td>"; });
    var res = !c ? "—" : ((f==="pct"||f==="dias"||s.promedio) ? fv(tot/c,f) : (s.acumulado ? fv(s.datos.filter(function(d){return d!=null&&!isNaN(d);}).pop(),f) : fv(tot,f)));
    h+="<td>"+res+"</td></tr>";
  });
  return h+"</tbody></table></div></details>";
}
RP.tog=function(id,i){ var sp=specs[id]; if(!sp) return; var visibles=sp.series.filter(function(s,k){ return !sp.off[k]; }).length; if(!sp.off[i] && visibles<=1) return; sp.off[i]=!sp.off[i]; dibujar(sp,false); };

// API: mismo contrato que el _repChartXY viejo (labels, series[{nombre,color,datos,tipo,eje,fmt,dash…}], opts)
RP.xy=function(labels, series, opts, respaldo){
  labels=labels||[]; series=(series||[]).filter(function(s){ return s && s.datos; });
  if(!labels.length || !series.length) return "<div class='rp-vacio'>Sin datos para graficar en este período</div>";
  // período en curso: los tramos del final que todavía no tienen dato en ninguna serie no se dibujan
  var fin=-1; series.forEach(function(s){ for(var k=s.datos.length-1;k>=0;k--){ if(s.datos[k]!=null && !isNaN(s.datos[k])){ if(k>fin) fin=k; break; } } });
  if(fin<0) return "<div class='rp-vacio'>Sin datos para graficar en este período</div>";
  var corte=(fin<labels.length-1 && !(opts&&opts.sinRecorte)) ? fin+1 : labels.length;
  if(corte<labels.length){ labels=labels.slice(0,corte); series=series.map(function(s){ var c={}; for(var k in s){ if(Object.prototype.hasOwnProperty.call(s,k)) c[k]=s[k]; } c.datos=s.datos.slice(0,corte); return c; }); }
  var cs=colores(series.map(function(s){ return s.color; }));
  // una serie punteada con el mismo color que otra (ej. la proyección de la misma medida) conserva ese color
  series.forEach(function(s,i){ if(!s.dash || !s.color) return; for(var j=0;j<i;j++){ if(String(series[j].color).toLowerCase()===String(s.color).toLowerCase()){ cs[i]=cs[j]; break; } } });
  var ss=series.map(function(s,i){ var c={}; for(var k in s){ if(Object.prototype.hasOwnProperty.call(s,k)) c[k]=s[k]; } c._c=cs[i]; return c; });
  return reg({tipo:"xy", labels:labels.slice(), series:ss, opts:opts||{}, respaldo:respaldo});
};

// ───────────────────────── ranking (barras horizontales) ─────────────────────────
RP.ranking=function(items, opts){
  css(); opts=opts||{}; items=items||[];
  var max=0, sum=0; items.forEach(function(it){ var v=num(it.valor); if(v>max) max=v; if(v>0) sum+=v; });
  if(!items.length || max<=0) return "<div class='rp-vacio'>Sin datos en este período</div>";
  var base=opts.total>0?opts.total:sum;
  var h="<div class='rp-rank'>";
  items.forEach(function(it,i){
    var v=num(it.valor), pct=Math.max(0,v/max*100);
    h+="<div class='rp-rk'><span class='n'>"+(i+1)+"</span><span class='l' title='"+esc(it.label)+"'>"+esc(it.label)+"</span><span class='v'>"+(it.sub!=null?it.sub:fv(v,opts.fmt))+"</span><span class='p'"+(opts.total>0?" title='Del total del período'":" title='De lo que suma esta lista'")+">"+(base>0?dec(v/base*100)+"%":"")+"</span><span class='b'><i style='width:"+pct.toFixed(1)+"%"+(opts.color?";background:"+opts.color:"")+"'></i></span></div>";
  });
  return h+"</div>";
};

// ───────────────────────── partes de un total (barra segmentada) ─────────────────────────
RP.partes=function(items, fmtFn, opts){
  css(); opts=opts||{};
  items=(items||[]).filter(function(i){ return num(i.valor)>0; });
  var F=fmtFn||plata, total=items.reduce(function(s,i){ return s+num(i.valor); },0);
  if(total<=0) return "<div class='rp-vacio'>Sin datos en este período</div>";
  var cs=colores(items.map(function(i){ return i.color; }));
  var h="<div class='rp-seg'>";
  if(!opts.sinTotal) h+="<div class='rp-seg-tot'><b>"+F(total)+"</b><span>"+esc(opts.rotulo||"total")+"</span></div>";
  h+="<div class='rp-seg-bar' role='img' aria-label='"+esc(items.map(function(i){ return i.label+" "+dec(num(i.valor)/total*100)+"%"; }).join(", "))+"'>";
  items.forEach(function(it,i){ h+="<i style='flex:"+num(it.valor)+" 1 0;background:"+cs[i]+"' title='"+esc(it.label)+": "+F(num(it.valor))+" ("+dec(num(it.valor)/total*100)+"%)'></i>"; });
  h+="</div><div class='rp-seg-leg'>";
  items.forEach(function(it,i){ h+="<i style='background:"+cs[i]+"'></i><span title='"+esc(it.label)+"'>"+esc(it.label)+"</span><b>"+F(num(it.valor))+"</b><em>"+dec(num(it.valor)/total*100)+"%</em>"; });
  return h+"</div></div>";
};

// ───────────────────────── tarjeta de número ─────────────────────────
function spark(datos, color){
  var v=(datos||[]).map(function(d){ return (d==null||isNaN(d))?null:d; }), ok=v.filter(function(d){ return d!=null; });
  if(ok.length<3) return "";
  var mn=Math.min.apply(null,ok.concat([0])), mx=Math.max.apply(null,ok); if(mx===mn) mx=mn+1;
  var n=v.length, pts=[]; v.forEach(function(d,i){ if(d==null) return; pts.push((i/(n-1)*100).toFixed(2)+","+(28-(d-mn)/(mx-mn)*26).toFixed(2)); });
  var c=color||"var(--rp1)";
  return "<svg class='rp-spark' viewBox='0 0 100 30' preserveAspectRatio='none' aria-hidden='true'><polygon points='"+pts[0].split(",")[0]+",30 "+pts.join(" ")+" "+pts[pts.length-1].split(",")[0]+",30' style='fill:"+c+";opacity:.12'/><polyline points='"+pts.join(" ")+"' fill='none' style='stroke:"+c+"' stroke-width='1.6' stroke-linejoin='round' stroke-linecap='round' vector-effect='non-scaling-stroke'/></svg>";
}
RP.spark=spark;
// opts: sub, delta (%), deltaSub, color, malo (true = que suba es malo), spark[], sparkColor, punto (color del cuadradito)
RP.kpi=function(titulo, valor, opts){
  css(); opts=opts||{};
  var neg=/--red|rp-mal|#e0[56]/.test(String(opts.color||""));
  var dl="";
  if(typeof opts.delta==="number" && isFinite(opts.delta)){
    var sube=opts.delta>=0, bien=opts.malo?!sube:sube, plano=Math.abs(opts.delta)<0.05;
    dl="<div><span class='rp-dl "+(plano?"neu":(bien?"ok":"mal"))+"'>"+(plano?"=":(sube?"▲":"▼"))+" "+dec(Math.abs(opts.delta))+"%</span></div>"+(opts.deltaSub?"<div class='rp-dls'>"+opts.deltaSub+"</div>":"");
  }
  return "<div class='rp-kpi"+(neg?" neg":"")+"'><div class='k'>"+(opts.punto?"<i style='background:"+opts.punto+"'></i>":"")+"<span>"+titulo+"</span></div><div class='val'>"+valor+"</div>"+
    (opts.sub?"<div class='s'>"+opts.sub+"</div>":"")+dl+(opts.spark?spark(opts.spark,opts.sparkColor):"")+"</div>";
};

// ───────────────────────── reemplazo de los gráficos viejos ─────────────────────────
// Cada reemplazo guarda la función vieja: si la nueva tira error, se usa la de siempre.
function reemplazar(nombre, nueva){
  var vieja=window[nombre]; if(typeof vieja!=="function") return;
  RP["_v_"+nombre]=vieja;
  window[nombre]=function(){ try{ return nueva.apply(this,arguments); }catch(e){ try{ console.warn("[rp] "+nombre+" → versión anterior", e); }catch(_){} return vieja.apply(this,arguments); } };
}
function instalar(){
  css();
  reemplazar("_repChartXY", function(labels, series, opts){
    var a=arguments, v=RP._v__repChartXY, o={};
    for(var k in (opts||{})){ if(Object.prototype.hasOwnProperty.call(opts,k)) o[k]=opts[k]; }
    // la nota vieja hablaba de "eje derecho": acá cada unidad ($, %, ticket) tiene su propio panel
    if(o.nota && /Eje izquierdo/.test(o.nota)) o.nota="Cada medida con otra unidad (%, ticket) va en su propio panel, con su escala. Tocá un nombre para ocultarlo.";
    return RP.xy(labels, series, o, function(){ return v.apply(window,a); });
  });
  reemplazar("_repChartBarras", function(items, esUnid){ return RP.ranking(items, {fmt:esUnid?"unid":"money"}); });
  reemplazar("_repChartDona", function(items, size, fmtFn){ return RP.partes(items, fmtFn); });
  reemplazar("_repKPI", function(titulo, valor, opts){ return RP.kpi(titulo, valor, opts); });
}
RP.instalar=instalar;
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", instalar); else instalar();
})();

/* ════════════════════════════════════════════════════════════════════
   PESTAÑA "RESUMEN" — todo el período en una pantalla.
   Misma cuenta que Rentabilidad (criterio de caja): usa _repCaja,
   _repCostoFactory, _repGastos y _repAparte de belle.html.
   ════════════════════════════════════════════════════════════════════ */
(function(){
"use strict";
var RP=window.RP; if(!RP || RP.resumen) return;
var esc=RP.esc, plata=RP.plata, plataAb=RP.plataAb;
function num(x){ var n=parseFloat(x); return isNaN(n)?0:n; }
function dec(x){ var r=Math.round(x*10)/10; return (r%1===0 ? String(r) : r.toFixed(1)).replace(".",","); }
function miles(n){ return Math.round(n||0).toLocaleString("es-AR"); }
function pct(a,b){ return b>0 ? a/b*100 : 0; }
function variacion(act,ant){ return ant>0 ? (act-ant)/ant*100 : undefined; }

function cssRes(){
  if(document.getElementById("rp-css-res")) return;
  var st=document.createElement("style"); st.id="rp-css-res";
  st.textContent=
  ".rp-card{background:var(--sur);border:1px solid var(--bd);border-radius:12px;padding:1rem;min-width:0}"+
  ".rp-card h4{margin:0 0 .15rem;font-size:.86rem;font-weight:700;color:var(--tx)}.rp-card .sub{font-size:.67rem;color:var(--tx3);margin-bottom:.85rem;line-height:1.45}"+
  ".rp-fila{display:grid;gap:.8rem;margin-bottom:.8rem}.rp-f5{grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))}.rp-f6{grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))}"+
  ".rp-f2{grid-template-columns:repeat(auto-fit,minmax(min(100%,430px),1fr))}.rp-f3{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}"+
  ".rp-mini{background:var(--sur);border:1px solid var(--bd);border-radius:10px;padding:.6rem .8rem;min-width:0}.rp-mini .k{font-size:.64rem;color:var(--tx3);margin-bottom:.2rem}.rp-mini .val{font-size:1rem;font-weight:700;color:var(--tx)}.rp-mini .s{font-size:.62rem;color:var(--tx3);margin-top:.12rem;line-height:1.4}"+
  // cascada: de lo cobrado a la ganancia neta
  ".rp-wf{display:grid;grid-template-columns:minmax(0,auto) minmax(60px,1fr) auto;grid-auto-flow:row dense;gap:.5rem .8rem;align-items:center;font-size:.76rem}"+
  ".rp-wf .l{grid-column:1;color:var(--tx2);white-space:nowrap}.rp-wf .l.t{color:var(--tx);font-weight:700}"+
  ".rp-wf .tr{grid-column:2;position:relative;height:14px;background:var(--rp-grid);border-radius:4px}.rp-wf .tr i{position:absolute;top:0;bottom:0;border-radius:4px;min-width:2px}"+
  ".rp-wf .v{grid-column:3;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;color:var(--tx2)}.rp-wf .v b{color:var(--tx);font-weight:700}.rp-wf .v small{color:var(--tx3);font-size:.66rem;margin-left:.4rem;display:inline-block;min-width:2.6rem}"+
  ".rp-wf .v.neg b{color:var(--rp-mal)}"+
  "@media(max-width:640px){.rp-wf{grid-template-columns:minmax(0,1fr) auto;grid-auto-flow:row;row-gap:.2rem}.rp-wf .v{grid-column:2}.rp-wf .tr{grid-column:1 / -1;height:10px;margin-bottom:.4rem}.rp-wf .l{white-space:normal}}"+
  // punto de equilibrio
  ".rp-pe{margin-top:1rem;padding-top:.9rem;border-top:1px solid var(--bd)}.rp-pe .tt{font-size:.74rem;color:var(--tx2);line-height:1.5;margin-bottom:.5rem}.rp-pe .tt b{color:var(--tx)}"+
  ".rp-pe .m{position:relative;height:10px;background:var(--rp-grid);border-radius:5px;overflow:hidden}.rp-pe .m i{position:absolute;left:0;top:0;bottom:0;border-radius:5px}"+
  ".rp-pe .e{display:flex;justify-content:space-between;font-size:.64rem;color:var(--tx3);margin-top:.3rem}"+
  // lo destacable
  ".rp-pts{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.55rem}.rp-pts li{display:flex;gap:.6rem;font-size:.76rem;color:var(--tx2);line-height:1.5}.rp-pts li>span:first-child{flex-shrink:0;width:1.2rem;text-align:center}.rp-pts b{color:var(--tx)}"+
  // mapa de calor día × hora
  ".rp-hm{display:grid;gap:2px;font-size:.6rem;color:var(--tx3);align-items:center}.rp-hm .c{height:20px;border-radius:3px;background:var(--rp-grid)}.rp-hm .h{text-align:center}.rp-hm .d{padding-right:.4rem;white-space:nowrap}"+
  ".rp-hm-leg{display:flex;align-items:center;gap:.4rem;font-size:.62rem;color:var(--tx3);margin-top:.6rem}.rp-hm-leg i{width:16px;height:10px;border-radius:2px;background:var(--rp1)}"+
  ".rp-aviso{font-size:.72rem;color:var(--tx2);background:var(--rp-malbg);border:1px solid var(--rp-mal);border-radius:10px;padding:.6rem .8rem;margin-bottom:.8rem;line-height:1.5}"+
  ".rp-ayuda{margin:.2rem 0 .9rem}.rp-ayuda>summary{cursor:pointer;font-size:.68rem;color:var(--tx3);list-style:none}.rp-ayuda>summary::-webkit-details-marker{display:none}.rp-ayuda>summary:before{content:'ⓘ ';}";
  document.head.appendChild(st);
}

// Cascada: pasos [{label, valor, tipo:'total'|'resta'|'sub'}], base = primer total
RP.cascada=function(pasos){
  cssRes();
  var base=0; pasos.forEach(function(p){ if(p.tipo==="total" && !base) base=num(p.valor); });
  if(base<=0) return "<div class='rp-vacio'>Sin cobros en este período</div>";
  var acum=0, h="<div class='rp-wf'>";
  pasos.forEach(function(p){
    var v=num(p.valor), izq, ancho, col;
    if(p.tipo==="total"){ acum=v; izq=0; ancho=v; col="var(--rp1)"; }
    else if(p.tipo==="resta"){ izq=acum-v; ancho=v; acum=acum-v; col="var(--rp3)"; }
    else { izq=0; ancho=acum; col="var(--rp2)"; v=acum; }
    var neg=(p.tipo==="sub" && acum<0);
    var a=Math.max(0,Math.min(100,izq/base*100)), w=Math.max(0,Math.min(100-a,ancho/base*100));
    h+="<div class='l"+(p.tipo!=="resta"?" t":"")+"'>"+(p.tipo==="resta"?"− ":(p.tipo==="sub"?"= ":""))+esc(p.label)+"</div>"+
       "<div class='v"+(neg?" neg":"")+"'><b>"+(p.tipo==="resta"?"−":"")+plata(v)+"</b><small>"+dec(v/base*100)+"%</small></div>"+
       "<div class='tr'><i style='left:"+a.toFixed(2)+"%;width:"+(neg?0:w).toFixed(2)+"%;background:"+col+(p.tipo==="resta"?";opacity:.85":"")+"'></i></div>";
  });
  return h+"</div>";
};

function totales(ventas, gastos, cj, rg, cf){
  var fact=0, costo=0, unid=0;
  cj.todo.forEach(function(v){
    var cu=v._extra?0:(cf.costoUnit(v)||0);
    fact+=cj.fact(v); costo+=cj.costo(v,cu); unid+=(v._extra||String(v.segmento||"").toLowerCase()==="financiacion"||String(v.segmento||"").toLowerCase()==="envio")?0:(parseInt(v.cantidad)||0);   // una cuota o el cobro de un envío no es una unidad
  });
  var gasto=(gastos||[]).reduce(function(s,g){ return s+num(g.monto); },0);
  var ap=_repAparte(rg, cf.costoUnit);
  fact-=ap.devol; costo-=ap.devolCosto;
  var tk=_repTicket(ventas), sinN=0, sinF=0;
  ventas.forEach(function(v){ if(cf.sinCosto(v) && num(v.total)>0){ sinN++; sinF+=num(v.total); } });
  var bruta=fact-costo, neta=bruta-gasto-ap.retiros;
  return { fact:fact, costo:costo, unid:unid, gasto:gasto, nGastos:(gastos||[]).length, ap:ap, bruta:bruta, neta:neta, tk:tk, sinN:sinN, sinF:sinF };
}
function serie(items, rango, fn){ var g=window._repPanoGroup; window._repPanoGroup="auto"; try{ return _repSerieTiempo(items, rango, fn); } finally { window._repPanoGroup=g; } }
function restar(a,b){ return a.map(function(v,i){ return v==null ? null : v-(b[i]||0); }); }
function acumular(a){ var s=0; return a.map(function(v){ if(v==null) return null; s+=v; return s; }); }
function agrupar(items, claveFn, valorFn){ var m={}; items.forEach(function(it){ var k=claveFn(it); if(k==null||k==="") return; m[k]=(m[k]||0)+(valorFn(it)||0); }); return Object.keys(m).map(function(k){ return {k:k, v:m[k]}; }).sort(function(a,b){ return b.v-a.v; }); }
function topCon(lista, n, otros){ if(lista.length<=n) return lista; var cab=lista.slice(0,n-1), resto=0; lista.slice(n-1).forEach(function(x){ resto+=x.v; }); cab.push({k:otros||"Otros", v:resto}); return cab; }
function card(titulo, sub, cuerpo){ return "<div class='rp-card'><h4>"+titulo+"</h4>"+(sub?"<div class='sub'>"+sub+"</div>":"<div style='height:.6rem'></div>")+cuerpo+"</div>"; }
function mini(k, v, s){ return "<div class='rp-mini'><div class='k'>"+k+"</div><div class='val'>"+v+"</div>"+(s?"<div class='s'>"+s+"</div>":"")+"</div>"; }
var DIAS=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

RP._resSeq=0;
RP.resumen=function(){
  cssRes();
  var el=document.getElementById("_repContenido"); if(!el) return;
  var turno=++RP._resSeq;
  var per=window._repPeriodo, cmp=_repComparativa(per), r=cmp.r, rAnt={desde:cmp.rAnt.desde, hasta:cmp.hastaTramo};
  function q(rg){ return "&created_at=gte."+rg.desde.toISOString()+"&created_at=lt."+rg.hasta.toISOString(); }
  function opc(p,def){ return Promise.resolve(p).then(function(x){ return Array.isArray(x)?x:def; }).catch(function(){ return def; }); }
  Promise.all([
    apiGetAll("ventas","select=*&"+_REP_ESTADOS_V+q(r)),
    apiGetAll("ventas","select=id,producto_id,producto_nombre,cantidad,total,costo_unit,vendedor_id,segmento,nro_orden,combo_id,created_at,forma_cobro,origen&"+_REP_ESTADOS_V+q(rAnt)),
    _repGastos(q(r)),
    _repGastos(q(rAnt)),
    _repProdsCosto(),
    opc(apiGet("combos","select=id,nombre,combo_items(producto_id,cantidad,es_decan)&limit=2000"),[]),
    _repObtenerAplicaciones(),
    opc(apiGetAll("pedidos_catalogo","select=id,nro_orden,total,cliente_id,created_at,estado&estado=neq.cancelado"+q(r)),[]),
    opc(apiGetAll("clientes","select=id,nombre,apellido&limit=6000"),[]),
    (typeof _repPedidosTransferidos==="function" ? _repPedidosTransferidos() : Promise.resolve({}))
  ]).then(function(d){
    if(turno!==RP._resSeq || window._repTab!=="resumen") return;
    var vAct=Array.isArray(d[0])?d[0]:[], vAnt=Array.isArray(d[1])?d[1]:[], gAct=d[2]||[], gAnt=d[3]||[], prods=d[4]||[], combos=d[5], apps=d[6]||[], pedidos=d[7], clientes=d[8];
    if(!prods.length) throw new Error("No se pudieron leer los costos de los productos");
    var cf=_repCostoFactory(prods, combos);
    var caja=_repCaja(apps, vAct, r, cf), cajaAnt=_repCaja(apps, vAnt, rAnt, cf);
    var T=totales(vAct, gAct, caja, r, cf), A=totales(vAnt, gAnt, cajaAnt, rAnt, cf);
    var ganDe=function(cj){ return function(v){ var cu=v._extra?0:(cf.costoUnit(v)||0); return cj.fact(v)-cj.costo(v,cu); }; };

    // ── series del período (las devoluciones bajan lo cobrado el día que se devolvieron) ──
    var sCob=serie(caja.todo, r, function(v){ return caja.fact(v); }), labels=sCob.labels;
    var sDev=serie(T.ap.filas, r, function(f){ return f.monto; }).datos, sDevC=serie(T.ap.filas, r, function(f){ return f.costo; }).datos;
    var cob=restar(sCob.datos, sDev);
    var gan=restar(serie(caja.todo, r, ganDe(caja)).datos, sDev.map(function(v,i){ return (v||0)-(sDevC[i]||0); }));
    var gasDia=serie(gAct, r, function(g){ return num(g.monto); }).datos;
    var capDia=serie(T.ap.filasRet, r, function(f){ return f.monto; }).datos;
    var neta=gan.map(function(v,i){ return v==null ? null : v-(gasDia[i]||0)-(capDia[i]||0); });
    // mismo tramo del período anterior, alineado por posición
    var sAnt=serie(cajaAnt.todo, rAnt, function(v){ return cajaAnt.fact(v); }).datos;
    var sAntDev=serie(A.ap.filas, rAnt, function(f){ return f.monto; }).datos;
    var cobAnt=labels.map(function(_,i){ return i<sAnt.length && sAnt[i]!=null ? sAnt[i]-(sAntDev[i]||0) : null; });
    var nTramos=cob.filter(function(v){ return v!=null; }).length;
    var grupo=(function(){ var g=window._repPanoGroup; window._repPanoGroup="auto"; try{ return _repPanoGroupEff(r); } finally { window._repPanoGroup=g; } })();
    var porQue={dia:"por día", semana:"por semana", mes:"por mes", anio:"por año"}[grupo]||"";

    var h="";
    h+=_repHeaderSeccion("🧭 Resumen","resumen");
    h+="<details class='rp-ayuda'><summary>Cómo se calculan estos números</summary>"+_repGlosarioBases()+"</details>";
    if(T.sinN>0) h+="<div class='rp-aviso'>⚠️ <b>"+T.sinN+" venta"+(T.sinN===1?"":"s")+" sin costo cargado</b> por "+plata(T.sinF)+": cuentan como ganancia pura hasta que el producto tenga costo. Revisalas en Márgenes.</div>";

    // ── tarjetas principales ──
    var eti=cmp.etiqueta;
    h+="<div class='rp-fila rp-f5'>";
    h+=RP.kpi("Cobrado (caja)", plata(T.fact), { punto:"var(--rp1)", sub:T.tk.pedidos+" pedido"+(T.tk.pedidos===1?"":"s")+" · "+miles(T.unid)+" unidades"+(caja.extraMonto>0?" · "+plataAb(caja.extraMonto)+" por cuenta corriente":""), delta:variacion(T.fact,A.fact), deltaSub:eti+" · antes "+plata(A.fact), spark:nTramos>=3?cob:null });
    h+=RP.kpi("Ganancia bruta", plata(T.bruta), { punto:"var(--rp2)", color:T.bruta<0?"var(--red)":"", sub:"Margen "+dec(pct(T.bruta,T.fact))+"% · costo de la mercadería "+plata(T.costo), delta:variacion(T.bruta,A.bruta), deltaSub:"antes "+plata(A.bruta), spark:nTramos>=3?gan:null, sparkColor:"var(--rp2)" });
    h+=RP.kpi("Gastos operativos", plata(T.gasto), { punto:"var(--rp3)", malo:true, sub:T.nGastos+" gasto"+(T.nGastos===1?"":"s")+" aprobado"+(T.nGastos===1?"":"s")+" · "+dec(pct(T.gasto,T.fact))+"% de lo cobrado", delta:variacion(T.gasto,A.gasto), deltaSub:"antes "+plata(A.gasto) });
    h+=RP.kpi("Capital / sueldos del equipo", plata(T.ap.retiros), { punto:"var(--rp5)", sub:(T.ap.nRet?T.ap.nRet+" retiro"+(T.ap.nRet===1?"":"s")+" de capital de socios":"Sin retiros en el período")+" · también resta de la neta", malo:true, delta:variacion(T.ap.retiros,A.ap.retiros), deltaSub:"antes "+plata(A.ap.retiros) });
    h+=RP.kpi("Ganancia neta", plata(T.neta), { punto:"var(--rp2)", color:T.neta<0?"var(--red)":"", sub:"Bruta − gastos − capital · queda el "+dec(pct(T.neta,T.fact))+"% de lo cobrado", delta:(A.neta>0?variacion(T.neta,A.neta):undefined), deltaSub:"antes "+plata(A.neta), spark:nTramos>=3?acumular(neta):null, sparkColor:"var(--rp2)" });
    h+="</div>";

    // ── datos chicos ──
    var ritmo=T.fact/Math.max(0.5,cmp.diasTrans), mejorI=-1; cob.forEach(function(v,i){ if(v!=null && (mejorI<0 || v>cob[mejorI])) mejorI=i; });
    var cliPed={}; pedidos.forEach(function(p){ if(p.cliente_id) cliPed[p.cliente_id]=1; });
    h+="<div class='rp-fila rp-f6'>";
    h+=mini("Ticket promedio", plata(T.tk.ticket), "por pedido · antes "+plata(A.tk.ticket));
    h+=mini("Precio promedio por unidad", plata(T.tk.porUnidad), miles(T.unid)+" unidades vendidas");
    h+=mini("Ritmo", plata(ritmo)+" <span style='font-size:.66rem;font-weight:500;color:var(--tx3)'>por día</span>", dec(cmp.diasTrans)+" de "+cmp.diasTot+" día"+(cmp.diasTot===1?"":"s"));
    if(cmp.enCurso && cmp.diasTot>1) h+=mini("Si sigue así, cierra en", plata(T.fact/Math.max(0.02,cmp.frac)), "proyección simple al ritmo de hoy");
    else if(mejorI>=0 && nTramos>1) h+=mini("Mejor "+({dia:"día",semana:"semana",mes:"mes",anio:"año"}[grupo]||"tramo"), plata(cob[mejorI]), labels[mejorI]);
    h+=mini("Pedidos tomados", String(pedidos.length), Object.keys(cliPed).length+" clientes distintos · sin cancelados");
    h+=mini("Devoluciones", plata(T.ap.devol), T.ap.nDev ? T.ap.nDev+" · ya restadas de lo cobrado" : "ninguna en el período");
    h+="</div>";

    // ── cascada + lo destacable ──
    var fijos=T.gasto+T.ap.retiros, mg=T.fact>0?T.bruta/T.fact:0, pe=mg>0?fijos/mg:0;
    var wf=RP.cascada([
      {label:"Cobrado", valor:T.fact, tipo:"total"},
      {label:"Costo de la mercadería", valor:T.costo, tipo:"resta"},
      {label:"Ganancia bruta", tipo:"sub"},
      {label:"Gastos operativos", valor:T.gasto, tipo:"resta"},
      {label:"Capital / sueldos del equipo", valor:T.ap.retiros, tipo:"resta"},
      {label:"Ganancia neta", tipo:"sub"}
    ]);
    if(pe>0 && T.fact>0){
      var llego=T.fact>=pe;
      wf+="<div class='rp-pe'><div class='tt'>Para cubrir gastos y sueldos de este período hay que cobrar <b>"+plata(pe)+"</b> (con el margen actual de "+dec(mg*100)+"%). "+(llego?"Ya está cubierto: lo que entra de acá en más deja ganancia. Van <b>"+plata(T.fact-pe)+"</b> por encima.":"Faltan <b>"+plata(pe-T.fact)+"</b> para llegar.")+"</div>"+
        "<div class='m'><i style='width:"+Math.min(100,T.fact/pe*100).toFixed(1)+"%;background:"+(llego?"var(--rp2)":"var(--rp1)")+"'></i></div><div class='e'><span>$0</span><span>"+dec(Math.min(999,T.fact/pe*100))+"% del punto de equilibrio</span><span>"+plataAb(pe)+"</span></div></div>";
    }
    // productos (por lo vendido, línea completa) y marcas
    var porProd={}, porMarca={};
    vAct.forEach(function(v){
      var seg=String(v.segmento||"").toLowerCase(); if(seg==="financiacion"||seg==="envio") return;
      var t=num(v.total), c=(cf.costoUnit(v)||0)*(parseInt(v.cantidad)||0), k=v.producto_id||v.producto_nombre; if(!k) return;
      var o=porProd[k]||(porProd[k]={n:v.producto_nombre||("ID "+k), fact:0, gan:0, unid:0}); o.fact+=t; o.gan+=t-c; o.unid+=parseInt(v.cantidad)||0;
      var p=cf.producto(v), m=(p&&p.empresa) ? String(p.empresa).trim() : ""; if(!m){ var pn=String(v.producto_nombre||""); m=pn.indexOf(" - ")>0 ? pn.split(" - ")[0].trim() : "Sin marca"; }
      porMarca[m]=(porMarca[m]||0)+t;
    });
    var lp=Object.keys(porProd).map(function(k){ return porProd[k]; });
    var topGan=lp.slice().sort(function(a,b){ return b.gan-a.gan; }).slice(0,8), topUnid=lp.slice().sort(function(a,b){ return b.unid-a.unid; }).slice(0,8);
    var gCat=agrupar(gAct, function(g){ return _repGastoCat(g); }, function(g){ return num(g.monto); });
    var pts=[];
    var dv=variacion(T.fact,A.fact);
    pts.push(["💵","Entraron <b>"+plata(T.fact)+"</b>"+(dv!==undefined?", "+(dv>=0?"un <b>"+dec(dv)+"% más</b>":"un <b>"+dec(Math.abs(dv))+"% menos</b>")+" que en "+eti.replace(/^vs /,"")+" ("+plata(A.fact)+")":"")+"."]);
    if(T.fact>0) pts.push(["🧮","De cada $100 que entran, <b>$"+dec(pct(T.costo,T.fact))+"</b> son costo de la mercadería, <b>$"+dec(pct(T.gasto,T.fact))+"</b> gastos, <b>$"+dec(pct(T.ap.retiros,T.fact))+"</b> sueldos del equipo y "+(T.neta>=0?"quedan <b>$"+dec(pct(T.neta,T.fact))+"</b> limpios":"faltan <b>$"+dec(pct(-T.neta,T.fact))+"</b> para cubrir todo")+"."]);
    if(mejorI>=0 && nTramos>2) pts.push(["📅",({dia:"El mejor día fue el",semana:"La mejor semana fue la del",mes:"El mejor mes fue",anio:"El mejor año fue"}[grupo]||"El mejor tramo fue")+" <b>"+esc(labels[mejorI])+"</b> con "+plata(cob[mejorI])+" ("+dec(pct(cob[mejorI],T.fact))+"% del período)."]);
    if(topGan.length && topGan[0].gan>0) pts.push(["🏆","El producto que más plata dejó: <b>"+esc(topGan[0].n)+"</b>, "+plata(topGan[0].gan)+" de ganancia en "+topGan[0].unid+" u."]);
    if(caja.extraMonto>0) pts.push(["📒","<b>"+plata(caja.extraMonto)+"</b> ("+dec(pct(caja.extraMonto,T.fact))+"%) entró por pagos de cuenta corriente ("+caja.extraN+" pago"+(caja.extraN===1?"":"s")+")."]);
    if(gCat.length) pts.push(["💸","El gasto más grande fue <b>"+esc(gCat[0].k)+"</b>: "+plata(gCat[0].v)+" ("+dec(pct(gCat[0].v,T.gasto))+"% de los gastos operativos)."]);
    var dm=(A.fact>0&&T.fact>0) ? pct(T.bruta,T.fact)-pct(A.bruta,A.fact) : null;
    if(dm!==null && Math.abs(dm)>=0.5) pts.push([dm>0?"📈":"📉","El margen bruto "+(dm>0?"subió":"bajó")+" <b>"+dec(Math.abs(dm))+" puntos</b>: de "+dec(pct(A.bruta,A.fact))+"% a "+dec(pct(T.bruta,T.fact))+"%."]);
    var lista="<ul class='rp-pts'>"+pts.map(function(p){ return "<li><span>"+p[0]+"</span><span>"+p[1]+"</span></li>"; }).join("")+"</ul>";
    h+="<div class='rp-fila rp-f2'>"+card("De lo cobrado a lo que queda","Cada renglón le saca un pedazo a lo que entró. El % es sobre lo cobrado.",wf)+card("En pocas palabras","Lo más importante del período, calculado con los mismos números de abajo.",lista)+"</div>";

    // ── evolución ──
    if(nTramos>=2){
      h+="<div class='rp-fila'>"+card("Cobrado y ganancia "+porQue,"Lo que entró en cada tramo y cuánto fue ganancia bruta. Tocá el gráfico para ver el detalle; tocá un nombre para ocultarlo.",
        RP.xy(labels,[{nombre:"Cobrado",color:"#c9963a",datos:cob,tipo:"bar"},{nombre:"Ganancia bruta",color:"#4caf82",datos:gan,tipo:"bar"}],{h:300,
          tipExtra:function(i){ var x=[]; if(cob[i]>0) x.push("Margen "+dec(pct(gan[i],cob[i]))+"%"); if(gasDia[i]>0) x.push("Gastos "+plata(gasDia[i])); if(capDia[i]>0) x.push("Capital "+plata(capDia[i])); return x.join(" · "); }}))+"</div>";
      var acA=acumular(cob), acB=acumular(cobAnt), hayAnt=cobAnt.some(function(v){ return v>0; });
      var ser=[{nombre:"Este período",color:"#c9963a",datos:acA,tipo:"area",acumulado:true}];
      if(hayAnt) ser.push({nombre:"Período anterior (mismo tramo)",color:"#9a8fb5",datos:acB,fantasma:true,acumulado:true,sinPuntos:true});
      var acN=acumular(neta);
      h+="<div class='rp-fila rp-f2'>"+card("Acumulado contra el período anterior","Cómo viene sumándose lo cobrado. Si la línea dorada va por arriba de la punteada, vas mejor que la vez pasada.",RP.xy(labels,ser,{h:260}))+
        card("Ganancia neta acumulada","Ganancia bruta menos gastos y capital, sumada tramo a tramo. Los escalones para abajo son los días de gastos o retiros.",RP.xy(labels,[{nombre:"Ganancia neta acumulada",color:"#4caf82",datos:acN,tipo:"area",acumulado:true}],{h:260}))+"</div>";
    }

    // ── de dónde viene la plata ──
    var FORMAS={efectivo:["Efectivo","#4caf82"], transferencia:["Transferencia","#c9963a"], tarjeta:["Tarjeta","#5a9fd4"]};
    var mForma=agrupar(caja.todo, function(v){ var f=String(v.forma_cobro||"").toLowerCase(); return FORMAS[f]?f:"otro"; }, function(v){ return caja.fact(v); });
    var iForma=mForma.map(function(x){ return {label:FORMAS[x.k]?FORMAS[x.k][0]:"Otra / sin dato", valor:x.v, color:FORMAS[x.k]?FORMAS[x.k][1]:"#9a8fb5"}; });
    var mSeg=topCon(agrupar(caja.todo, function(v){ return _labelSegmento(_normalizarSegmento(v.segmento)); }, function(v){ return caja.fact(v); }),6);
    var transf=d[9]||{}, CANAL={web:"Web (pidió el cliente)", transf:"Transferidas entre vendedores", propias:"Cargadas por el vendedor"};
    var mCanal=agrupar(caja.todo, function(v){ var c=(typeof _repCanalVenta==="function") ? _repCanalVenta(v, transf) : "propias"; return CANAL[c]||CANAL.propias; }, function(v){ return caja.fact(v); });
    var mVend=agrupar(caja.todo, function(v){ return String(_repNombreVendedor(v.vendedor_id)).replace(/<[^>]+>/g,"")||"Sin vendedor"; }, function(v){ return caja.fact(v); });
    function aItems(m){ return m.map(function(x){ return {label:x.k, valor:x.v}; }); }
    h+="<div class='rp-fila rp-f2'>"+card("Cómo pagaron","Lo cobrado según la forma de pago.",RP.partes(iForma,null,{sinTotal:true}))+card("Por dónde entró","Según quién cargó el pedido: el cliente por la web, el vendedor, o transferido de otro vendedor.",RP.partes(aItems(mCanal),null,{sinTotal:true}))+"</div>";
    h+="<div class='rp-fila rp-f2'>"+card("Por tipo de venta","Minorista, mediano, mayorista, decants, combos.",RP.partes(aItems(mSeg),null,{sinTotal:true}))+card("Quién cobró","Lo cobrado por cada vendedor en el período.",RP.partes(aItems(mVend),null,{sinTotal:true}))+"</div>";

    // ── rankings ──
    var lMarca=Object.keys(porMarca).map(function(k){ return {label:k, valor:porMarca[k], sub:plata(porMarca[k])}; }).sort(function(a,b){ return b.valor-a.valor; }).slice(0,8);
    var totVend=0; lp.forEach(function(p){ totVend+=p.fact; });
    var nomCli={}; clientes.forEach(function(c){ nomCli[c.id]=((c.nombre||"")+" "+(c.apellido||"")).trim(); });
    var lCli=agrupar(pedidos, function(p){ return p.cliente_id; }, function(p){ return num(p.total); }).slice(0,8).map(function(x){ return {label:nomCli[x.k]||("Cliente "+x.k), valor:x.v, sub:plata(x.v)}; });
    var totPed=0; pedidos.forEach(function(p){ totPed+=num(p.total); });
    h+="<div class='rp-fila rp-f2'>"+
      card("Productos que más plata dejaron","Ganancia (venta menos costo) de lo vendido en el período.",RP.ranking(topGan.filter(function(p){ return p.gan>0; }).map(function(p){ return {label:p.n, valor:p.gan, sub:plata(p.gan)}; }),{color:"var(--rp2)"}))+
      card("Productos más vendidos","Por unidades.",RP.ranking(topUnid.map(function(p){ return {label:p.n, valor:p.unid, sub:miles(p.unid)+" u"}; }),{total:T.unid}))+"</div>";
    h+="<div class='rp-fila rp-f2'>"+
      card("Marcas que más vendieron","Por plata vendida.",RP.ranking(lMarca,{total:totVend}))+
      card("Clientes que más pidieron","Pedidos tomados en el período (web y vendedores), sin cancelados.",RP.ranking(lCli,{total:totPed,color:"var(--rp4)"}))+"</div>";

    // ── gastos + cuándo se vende ──
    var cuerpoG=RP.ranking(gCat.slice(0,8).map(function(g){ return {label:g.k.charAt(0)+g.k.slice(1).toLowerCase(), valor:g.v, sub:plata(g.v)}; }),{total:T.gasto,color:"var(--rp3)"});
    if(T.ap.retiros>0) cuerpoG+="<div class='rp-nota' style='margin-top:.7rem'>Aparte: <b style='color:var(--tx)'>"+plata(T.ap.retiros)+"</b> de capital / sueldos del equipo ("+T.ap.nRet+"), que también resta de la ganancia neta.</div>";
    var bloques=card("En qué se fue la plata","Gastos operativos aprobados, por categoría.",cuerpoG);
    // ventas por día de semana y hora (hora real en que se registró cada pedido cobrado)
    var visto={}, porDH={}, porH={}, maxC=0, hMin=24, hMax=0, nPed=0;
    vAct.forEach(function(v){ var k=v.nro_orden||("#"+v.id); if(visto[k]) return; visto[k]=1; var dt=new Date(v.created_at); if(isNaN(dt)) return; var hh=dt.getHours(), dd=dt.getDay(), kk=dd+"-"+hh; porDH[kk]=(porDH[kk]||0)+1; porH[hh]=(porH[hh]||0)+1; if(porDH[kk]>maxC) maxC=porDH[kk]; nPed++; });
    for(var hx=0;hx<24;hx++){ if((porH[hx]||0)>=Math.max(1,nPed*0.01)){ if(hx<hMin) hMin=hx; if(hx>hMax) hMax=hx; } }
    if(nPed>=15 && hMax>hMin){
      var cols=hMax-hMin+1, hm="<div class='rp-hm' style='grid-template-columns:auto repeat("+cols+",minmax(0,1fr))'><div></div>";
      for(var c=hMin;c<=hMax;c++) hm+="<div class='h'>"+c+"</div>";
      [1,2,3,4,5,6,0].forEach(function(dd){
        hm+="<div class='d'>"+DIAS[dd]+"</div>";
        for(var c2=hMin;c2<=hMax;c2++){ var n=porDH[dd+"-"+c2]||0; hm+="<div class='c' title='"+DIAS[dd]+" "+c2+" hs: "+n+" pedido"+(n===1?"":"s")+"'"+(n?" style='background:var(--rp1);opacity:"+(0.18+0.82*n/maxC).toFixed(2)+"'":"")+"></div>"; }
      });
      hm+="</div><div class='rp-hm-leg'><span>menos</span><i style='opacity:.25'></i><i style='opacity:.5'></i><i style='opacity:.75'></i><i></i><span>más pedidos cobrados · pico: "+maxC+" en una hora</span></div>";
      bloques+=card("Cuándo se cobra","Día de la semana y hora en que se registró cada pedido cobrado ("+nPed+").",hm);
    }
    h+="<div class='rp-fila rp-f2'>"+bloques+"</div>";
    h+=_repNotaCaja(caja, fmt);
    el.innerHTML=h;
  }).catch(function(e){
    if(turno!==RP._resSeq || window._repTab!=="resumen") return;
    try{ console.error("[rp] resumen", e); }catch(_){}
    el.innerHTML="<div class='rp-card' style='text-align:center;padding:2rem 1rem'><div style='font-size:.9rem;font-weight:700;color:var(--tx);margin-bottom:.4rem'>No se pudo armar el resumen</div><div style='font-size:.76rem;color:var(--tx3);margin-bottom:1rem'>"+esc((e&&e.message)||"Revisá la conexión")+". No se muestra nada para no darte números incompletos.</div><button class='btn btn-a' onclick='RP.resumen()'>Reintentar</button></div>";
  });
};
})();
