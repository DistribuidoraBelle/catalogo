/* Sale de belle.html (2026-12-10): se baja recién la primera vez que se abre (antes se bajaba y armaba siempre al entrar al panel). */

/* ===== BELLE · Generador de publicidad Instagram (Feed 2160x2160) · v3 multi-modelo ===== */
(function(){
  if(window.belleIGAbrir && !window.belleIGAbrir._diferido) return;
  var WEB='www.distribuidorabelle.com';
  var NOTAS_EMOJI={
    "bergamota":"🍋","limon":"🍋","naranja":"🍊","mandarina":"🍊","pomelo":"🍊","toronja":"🍊","yuzu":"🍋","lima":"🍈","citricos":"🍋",
    "rosa":"🌹","jazmin":"🌼","peonia":"🌸","lavanda":"💜","lirio":"🌷","iris":"💜","geranio":"🌺","ylang ylang":"🌼","nardos":"🤍","tuberosa":"🤍","violeta":"💜","azahar":"🌸","gardenia":"🤍","fresia":"🌸","magnolia":"🤍",
    "sandalo":"🪵","cedro":"🌲","madera":"🪵","maderas":"🪵","oud":"🪵","gaiac":"🪵","abedul":"🌲",
    "pimienta":"⚫","pimienta rosa":"🌶️","cardamomo":"🫛","canela":"🪵","nuez moscada":"🌰","clavo":"🟤","jengibre":"🫚","azafran":"🌺","comino":"🟤",
    "manzana":"🍎","pina":"🍍","frambuesa":"🫐","grosella negra":"🫐","durazno":"🍑","melocoton":"🍑","fresa":"🍓","frutilla":"🍓","ciruela":"🟣","pera":"🍐","lichi":"🤍","cereza":"🍒","mango":"🥭","coco":"🥥","melon":"🍈","maracuya":"🟡","frutas rojas":"🍒","frutas tropicales":"🍹",
    "ambar":"🟠","ambar gris":"🟠","ambroxan":"🤍","almizcle":"🤍","almizcle blanco":"🤍","musgo de roble":"🍃","musgo":"🍃","pachuli":"🍃",
    "vainilla":"🍦","haba tonka":"🌰","tonka":"🌰","incienso":"🕯️","ladano":"🪨","cuero":"🟫","praline":"🍬","almendra":"🌰","caramelo":"🍬","chocolate":"🍫","cacao":"🍫","cafe":"☕","miel":"🍯","datiles":"🟤","tabaco":"🍂","ron":"🥃",
    "menta":"🌿","salvia":"🌿","romero":"🌿","albahaca":"🌿","enebro":"🌲","vetiver":"🌿","higuera":"🌿","notas verdes":"🍃","notas marinas":"🌊","marino":"🌊","acuatico":"🌊"
  };

  /* ---- fuentes ---- */
  (function(){
    if(document.getElementById('belle-ig-fonts'))return;
    var l=document.createElement('link');l.id='belle-ig-fonts';l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Bodoni+Moda:ital,wght@0,400;0,600;0,700;0,800;1,500&family=Jost:wght@300;400;500;600&family=Marcellus&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap';
    document.head.appendChild(l);
  })();

  /* ====== normalización / notas ====== */
  function normNota(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,' ').replace(/\s+/g,' ').trim();}
  var _norm=normNota;
  function loadNotasMaestras(){
    if(window._belleIGNotasMap) return Promise.resolve(window._belleIGNotasMap);
    var p;
    if(typeof apiGet==='function'){ p=apiGet('notas_maestras','select=clave,foto_url&limit=2000'); }
    else if(typeof SB_URL!=='undefined'){ p=fetch(SB_URL+'/rest/v1/notas_maestras?select=clave,foto_url&limit=2000',{headers:{apikey:SB_KEY,Authorization:'Bearer '+(_authToken||SB_KEY)}}).then(function(r){return r.json();}); }
    else { p=Promise.resolve([]); }
    return p.then(function(rows){ var m={};(rows||[]).forEach(function(r){ if(r.clave&&r.foto_url)m[r.clave]=r.foto_url; }); window._belleIGNotasMap=m; return m; })
      .catch(function(){ window._belleIGNotasMap={}; return {}; });
  }
  function emojiNota(nombre){ var k=normNota(nombre); if(NOTAS_EMOJI[k])return NOTAS_EMOJI[k]; var best='',bl=0; for(var kk in NOTAS_EMOJI){ if((k.indexOf(kk)>=0||kk.indexOf(k)>=0)&&kk.length>bl){best=NOTAS_EMOJI[kk];bl=kk.length;} } return best||''; }
  var STOPW={de:1,del:1,la:1,el:1,los:1,las:1,y:1,e:1,con:1,al:1,a:1,en:1,un:1,una:1,o:1,u:1,sin:1};
  function _sing(w){ if(w.length>4&&/es$/.test(w))return w.slice(0,-2); if(w.length>3&&/s$/.test(w))return w.slice(0,-1); return w; }
  function fotoDeNota(map,nombre){
    var n=normNota(nombre); if(!n)return null;
    if(map[n])return map[n]; var ns=_sing(n); if(map[ns])return map[ns];
    var words=n.split(' ').filter(function(w){return w.length>2&&!STOPW[w];});
    for(var i=0;i<words.length;i++){ var w=words[i]; if(map[w])return map[w]; var sw=_sing(w); if(map[sw])return map[sw]; }
    return null;
  }
  function parseNotas(str){
    if(!str)return [];
    var s=' '+String(str)+' ';
    s=s.replace(/\s*notas?\s+(?:de\s+)?(?:salida|coraz[o\u00f3]n|corazon|fondo|base|cabeza|medio|dry\s*down)\s*:?\s*/gi,', ');
    s=s.replace(/\s*(?:salida|coraz[o\u00f3]n|corazon|fondo|base|top|heart)\s*:\s*/gi,', ');
    s=s.replace(/\s+y\s+/gi,', ').replace(/\s+e\s+/gi,', ');
    var parts=s.split(/[,;·\/|\n.]+/),seen={},out=[];
    parts.forEach(function(p){ p=p.replace(/\(.*?\)/g,' ').replace(/\s+/g,' ').trim(); if(p.length<2||p.length>32)return; var clave=normNota(p); if(!clave||seen[clave])return; seen[clave]=1; out.push({nombre:p.charAt(0).toUpperCase()+p.slice(1),clave:clave,emoji:emojiNota(p)}); });
    return out;
  }

  /* ====== imágenes ====== */
  function loadImg(url){ return fetch(url,{mode:'cors',cache:'force-cache'}).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(blobToImg); }
  function blobToImg(b){ return new Promise(function(res,rej){ var u=URL.createObjectURL(b);var im=new Image(); im.onload=function(){res(im);};im.onerror=function(){URL.revokeObjectURL(u);rej(0);};im.src=u; }); }
  function removeWhite(img){
    var W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,max=1100,sc=Math.min(1,max/Math.max(W,H));
    var w=Math.round(W*sc),h=Math.round(H*sc),cv=document.createElement('canvas');cv.width=w;cv.height=h;
    var cx=cv.getContext('2d');cx.drawImage(img,0,0,w,h);
    var d;try{d=cx.getImageData(0,0,w,h);}catch(e){return cv;} var px=d.data;
    for(var i=0;i<px.length;i+=4){ var r=px[i],g=px[i+1],b=px[i+2]; if(r>242&&g>242&&b>242){px[i+3]=0;} else if(r>225&&g>225&&b>225){px[i+3]=Math.round(px[i+3]*0.35);} }
    cx.putImageData(d,0,0);return cv;
  }
  /* Quita SOLO el fondo blanco conectado a los bordes (flood-fill), preservando blancos
     internos del producto (reflejos, etiquetas). Para fotos PNG/JPG con fondo blanco liso.
     Devuelve un canvas con transparencia y bordes suavizados. */
  function removeWhiteBG(img){
    var W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,max=1400,sc=Math.min(1,max/Math.max(W,H));
    var w=Math.round(W*sc),h=Math.round(H*sc),cv=document.createElement('canvas');cv.width=w;cv.height=h;
    var cx=cv.getContext('2d');cx.drawImage(img,0,0,w,h);
    var d;try{d=cx.getImageData(0,0,w,h);}catch(e){return cv;} var px=d.data,n=w*h;
    var seen=new Uint8Array(n),stk=new Int32Array(n),sp=0,THR=232; // umbral "blanco"
    function white(i){ var p=i*4; return px[p]>THR&&px[p+1]>THR&&px[p+2]>THR; }
    function push(i){ if(i>=0&&i<n&&!seen[i]){ seen[i]=1; stk[sp++]=i; } }
    var x,y;
    for(x=0;x<w;x++){ push(x); push((h-1)*w+x); }            // bordes sup/inf
    for(y=0;y<h;y++){ push(y*w); push(y*w+w-1); }            // bordes izq/der
    while(sp>0){
      var i=stk[--sp]; if(!white(i))continue;
      px[i*4+3]=0;                                           // transparente
      var xx=i%w;
      if(xx>0)push(i-1); if(xx<w-1)push(i+1);
      push(i-w); push(i+w);
    }
    // suavizar el borde: píxeles casi-blancos pegados a una zona transparente → semi-transparentes
    var d2=cx.createImageData(w,h); // copia para leer alpha original
    for(var k=0;k<px.length;k++)d2.data[k]=px[k];
    for(y=1;y<h-1;y++)for(x=1;x<w-1;x++){
      var idx=y*w+x,pa=idx*4+3;
      if(px[pa]===0)continue;
      var r2=px[idx*4],g2=px[idx*4+1],b2=px[idx*4+2];
      if(r2>215&&g2>215&&b2>215){
        if(d2.data[(idx-1)*4+3]===0||d2.data[(idx+1)*4+3]===0||d2.data[(idx-w)*4+3]===0||d2.data[(idx+w)*4+3]===0){
          px[pa]=Math.round(px[pa]*0.4);
        }
      }
    }
    cx.putImageData(d,0,0);return cv;
  }
  /* auto-color: 2 colores dominantes con peso al CENTRO (no filtra blancos/negros → 9pm=blanco+negro) */
  function autoColorsFromImg(img){
    try{
      var n=48,cv=document.createElement('canvas');cv.width=n;cv.height=n;
      var cx=cv.getContext('2d');cx.drawImage(img,0,0,n,n);
      var px=cx.getImageData(0,0,n,n).data,bins={},cxc=(n-1)/2;
      for(var y=0;y<n;y++)for(var x=0;x<n;x++){
        var i=(y*n+x)*4,a=px[i+3]; if(a<128)continue;
        var r=px[i],g=px[i+1],b=px[i+2];
        var dx=(x-cxc)/cxc,dy=(y-cxc)/cxc,dist=Math.sqrt(dx*dx+dy*dy),w=Math.exp(-dist*dist*1.7);
        var key=((r>>3)<<10)|((g>>3)<<5)|(b>>3),bn=bins[key]||(bins[key]={w:0,r:0,g:0,b:0,c:0});
        bn.w+=w;bn.r+=r*w;bn.g+=g*w;bn.b+=b*w;bn.c+=w;
      }
      var arr=Object.keys(bins).map(function(k){var bn=bins[k];return {r:bn.r/bn.c,g:bn.g/bn.c,b:bn.b/bn.c,w:bn.w};}).sort(function(a,b){return b.w-a.w;});
      if(!arr.length)return null;
      function hx(c){function h(v){v=Math.max(0,Math.min(255,Math.round(v))).toString(16);return v.length<2?'0'+v:v;}return '#'+h(c.r)+h(c.g)+h(c.b);}
      var c1=arr[0],c2=null;
      for(var j=1;j<arr.length;j++){var dr=arr[j].r-c1.r,dg=arr[j].g-c1.g,db=arr[j].b-c1.b;if(Math.sqrt(dr*dr+dg*dg+db*db)>68){c2=arr[j];break;}}
      if(!c2)c2=arr[Math.min(1,arr.length-1)];
      return [hx(c1),hx(c2)];
    }catch(e){return null;}
  }

  /* ====== helpers de dibujo (compartidos por los modelos) ====== */
  function coverDraw(ctx,img,x,y,w,h){
    var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,ir=iw/ih,tr=w/h,sw,sh,sx,sy;
    if(ir>tr){sh=ih;sw=ih*tr;sx=(iw-sw)/2;sy=0;}else{sw=iw;sh=iw/tr;sx=0;sy=(ih-sh)/2;}
    ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
  }
  /* Dibuja una imagen como FONDO cubriendo el lienzo (cover), con escala/posición del estado
     (bScale/bDX/bDY, los mismos sliders de "Imagen") y un velo opcional para legibilidad. */
  function drawBgImg(ctx,S,img,st,velo){
    if(!img)return;
    var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
    var scale=Math.max(S/iw,S/ih)*((st&&st.bScale)||1);
    var w=iw*scale,h=ih*scale,dx=((st&&st.bDX)||0)*S,dy=((st&&st.bDY)||0)*S;
    ctx.drawImage(img,(S-w)/2+dx,(S-h)/2+dy,w,h);
    if(velo){ ctx.fillStyle=velo;ctx.fillRect(0,0,S,S); }
  }
  function circleImg(ctx,img,cx,cy,rad){ ctx.save();ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.clip();var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,r=Math.max(2*rad/iw,2*rad/ih),nw=iw*r,nh=ih*r;ctx.drawImage(img,cx-nw/2,cy-nh/2,nw,nh);ctx.restore(); }
  function circlePlaceholder(ctx,cx,cy,rad,color,letra){ ctx.save();ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='600 '+(rad*0.9)+"px 'Cormorant Garamond',serif";ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((letra||'•').toUpperCase(),cx,cy+rad*0.04);ctx.restore(); }
  function rectPlaceholder(ctx,x,y,w,h,color,letra){ ctx.save();ctx.fillStyle=color;ctx.fillRect(x,y,w,h);ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='600 '+(Math.min(w,h)*0.5)+"px 'Cormorant Garamond',serif";ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((letra||'•').toUpperCase(),x+w/2,y+h/2);ctx.restore(); }
  function wrapText(ctx,text,maxW){ var words=String(text==null?'':text).split(' '),lines=[],cur=''; for(var i=0;i<words.length;i++){var t=cur?cur+' '+words[i]:words[i];if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=words[i];}else cur=t;} if(cur)lines.push(cur);return lines; }
  function wrapTextC(ctx,text,maxW,fs){ return wrapText(ctx,text,maxW); }
  function parseCol(c){ c=(c||'').trim(); if(c[0]==='#'){var h=c.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return {r:parseInt(h.substr(0,2),16),g:parseInt(h.substr(2,2),16),b:parseInt(h.substr(4,2),16)};} var m=c.match(/rgba?\(([0-9.]+),\s*([0-9.]+),\s*([0-9.]+)/); if(m)return {r:+m[1],g:+m[2],b:+m[3]}; return {r:128,g:128,b:128}; }
  function hexToRgb(h){ return parseCol(h); }
  function lighten(h,p){ var c=parseCol(h); function m(v){return Math.round(v+(255-v)*p);} return 'rgb('+m(c.r)+','+m(c.g)+','+m(c.b)+')'; }
  function darken(h,p){ var c=parseCol(h); function m(v){return Math.round(v*(1-p));} return 'rgb('+m(c.r)+','+m(c.g)+','+m(c.b)+')'; }
  function mixHex(a,b,t){ var ca=parseCol(a),cb=parseCol(b); function m(x,y){return Math.round(x+(y-x)*t);} return 'rgb('+m(ca.r,cb.r)+','+m(ca.g,cb.g)+','+m(ca.b,cb.b)+')'; }
  function shade(c,amt){ var cc=parseCol(c); function m(v){return Math.max(0,Math.min(255,Math.round(amt>=0?v+(255-v)*amt:v*(1+amt))));} return 'rgb('+m(cc.r)+','+m(cc.g)+','+m(cc.b)+')'; }
  function noteTone(base,i,total){ return shade(base,(i/Math.max(total-1,1))*0.5-0.18); }
  function isLight(hex){ var c=parseCol(hex); return (0.299*c.r+0.587*c.g+0.114*c.b)>165; }
  function roundRect(ctx,x,y,w,h,r){ r=(r==null)?h*0.5:r;ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath(); }
  function decoDiamond(ctx,cx,cy,s,color){ ctx.save();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(cx,cy-s);ctx.lineTo(cx+s,cy);ctx.lineTo(cx,cy+s);ctx.lineTo(cx-s,cy);ctx.closePath();ctx.fill();ctx.restore(); }
  function tintDraw(ctx,img,x,y,w,h,color){ ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();coverDraw(ctx,img,x,y,w,h);ctx.globalCompositeOperation='color';ctx.fillStyle=color;ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='source-over';ctx.restore(); }
  function srand(seed){ return function(){ seed=(seed*1664525+1013904223)%4294967296; return seed/4294967296; }; }
  function wblob(ctx,cx,cy,r,color,alpha,rnd){ ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();var pts=12;for(var i=0;i<=pts;i++){var a=i/pts*Math.PI*2,rr=r*(0.78+0.42*((rnd?rnd():Math.random())));var x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.fill();ctx.restore(); }
  function ringSectorPath(ctx,cx,cy,rIn,rOut,a0,a1){ ctx.beginPath();ctx.arc(cx,cy,rOut,a0,a1);ctx.arc(cx,cy,rIn,a1,a0,true);ctx.closePath(); }
  function clamp(s,n){ s=(s||'').trim(); return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s; }
  function parseInspirado(s){ s=(s||'').split('(')[0].split(' / ')[0].split(' — ')[0].split(' - ')[0]; return s.replace(/^inspirado en\s*/i,'').trim(); }
  function colorLiquidoHex(txt,fallback){ txt=(txt||'').toLowerCase();
    var map=[['negro','#15120e'],['dorado','#c9962f'],['ámbar','#b8801f'],['ambar','#b8801f'],['champagne','#d8c08a'],['miel','#c79a3c'],
      ['azul','#2a4d7a'],['celeste','#5b8cc0'],['turquesa','#2fa3a3'],['índigo','#2a2f6a'],['indigo','#2a2f6a'],
      ['rosado','#d98aa0'],['rosa','#d27a92'],['fucsia','#c43a76'],['coral','#e0795a'],
      ['rubí','#7a1f2b'],['rubi','#7a1f2b'],['granate','#6a1f28'],['rojo','#b23a3a'],
      ['verde','#2f6b4f'],['esmeralda','#1f6b53'],['marrón','#5a3a22'],['marron','#5a3a22'],['caramelo','#a05a28'],['café','#4a2f1e'],['cafe','#4a2f1e'],['chocolate','#3a2418'],
      ['violeta','#5a3a7a'],['morado','#4a2f6a'],['amatista','#7a5a9a'],['lavanda','#9a8ac0'],
      ['amarillo','#e0c850'],['naranja','#d98a3a'],['plateado','#b8b8b8'],['gris','#9a9a9a'],['carbón','#3a3a3a'],['carbon','#3a3a3a'],
      ['transparente','#dcd8c8'],['cristalino','#dcd8c8'],['blanco','#ece6da'],['crema','#e8dcc6']];
    for(var i=0;i<map.length;i++){if(txt.indexOf(map[i][0])>=0)return map[i][1];}
    return fallback;
  }

  /* ====== producto / ficha ====== */
  function nombreProducto(p){ var nom=p.nombre||'',brand=p.empresa||''; if(brand&&nom.toLowerCase().indexOf(brand.toLowerCase())===0){nom=nom.slice(brand.length).replace(/^\s*[-\u2013|·]\s*/,'');} if(nom.indexOf(' - ')>-1)nom=nom.split(' - ').slice(1).join(' - ')||nom; nom=nom.split('|')[0].trim(); return nom||p.nombre||''; }
  function getProd(id){ var arrs=[window.prods,window.allProds,window.productos,window._prodsAll]; for(var a=0;a<arrs.length;a++){ if(Array.isArray(arrs[a])){ var f=arrs[a].find(function(p){return String(p.id)===String(id);}); if(f)return f; } } return null; }
  function _fichaNorm(s){ return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim(); }
  function fichaDeProducto(p){
    var arr=window.FICHAS_MD||window.FICHAS_BELLE; if(!Array.isArray(arr)||!p)return null;
    var pn=_fichaNorm(p.nombre),exact=arr.find(function(f){return _fichaNorm(f.nombre_completo)===pn;}); if(exact)return exact;
    var pWords=pn.split(' ').filter(function(w){return w.length>2;}),best=null,bestScore=0;
    arr.forEach(function(f){ var fn=_fichaNorm(f.nombre_completo||''),m=pWords.filter(function(w){return fn.indexOf(w)>=0;}),sc=m.length/Math.max(pWords.length,1); if(sc>bestScore&&sc>=0.6){bestScore=sc;best=f;} });
    return best;
  }
  function notasDeProducto(p){
    if(p&&p.notas&&String(p.notas).trim())return String(p.notas);
    var f=fichaDeProducto(p);
    if(f){ var partes=[f.notas_salida,f.notas_corazon,f.notas_fondo].filter(function(x){return x&&String(x).trim();}); if(partes.length)return partes.join(', '); }
    return '';
  }
  function _detectConc(s){ s=(s||'').toLowerCase();
    if(/extrait/.test(s))return 'Extrait de Parfum'; if(/elixir/.test(s))return 'Elixir'; if(/parfum\s+intense/.test(s))return 'Parfum Intense';
    if(/\bedp\b/.test(s)||/eau\s+de\s+parfum/.test(s))return 'Eau de Parfum'; if(/\bedt\b/.test(s)||/eau\s+de\s+toilette/.test(s))return 'Eau de Toilette';
    if(/\bedc\b/.test(s)||/eau\s+de\s+cologne/.test(s))return 'Eau de Cologne'; if(/\bparfum\b/.test(s))return 'Parfum'; return ''; }
  function _concFromSegs(nom){ var segs=(nom||'').split('|'); for(var i=1;i<segs.length;i++){var d=_detectConc(segs[i]);if(d)return d;} return ''; }
  function concentracionDe(p){
    var nom=(p&&p.nombre)||'',d=_concFromSegs(nom); if(d)return d;
    var f=fichaDeProducto(p); if(f){ var dn=_concFromSegs(f.nombre_completo||''); if(dn)return dn; var dc=_detectConc(f.concentracion||''); if(dc)return dc; }
    var d0=_detectConc((nom.split('|')[0])||''); if(d0)return d0;
    if(f){ var f0=_detectConc(((f.nombre_completo||'').split('|')[0])||''); if(f0)return f0; } return '';
  }
  function buildData(p){
    var f=fichaDeProducto(p)||{},notasTxt=notasDeProducto(p),notasArr=parseNotas(notasTxt).map(function(x){return x.nombre;});
    function pN(s){ return (s||'').split(/[,;\n]+/).map(function(t){return t.replace(/\(.*?\)/g,'').trim();}).filter(Boolean); }
    var salida=pN(f.notas_salida),corazon=pN(f.notas_corazon),fondo=pN(f.notas_fondo);
    if(!salida.length&&!corazon.length&&!fondo.length&&notasArr.length){ var t=Math.ceil(notasArr.length/3); salida=notasArr.slice(0,t);corazon=notasArr.slice(t,2*t);fondo=notasArr.slice(2*t); }
    var allNotas=notasArr.length?notasArr:salida.concat(corazon,fondo);
    return {
      marca:(p.empresa||(nombreProducto(p).split(' ')[0])||'Belle'), nombre:nombreProducto(p), conc:concentracionDe(p),
      fam:f.familia_olfativa||'', inspirado:f.inspirado_en_nombre||f.inspirado_en||'', desc:f.descripcion||'',
      momento:f.momento_dia||'', estacion:f.estacion||'', ocasion:f.ocasion||'', proy:f.proyeccion||'', dura:f.duracion||'', estela:f.estela||'',
      colorliq:f.color_liquido||'', perfil:f.perfil_usuario||'', web:WEB,
      salida:salida, corazon:corazon, fondo:fondo, notas:allNotas, c1:'#c4965a', c2:'#1f3a34', _bottle:null
    };
  }

  /* Ajuste de texto editable (color/posición/tamaño) por rol, compartido por los modelos.
     Devuelve {c,dx,dy,k}: color (o el default del modelo si no se cambió), offset x/y en px,
     y multiplicador de tamaño. Los modelos lo aplican a marca/nombre/sub/web. */
  function _txEdit(st, role, S, defColor){
    if(!st) return {c:defColor, dx:0, dy:0, k:1};
    var cm={marca:'tMarca',nombre:'tNombre',sub:'tSub',web:'tWeb'};
    var col=st[cm[role]], t=(st.tx&&st.tx[role])||{};
    return { c: col||defColor, dx:(t.dx||0)*S, dy:(t.dy||0)*S, k:(t.size||1) };
  }

  /* ====== modelo "Split Oro" (el existente) ====== */
  function drawSplitOro(ctx,S,st){
    if(ctx.letterSpacing!==undefined)ctx.letterSpacing='0px';
    var c1=st.colors[0],c2=st.colors[1];
    var ready=st.notes.filter(function(n){return n&&n.img;}),N=ready.length;
    var rows=N>=6?2:(N>0?1:0),bandH=rows===2?S*0.30:(rows===1?S*0.165:0),topH=S-bandH,splitY=topH*((st.splitPct||42)/100);
    ctx.fillStyle=c1;ctx.fillRect(0,0,S,Math.ceil(splitY));
    ctx.fillStyle=c2;ctx.fillRect(0,Math.floor(splitY),S,topH-Math.floor(splitY)+1);
    if(st.bottle){
      var img=st.bottle,br=(img.width||img.naturalWidth)/(img.height||img.naturalHeight);
      var bh0=topH*0.64,bw0=bh0*br,maxw=S*0.52; if(bw0>maxw){bw0=maxw;bh0=bw0/br;}
      var cx0=S*0.72,cy0=topH*0.45,sc=st.bScale||1,bw=bw0*sc,bh=bh0*sc,cxx=cx0+(st.bDX||0)*S,cyy=cy0+(st.bDY||0)*S,bx=cxx-bw/2,by=cyy-bh/2;
      ctx.save();ctx.globalAlpha=.20;ctx.fillStyle='#000';ctx.filter='blur(10px)';ctx.beginPath();ctx.ellipse(cxx,by+bh*0.99,bw*0.40,bh*0.045,0,0,Math.PI*2);ctx.fill();ctx.restore();
      ctx.drawImage(img,bx,by,bw,bh);
    }
    var L=S*0.065;ctx.textAlign='left';ctx.textBaseline='alphabetic';
    var TM=st.tx.marca,mL=L+(TM.dx||0)*S,mfs0=Math.min(S*0.10,splitY*0.42);
    ctx.font='italic 600 '+mfs0+"px 'Cormorant Garamond',serif";
    var mName=st.data.empresa||'Belle';
    while(ctx.measureText(mName).width>S*0.62&&mfs0>S*0.04){mfs0-=S*0.006;ctx.font='italic 600 '+mfs0+"px 'Cormorant Garamond',serif";}
    var mfs=mfs0*(TM.size||1),cyM=splitY*0.5+(TM.dy||0)*S;
    ctx.fillStyle=st.tMarca||'#fff';ctx.font='italic 600 '+mfs+"px 'Cormorant Garamond',serif";ctx.fillText(mName,mL,cyM+mfs*0.34);
    var TN=st.tx.nombre,nL=L+(TN.dx||0)*S,TS=st.tx.sub,conc=st.data.sub||'';
    var maxNameW=S*0.56,subBlock=S*0.135,zoneTop=splitY,zoneBot=topH-subBlock,availH=Math.max(S*0.12,zoneBot-zoneTop),fs0=Math.min(S*0.125,availH*0.5);
    ctx.font='600 '+fs0+"px 'Bodoni Moda',serif";
    var lines=wrapText(ctx,st.data.prod,maxNameW);
    while(lines.length*fs0*0.98>availH&&fs0>S*0.05){fs0-=S*0.006;ctx.font='600 '+fs0+"px 'Bodoni Moda',serif";lines=wrapText(ctx,st.data.prod,maxNameW);}
    var fs=fs0*(TN.size||1),blockH=lines.length*fs*0.98,ny=zoneTop+(availH-blockH)/2+fs*0.80+(TN.dy||0)*S;
    ctx.font='600 '+fs+"px 'Bodoni Moda',serif";ctx.fillStyle=st.tNombre||'#fff';
    lines.forEach(function(ln){ctx.fillText(ln,nL,ny);ny+=fs*0.98;});
    if(conc){ ctx.fillStyle=st.tSub||'#fff';ctx.font='italic 600 '+(S*0.046*(TS.size||1))+"px 'Cormorant Garamond',serif";ctx.fillText(conc,nL+(TS.dx||0)*S,ny+S*0.012+(TS.dy||0)*S); }
    var TW=st.tx.web,baseY=topH-S*0.05;
    if(ctx.letterSpacing!==undefined)ctx.letterSpacing=(S*0.004)+'px';
    ctx.fillStyle=st.tWeb||'#fff';ctx.font='400 '+(S*0.026*(TW.size||1))+"px 'Jost',sans-serif";ctx.fillText(WEB.toUpperCase(),L+(TW.dx||0)*S,baseY+(TW.dy||0)*S);
    if(ctx.letterSpacing!==undefined)ctx.letterSpacing='0px';
    if(rows>0){ var rh=bandH/rows,idx=0,base=Math.floor(N/rows),extra=N%rows;
      for(var r=0;r<rows;r++){ var cnt=base+(r<extra?1:0),cw=S/cnt; for(var cI=0;cI<cnt;cI++){ var note=ready[idx],x=cI*cw,y=topH+r*rh; coverDraw(ctx,note.img,x,y,cw,rh); idx++; } } }
  }

  /* ====== modelos nuevos (portados de las pruebas) ====== */
var BELLE_IG_MODELOS_RAW=[
{ id:2, nombre:'Editorial Crema', sub:'Minimal lujo',
  draw:function(ctx,S,d,F,st){
    ctx.fillStyle='#faf8f4';ctx.fillRect(0,0,S,S);
    if(d._bottle)drawBgImg(ctx,S,d._bottle,st,'rgba(250,248,244,.55)');
    var oro=d.c1,tinta=darken(d.c2,.15);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,oro);
    ctx.fillStyle=eM.c;ctx.font='400 '+(S*0.03*eM.k)+"px 'Jost',sans-serif";
    ctx.fillText(d.marca.toUpperCase().split('').join('  '),S/2+eM.dx,S*0.12+eM.dy);
    ctx.strokeStyle=oro;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(S*0.42,S*0.155);ctx.lineTo(S*0.58,S*0.155);ctx.stroke();
    var eN=_txEdit(st,'nombre',S,tinta);
    // achicar el nombre si tiene muchas líneas, para que no choque con las notas
    var nfs=S*0.105*eN.k;ctx.font='600 '+nfs+"px 'Playfair Display',serif";
    var ln=wrapText(ctx,d.nombre,S*0.82);
    while(ln.length>2&&nfs>S*0.058){nfs-=S*0.008;ctx.font='600 '+nfs+"px 'Playfair Display',serif";ln=wrapText(ctx,d.nombre,S*0.82);}
    ctx.fillStyle=eN.c;var ny=S*0.30+eN.dy;ln.forEach(function(t){ctx.fillText(t,S/2+eN.dx,ny);ny+=nfs*0.95;});
    if(d.conc){var eS=_txEdit(st,'sub',S,oro);ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.045*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,S/2+eS.dx,ny+eS.dy);ny+=S*0.05;}
    // 3 columnas de notas — colTop adaptativo: siempre debajo del bloque de nombre
    var cols=[['SALIDA',d.salida],['CORAZÓN',d.corazon],['FONDO',d.fondo]];
    var cx=[S*0.22,S*0.5,S*0.78],colTop=Math.max(S*0.52,ny+S*0.05);
    cols.forEach(function(col,i){
      ctx.fillStyle=oro;ctx.font='600 '+(S*0.026)+"px 'Jost',sans-serif";
      ctx.fillText(col[0],cx[i],colTop);
      ctx.fillStyle=tinta;ctx.font='400 '+(S*0.034)+"px 'Cormorant Garamond',serif";
      var yy=colTop+S*0.06;
      (col[1]||[]).forEach(function(n){var l=wrapText(ctx,n,S*0.28);l.forEach(function(t){ctx.fillText(t,cx[i],yy);yy+=S*0.045;});});
    });
    ctx.strokeStyle=oro;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(S*0.36,colTop-S*0.035);ctx.lineTo(S*0.36,S*0.86);ctx.moveTo(S*0.64,colTop-S*0.035);ctx.lineTo(S*0.64,S*0.86);ctx.stroke();
    var eW=_txEdit(st,'web',S,oro);ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.026*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),S/2+eW.dx,S*0.94+eW.dy);
  }, _editReady:true},
{ id:4, nombre:'Pirámide Olfativa', sub:'Salida · Corazón · Fondo',
  draw:function(ctx,S,d,F,st){
    var g=ctx.createLinearGradient(0,0,0,S);g.addColorStop(0,lighten(d.c1,.15));g.addColorStop(1,darken(d.c2,.1));ctx.fillStyle=g;ctx.fillRect(0,0,S,S);
    if(d._bottle)drawBgImg(ctx,S,d._bottle,st,'rgba(18,14,12,.42)');
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,'#fff');
    ctx.fillStyle=eM.c;ctx.font='italic 600 '+(S*0.06*eM.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.marca,S/2+eM.dx,S*0.1+eM.dy);
    var eN=_txEdit(st,'nombre',S,'#fff');
    ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.075*eN.k)+"px 'Bodoni Moda',serif";ctx.fillText(d.nombre,S/2+eN.dx,S*0.18+eN.dy);
    var niveles=[{t:'SALIDA',arr:d.salida,y:S*0.34,r:S*0.072},{t:'CORAZÓN',arr:d.corazon,y:S*0.56,r:S*0.082},{t:'FONDO',arr:d.fondo,y:S*0.78,r:S*0.09}];
    niveles.forEach(function(nv){
      var arr=nv.arr.slice(0,4),n=arr.length;if(!n)return;
      var totalW=n*(nv.r*2)+(n-1)*(S*0.03),x0=(S-totalW)/2+nv.r;
      ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='600 '+(S*0.024)+"px 'Jost',sans-serif";
      ctx.fillText(nv.t,S/2,nv.y-nv.r-S*0.025);
      arr.forEach(function(nm,i){
        var cx=x0+i*(nv.r*2+S*0.03),cy=nv.y,f=F.filter(function(z){return _norm(z.nombre)===_norm(nm);})[0];
        ctx.save();ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;
        ctx.beginPath();ctx.arc(cx,cy,nv.r,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
        if(f&&f.img)circleImg(ctx,f.img,cx,cy,nv.r-3);else circlePlaceholder(ctx,cx,cy,nv.r-3,darken(d.c1,.1),nm[0]);
        ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,nv.r,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle='#fff';ctx.font='400 '+(S*0.022)+"px 'Jost',sans-serif";
        var nl=wrapText(ctx,nm,nv.r*2.6);var ly=cy+nv.r+S*0.035;nl.forEach(function(t){ctx.fillText(t,cx,ly);ly+=S*0.028;});
      });
    });
    var eW=_txEdit(st,'web',S,'rgba(255,255,255,.9)');ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.025*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),S/2+eW.dx,S*0.955+eW.dy);
  }, _editReady:true},
{ id:5, nombre:'Mosaico Full-bleed', sub:'Fotos a sangre',
  draw:function(ctx,S,d,F,st){
    var N=F.filter(function(f){return f.img;});
    if(N.length){var cols=N.length>=9?3:(N.length>=4?2:1),rows=Math.ceil(N.length/cols),ch=S/rows,idx=0;
      for(var r=0;r<rows;r++){var inRow=Math.min(cols,N.length-r*cols),cw=S/inRow;for(var c=0;c<inRow;c++){coverDraw(ctx,N[idx].img,c*cw,r*ch,cw,ch);idx++;}}
    } else {ctx.fillStyle=d.c1;ctx.fillRect(0,0,S,S);}
    var g=ctx.createLinearGradient(0,0,0,S);g.addColorStop(0,'rgba(10,8,6,.15)');g.addColorStop(.55,'rgba(10,8,6,.55)');g.addColorStop(1,'rgba(10,8,6,.86)');ctx.fillStyle=g;ctx.fillRect(0,0,S,S);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,lighten(d.c1,.4));
    ctx.fillStyle=eM.c;ctx.font='400 '+(S*0.032*eM.k)+"px 'Jost',sans-serif";
    ctx.fillText(d.marca.toUpperCase().split('').join(' '),S/2+eM.dx,S*0.66+eM.dy);
    var eN=_txEdit(st,'nombre',S,'#fff');
    ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.13*eN.k)+"px 'Bodoni Moda',serif";
    var ln=wrapText(ctx,d.nombre,S*0.86);var ny=S*0.78+eN.dy;ln.forEach(function(t){ctx.fillText(t,S/2+eN.dx,ny);ny+=S*0.125*eN.k;});
    if(d.conc){var eS=_txEdit(st,'sub',S,lighten(d.c1,.5));ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.045*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,S/2+eS.dx,ny+eS.dy);}
    var eW=_txEdit(st,'web',S,'rgba(255,255,255,.8)');
    ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.026*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),S/2+eW.dx,S*0.95+eW.dy);
  }, _editReady:true},
{ id:8, nombre:'Franja Lateral', sub:'Texto + mosaico',
  draw:function(ctx,S,d,F,st){
    var pw=S*0.42;
    ctx.fillStyle=d.c2;ctx.fillRect(0,0,pw,S);
    // mosaico derecha
    var N=F.filter(function(f){return f.img;}),aw=S-pw;
    if(N.length){var cols=2,rows=Math.ceil(N.length/cols),cw=aw/cols,ch=S/rows,idx=0;
      for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){if(idx<N.length){coverDraw(ctx,N[idx].img,pw+c*cw,r*ch,cw,ch);idx++;}}
    } else {ctx.fillStyle=d.c1;ctx.fillRect(pw,0,aw,S);}
    // texto izquierda
    var L=S*0.05;ctx.textAlign='left';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,lighten(d.c1,.3));
    ctx.fillStyle=eM.c;ctx.font='400 '+(S*0.028*eM.k)+"px 'Jost',sans-serif";
    ctx.fillText(d.marca.toUpperCase().split('').join(' '),L+eM.dx,S*0.16+eM.dy);
    var eN=_txEdit(st,'nombre',S,'#fff');
    ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.082*eN.k)+"px 'Bodoni Moda',serif";
    var ln=wrapText(ctx,d.nombre,pw-L*1.6);var ny=S*0.28+eN.dy;ln.forEach(function(t){ctx.fillText(t,L+eN.dx,ny);ny+=S*0.085*eN.k;});
    if(d.conc){var eS=_txEdit(st,'sub',S,lighten(d.c1,.4));ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.04*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,L+eS.dx,ny+eS.dy);}
    ctx.strokeStyle=lighten(d.c1,.2);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(L,ny+S*0.04);ctx.lineTo(pw-L,ny+S*0.04);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.92)';ctx.font='400 '+(S*0.032)+"px 'Cormorant Garamond',serif";
    var yy=ny+S*0.1;d.notas.slice(0,9).forEach(function(n){ctx.fillText('· '+n,L,yy);yy+=S*0.045;});
    var eW=_txEdit(st,'web',S,lighten(d.c1,.3));ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.024*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),L+eW.dx,S*0.95+eW.dy);
  }, _editReady:true},
{ id:9, nombre:'Fresco Pastel', sub:'Claro y aireado',
  draw:function(ctx,S,d,F,st){
    ctx.fillStyle='#fbf7f2';ctx.fillRect(0,0,S,S);
    var ac=d.c1,tinta=darken(d.c2,.2);
    if(d._bottle)drawBgImg(ctx,S,d._bottle,st,'rgba(251,247,242,.52)');
    // banda superior de color suave
    ctx.fillStyle=lighten(ac,.55);ctx.fillRect(0,0,S,S*0.06);ctx.fillRect(0,S*0.94,S,S*0.06);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,ac);
    ctx.fillStyle=eM.c;ctx.font='500 '+(S*0.034*eM.k)+"px 'DM Sans',sans-serif";
    ctx.fillText(d.marca.toUpperCase(),S/2+eM.dx,S*0.16+eM.dy);
    var eN=_txEdit(st,'nombre',S,tinta);
    ctx.fillStyle=eN.c;ctx.font='600 '+(S*0.1*eN.k)+"px 'Cormorant Garamond',serif";
    var ln=wrapText(ctx,d.nombre,S*0.8);var ny=S*0.27+eN.dy;ln.forEach(function(t){ctx.fillText(t,S/2+eN.dx,ny);ny+=S*0.1*eN.k;});
    if(d.conc){var eS=_txEdit(st,'sub',S,ac);ctx.fillStyle=eS.c;ctx.font='400 '+(S*0.038*eS.k)+"px 'DM Sans',sans-serif";ctx.fillText(d.conc.toUpperCase(),S/2+eS.dx,ny+eS.dy);}
    // fila de fotos grandes circulares (hasta 5)
    var arr=d.notas.slice(0,5),n=arr.length,rr=Math.min(S*0.085,(S*0.82)/(n*2)),gap=(S*0.82-n*rr*2)/(Math.max(n-1,1));
    var x0=S*0.09+rr,cy=S*0.62;
    arr.forEach(function(nm,i){
      var cx=x0+i*(rr*2+gap),f=F.filter(function(z){return _norm(z.nombre)===_norm(nm);})[0];
      ctx.save();ctx.shadowColor='rgba(150,120,80,.25)';ctx.shadowBlur=16;ctx.shadowOffsetY=6;
      ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
      if(f&&f.img)circleImg(ctx,f.img,cx,cy,rr-2);else circlePlaceholder(ctx,cx,cy,rr-2,ac,nm[0]);
      ctx.fillStyle=tinta;ctx.font='400 '+(S*0.024)+"px 'DM Sans',sans-serif";
      var nl=wrapText(ctx,nm,rr*2.6);var ly=cy+rr+S*0.04;nl.forEach(function(t){ctx.fillText(t,cx,ly);ly+=S*0.03;});
    });
    if(d.notas.length>5){ctx.fillStyle=ac;ctx.font='italic 400 '+(S*0.03)+"px 'Cormorant Garamond',serif";ctx.fillText('+ '+(d.notas.length-5)+' notas más',S/2,S*0.82);}
    var eW=_txEdit(st,'web',S,tinta);ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.026*eW.k)+"px 'DM Sans',sans-serif";ctx.fillText(d.web,S/2+eW.dx,S*0.97+eW.dy);
  }, _editReady:true},
{ id:20, nombre:'Duotono Catálogo', sub:'Fotos teñidas',
  draw:function(ctx,S,d,F,st){
    ctx.fillStyle=darken(d.c2,.2);ctx.fillRect(0,0,S,S);
    var N=F.filter(function(f){return f.img;});
    if(N.length){var cols=N.length>=6?3:2,rows=Math.ceil(N.length/cols),ch=(S*0.66)/rows,idx=0;
      for(var r=0;r<rows;r++){var inRow=Math.min(cols,N.length-r*cols),cw=S/inRow;for(var c=0;c<inRow;c++){tintDraw(ctx,N[idx].img,c*cw,r*ch,cw,ch,d.c1);idx++;}}}
    else{ctx.fillStyle=d.c1;ctx.fillRect(0,0,S,S*0.66);}
    var g=ctx.createLinearGradient(0,S*0.45,0,S);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,darken(d.c2,.15));g.addColorStop(1,darken(d.c2,.25));ctx.fillStyle=g;ctx.fillRect(0,S*0.45,S,S*0.55);
    ctx.textAlign='left';ctx.textBaseline='alphabetic';var L=S*0.07;
    var eM=_txEdit(st,'marca',S,lighten(d.c1,.5));
    ctx.fillStyle=eM.c;ctx.font='600 '+(S*0.03*eM.k)+"px 'Jost',sans-serif";ctx.fillText(d.marca.toUpperCase().split('').join(' '),L+eM.dx,S*0.72+eM.dy);
    var eN=_txEdit(st,'nombre',S,'#fff');
    ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.11*eN.k)+"px 'Bodoni Moda',serif";
    var ln=wrapText(ctx,d.nombre,S*0.86);var ny=S*0.84+eN.dy;ln.forEach(function(t){ctx.fillText(t,L+eN.dx,ny);ny+=S*0.105*eN.k;});
    var eS=_txEdit(st,'sub',S,lighten(d.c1,.5));ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.044*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,L+eS.dx,ny+eS.dy);
    var eW=_txEdit(st,'web',S,'rgba(255,255,255,.75)');ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.026*eW.k)+"px 'Jost',sans-serif";ctx.textAlign='right';ctx.fillText(d.web.toUpperCase(),S-L+eW.dx,S*0.96+eW.dy);ctx.textAlign='left';
  }, _editReady:true},
{ id:32, nombre:'Dupe Hero', sub:'Si te gusta… conocé',
  draw:function(ctx,S,d,F,st){
    ctx.fillStyle='#faf8f4';ctx.fillRect(0,0,S,S);
    ctx.fillStyle=d.c2;ctx.fillRect(0,0,S,S*0.46);
    var oro=d.c1,tinta=darken(d.c2,.12);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    // ---- MITAD SUPERIOR: el original / dupe ----
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='500 '+(S*0.032)+"px 'Jost',sans-serif";ctx.fillText('SI TE GUSTA',S/2,S*0.075);
    var topTxt=S*0.27;
    if(d._bottle){ var b1=d._bottle,r1=(b1.width||b1.naturalWidth)/(b1.height||b1.naturalHeight),h1=S*0.17,w1=h1*r1; if(w1>S*0.42){w1=S*0.42;h1=w1/r1;} ctx.save();ctx.shadowColor='rgba(0,0,0,.3)';ctx.shadowBlur=20;ctx.shadowOffsetY=7;ctx.drawImage(b1,S/2-w1/2,S*0.10,w1,h1);ctx.restore(); topTxt=S*0.10+h1+S*0.05; }
    var eM=_txEdit(st,'marca',S,'#fff');
    ctx.fillStyle=eM.c;ctx.font='700 '+(S*0.075*eM.k)+"px 'Bodoni Moda',serif";
    var orig=parseInspirado(d.inspirado)||'tu fragancia top';
    var ln=wrapText(ctx,orig,S*0.84);var ny=topTxt+eM.dy;ln.forEach(function(t){ctx.fillText(t,S/2+eM.dx,ny);ny+=S*0.075*eM.k;});
    // ---- flecha separadora ----
    ctx.strokeStyle=oro;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(S/2,S*0.475);ctx.lineTo(S/2,S*0.515);ctx.moveTo(S/2-S*0.02,S*0.50);ctx.lineTo(S/2,S*0.525);ctx.lineTo(S/2+S*0.02,S*0.50);ctx.stroke();
    // ---- MITAD INFERIOR: el perfume Belle ----
    ctx.fillStyle=oro;ctx.font='500 '+(S*0.032)+"px 'Jost',sans-serif";ctx.fillText('DESCUBRÍ',S/2,S*0.575);
    var botTxt=S*0.66;
    if(d._bottle2){ var b2=d._bottle2,r2=(b2.width||b2.naturalWidth)/(b2.height||b2.naturalHeight),h2=S*0.17,w2=h2*r2; if(w2>S*0.42){w2=S*0.42;h2=w2/r2;} ctx.save();ctx.shadowColor='rgba(0,0,0,.22)';ctx.shadowBlur=20;ctx.shadowOffsetY=7;ctx.drawImage(b2,S/2-w2/2,S*0.60,w2,h2);ctx.restore(); botTxt=S*0.60+h2+S*0.05; }
    var eN=_txEdit(st,'nombre',S,tinta);
    ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.072*eN.k)+"px 'Bodoni Moda',serif";
    var l2=wrapText(ctx,d.marca+' '+d.nombre,S*0.84);var ny2=botTxt+eN.dy;l2.forEach(function(t){ctx.fillText(t,S/2+eN.dx,ny2);ny2+=S*0.07*eN.k;});
    var eS=_txEdit(st,'sub',S,oro);ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.038*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,S/2+eS.dx,ny2+eS.dy);ny2+=S*0.04;
    ctx.fillStyle=tinta;ctx.font='400 '+(S*0.027)+"px 'Cormorant Garamond',serif";ctx.fillText(d.notas.slice(0,5).join('  ·  '),S/2,ny2);
    var eW=_txEdit(st,'web',S,oro);ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.024*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),S/2+eW.dx,S*0.97+eW.dy);
  }, _editReady:true},
{ id:41, nombre:'Notas dentro del Nombre', sub:'Tipografía rellena de fotos',
  draw:function(ctx,S,d,F,st){
    var liq=colorLiquidoHex(d.colorliq,d.c2);
    ctx.fillStyle=darken(liq,.38);ctx.fillRect(0,0,S,S);
    var rnd=srand(9);for(var k=0;k<3;k++)wblob(ctx,S*rnd(),S*rnd(),S*0.35,lighten(liq,.1),0.08,rnd);
    if(d._bottle)drawBgImg(ctx,S,d._bottle,st,'rgba(10,8,8,.4)');
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,lighten(liq,.5));
    ctx.fillStyle=eM.c;ctx.font='500 '+(S*0.032*eM.k)+"px 'Jost',sans-serif";ctx.fillText(d.marca.toUpperCase().split('').join('  '),S/2+eM.dx,S*0.16+eM.dy);
    // nombre como máscara rellena de fotos
    var N=F.filter(function(f){return f.img;});
    var fs=S*0.2;var off=document.createElement('canvas');off.width=S;off.height=S;var o=off.getContext('2d');
    o.textAlign='center';o.textBaseline='alphabetic';o.fillStyle='#fff';o.font='800 '+fs+"px 'Bodoni Moda',serif";
    var lines=wrapTextC(o,d.nombre,S*0.9,fs);
    while(lines.length*fs*0.92>S*0.5&&fs>S*0.08){fs-=S*0.01;o.font='800 '+fs+"px 'Bodoni Moda',serif";lines=wrapTextC(o,d.nombre,S*0.9,fs);}
    var blockH=lines.length*fs*0.92,topY=S*0.5-blockH/2+fs*0.78,yy=topY;
    lines.forEach(function(t){o.fillText(t,S/2,yy);yy+=fs*0.92;});
    o.globalCompositeOperation='source-in';
    if(N.length){var mos=document.createElement('canvas');mos.width=S;mos.height=S;var mc=mos.getContext('2d');
      var cols=Math.ceil(Math.sqrt(N.length*1.6)),rows=Math.ceil(N.length/cols),cw=S/cols,ch=(blockH+fs)/rows,oy=topY-fs*0.8,idx=0;
      for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){var im=N[idx%N.length].img;coverDraw(mc,im,c*cw,oy+r*ch,cw,ch);idx++;}
      o.drawImage(mos,0,0);}
    else{var g=o.createLinearGradient(0,0,S,S);g.addColorStop(0,lighten(liq,.3));g.addColorStop(1,d.c1);o.fillStyle=g;o.fillRect(0,0,S,S);}
    ctx.drawImage(off,0,0);
    // contorno tenue del texto
    ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=1;ctx.font='800 '+fs+"px 'Bodoni Moda',serif";var sy=topY;lines.forEach(function(t){ctx.strokeText(t,S/2,sy);sy+=fs*0.92;});
    var eS=_txEdit(st,'sub',S,lighten(liq,.5));ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.044*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,S/2+eS.dx,topY+blockH+S*0.04+eS.dy);
    ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='400 '+(S*0.03)+"px 'Cormorant Garamond',serif";ctx.fillText(d.notas.slice(0,6).join('  ·  '),S/2,topY+blockH+S*0.1);
    var eW=_txEdit(st,'web',S,lighten(liq,.5));ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.024*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),S/2+eW.dx,S*0.95+eW.dy);
  }, _editReady:true},
{ id:43, nombre:'Rueda Olfativa', sub:'Anillo de notas',
  draw:function(ctx,S,d,F,st){
    ctx.fillStyle=darken(d.c2,.25);ctx.fillRect(0,0,S,S);
    var cx=S/2,cy=S*0.46,rOut=S*0.4,rIn=S*0.2;
    var arr=d.notas.slice(0,12),n=Math.max(arr.length,1);
    arr.forEach(function(nm,i){
      var a0=-Math.PI/2+i*(2*Math.PI/n),a1=a0+(2*Math.PI/n),f=F.filter(function(z){return _norm(z.nombre)===_norm(nm);})[0];
      ctx.save();ringSectorPath(ctx,cx,cy,rIn,rOut,a0,a1);ctx.clip();
      var mid=(a0+a1)/2,mr=(rIn+rOut)/2,mx=cx+mr*Math.cos(mid),my=cy+mr*Math.sin(mid),sz=rOut-rIn;
      if(f&&f.img){var ss=rOut*1.08;coverDraw(ctx,f.img,mx-ss/2,my-ss/2,ss,ss);}
      else{ctx.fillStyle=[d.c1,lighten(d.c1,.15),darken(d.c1,.1)][i%3];ctx.fill();}
      ctx.restore();
      ctx.save();ringSectorPath(ctx,cx,cy,rIn,rOut,a0,a1);ctx.strokeStyle=darken(d.c2,.3);ctx.lineWidth=3;ctx.stroke();ctx.restore();
      // etiqueta radial
      var mid2=(a0+a1)/2,lr=rOut+S*0.03,lx=cx+lr*Math.cos(mid2),ly=cy+lr*Math.sin(mid2);
      ctx.fillStyle='#fff';ctx.font='400 '+(S*0.022)+"px 'Jost',sans-serif";ctx.textAlign=Math.cos(mid2)>0?'left':'right';ctx.textBaseline='middle';
      ctx.fillText(nm,lx,ly);
    });
    // centro
    ctx.beginPath();ctx.arc(cx,cy,rIn,0,Math.PI*2);ctx.fillStyle=darken(d.c2,.2);ctx.fill();ctx.strokeStyle=d.c1;ctx.lineWidth=2;ctx.stroke();
    ctx.textAlign='center';ctx.textBaseline='middle';
    var eM=_txEdit(st,'marca',S,d.c1);ctx.fillStyle=eM.c;ctx.font='italic 600 '+(S*0.036*eM.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.marca,cx+eM.dx,cy-S*0.04+eM.dy);
    var eN=_txEdit(st,'nombre',S,'#fff');ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.05*eN.k)+"px 'Bodoni Moda',serif";
    var ln=wrapTextC(ctx,d.nombre,rIn*1.7,S*0.05);var ny=cy-(ln.length-1)*S*0.025+S*0.005+eN.dy;ln.forEach(function(t){ctx.fillText(t,cx+eN.dx,ny);ny+=S*0.05*eN.k;});
    ctx.textBaseline='alphabetic';
    var eS=_txEdit(st,'sub',S,d.c1);ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.04*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,cx+eS.dx,S*0.92+eS.dy);
    var eW=_txEdit(st,'web',S,'rgba(255,255,255,.7)');ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.024*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),cx+eW.dx,S*0.97+eW.dy);
  }, _editReady:true},
{ id:48, nombre:'Lookbook', sub:'Grid editorial con números',
  draw:function(ctx,S,d,F,st){
    ctx.fillStyle='#efe9dd';ctx.fillRect(0,0,S,S);
    var N=F.filter(function(f){return f.img;});
    var cells=[[0,0,0.52,0.5],[0.52,0,0.48,0.32],[0.52,0.32,0.48,0.18],[0,0.5,0.3,0.5],[0.3,0.5,0.34,0.5]];
    cells.forEach(function(cl,i){var x=cl[0]*S,y=cl[1]*S,w=cl[2]*S,h=cl[3]*S;
      var im=N.length?N[i%N.length]:null;
      if(im){coverDraw(ctx,im.img,x,y,w,h);ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x,y,w,h);
        ctx.fillStyle='#fff';ctx.font='800 '+(S*0.06)+"px 'Bodoni Moda',serif";ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText((i+1).toString().padStart(2,'0'),x+S*0.015,y+S*0.012);
        ctx.font='500 '+(S*0.022)+"px 'Jost',sans-serif";ctx.textBaseline='bottom';ctx.fillText((im.nombre||'').toUpperCase(),x+S*0.015,y+h-S*0.015);}
      else{ctx.fillStyle=[d.c1,d.c2,lighten(d.c1,.2)][i%3];ctx.fillRect(x,y,w,h);}
    });
    // bloque de texto
    var bx=S*0.64,by=S*0.5,bw=S*0.36,bh=S*0.5;ctx.fillStyle=d.c2;ctx.fillRect(bx,by,bw,bh);
    ctx.textAlign='left';ctx.textBaseline='alphabetic';
    var eM=_txEdit(st,'marca',S,d.c1);ctx.fillStyle=eM.c;ctx.font='500 '+(S*0.026*eM.k)+"px 'Jost',sans-serif";ctx.fillText(d.marca.toUpperCase(),bx+S*0.03+eM.dx,by+S*0.06+eM.dy);
    var eN=_txEdit(st,'nombre',S,'#fff');ctx.fillStyle=eN.c;ctx.font='700 '+(S*0.06*eN.k)+"px 'Bodoni Moda',serif";
    var ln=wrapText(ctx,d.nombre,bw-S*0.06);var ny=by+S*0.12+eN.dy;ln.forEach(function(t){ctx.fillText(t,bx+S*0.03+eN.dx,ny);ny+=S*0.06*eN.k;});
    var eS=_txEdit(st,'sub',S,d.c1);ctx.fillStyle=eS.c;ctx.font='italic 500 '+(S*0.036*eS.k)+"px 'Cormorant Garamond',serif";ctx.fillText(d.conc,bx+S*0.03+eS.dx,ny+eS.dy);
    ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='400 '+(S*0.03)+"px 'Cormorant Garamond',serif";
    var nl=wrapText(ctx,d.fam,bw-S*0.06);var yy=ny+S*0.06;nl.forEach(function(t){ctx.fillText(t,bx+S*0.03,yy);yy+=S*0.038;});
    var eW=_txEdit(st,'web',S,d.c1);ctx.fillStyle=eW.c;ctx.font='400 '+(S*0.022*eW.k)+"px 'Jost',sans-serif";ctx.fillText(d.web.toUpperCase(),bx+S*0.03+eW.dx,by+bh-S*0.03+eW.dy);
    ctx.textBaseline='alphabetic';
  }, _editReady:true}
];


  /* lista final de modelos */
  var MODELOS=[{ id:1, nombre:'Split Oro', sub:'Clásico (con frasco)', allowImg:true, draw:null }].concat(BELLE_IG_MODELOS_RAW);
  MODELOS.forEach(function(m){ if(m.allowImg===undefined) m.allowImg=(m.id===32||m.id===2||m.id===4||m.id===9||m.id===41); });

  function captions(d){
    var notas=d.notes.map(function(x){return x.nombre+(x.emoji?(' '+x.emoji):'');});
    var inline=notas.slice(0,6).join(' · '),emos=d.notes.map(function(x){return x.emoji;}).filter(Boolean).slice(0,8).join(' ');
    var hash=(d.empresa||'').replace(/[^a-z0-9]/gi,''),nl=inline?('Notas: '+inline+'.'):'';
    return [
      '✨ '+d.empresa+' — '+d.prod+' ✨\n\nUna fragancia que enamora. '+nl+'\n\n📲 Conseguila en nuestra web 👉 '+WEB+'\n\n#Perfumes'+(hash?(' #'+hash):'')+' #DistribuidoraBelle #Fragancias',
      '🔥 '+d.prod+' · '+d.empresa+'\n\n'+(emos?emos+'\n':'')+(inline||'')+'\n\n🛒 Pedidos y envíos a todo el país:\n'+WEB,
      'Descubrí '+d.prod+' de '+d.empresa+'.\n'+(inline?('Notas principales: '+inline+'.\n'):'')+'\n💌 Visitá '+WEB+' y elegí el tuyo.\n\n#Perfumería'+(hash?(' #'+hash):''),
      '😍 ¿Buscás tu próxima fragancia?\n'+d.prod+' ('+d.empresa+') ya está en Belle.\n\n'+(inline?('Notas: '+inline+'\n'):'')+'\nMirá todo el catálogo 🌐 '+WEB,
      d.empresa+' presenta: '+d.prod+' 🌟\n\n'+(emos?emos+'\n\n':'')+'Envíos a todo el país 🚚\n'+WEB
    ];
  }

  /* ====== dispatcher de render ====== */
  function render(cv,st){
    var ctx=cv.getContext('2d'),S=cv.width; ctx.clearRect(0,0,S,S);
    if(ctx.letterSpacing!==undefined)ctx.letterSpacing='0px';
    var m=MODELOS[st.modeloIdx]||MODELOS[0];
    if(m.id===1){ drawSplitOro(ctx,S,st); return; }
    var d=st.dataD; d.c1=st.colors[0]; d.c2=st.colors[1]; d._bottle = m.allowImg ? st.bottle : null; d._bottle2 = (m.id===32) ? st.bottle2 : null;
    try{ m.draw(ctx,S,d,st.notes,st); }catch(e){ console.error('Modelo '+m.id,e); }
  }

  /* ====== UI ====== */
  function abrir(id){
    var p=getProd(id); if(!p){ toast('No encontré el producto.','terr'); return; }
    var dataCap={ empresa:(p.empresa||'Belle'), prod:nombreProducto(p), sub:concentracionDe(p), notes:parseNotas(notasDeProducto(p)) };
    var dD=buildData(p);
    var st={ modeloIdx:0, data:dataCap, dataD:dD, colors:['#c4965a','#1f3a34'], _autoColors:['#c4965a','#1f3a34'], bottle:null, bottle2:null, _sysImg:null, notes:[],
      bScale:1,bDX:0,bDY:0,splitPct:42, tMarca:null,tNombre:null,tSub:null,tWeb:null, txActivo:'marca',
      tx:{marca:{size:1,dx:0,dy:0},nombre:{size:1,dx:0,dy:0},sub:{size:1,dx:0,dy:0},web:{size:1,dx:0,dy:0}} };

    var ov=document.createElement('div');ov.id='belleIGOverlay';
    ov.setAttribute('style','position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;overflow:auto');
    var box=document.createElement('div');
    box.setAttribute('style','background:#1d2024;border:1px solid #34383d;border-radius:16px;max-width:1040px;width:100%;max-height:96vh;overflow:auto;padding:18px;box-sizing:border-box;color:#e8e6e2;font-family:-apple-system,system-ui,sans-serif');

    var modelChips=MODELOS.map(function(m,i){
      return "<button class='igModelChip' data-i='"+i+"' style='flex:0 0 auto;background:#2a2e33;border:1px solid "+(i===0?'#c4965a':'#44484d')+";color:"+(i===0?'#fff':'#cfccc6')+";border-radius:9px;padding:7px 12px;font-size:.74rem;cursor:pointer;white-space:nowrap'>"+m.nombre+"</button>";
    }).join('');

    box.innerHTML=
      "<div style='display:flex;align-items:center;justify-content:space-between;margin-bottom:12px'>"+
        "<div style='font-weight:700;font-size:1rem'>📸 Publicidad Instagram — Feed</div>"+
        "<button id='igClose' style='background:#34383d;border:none;color:#fff;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:1rem'>✕</button>"+
      "</div>"+
      "<div style='font-size:.74rem;color:#a7a39c;margin-bottom:6px'>Elegí el modelo</div>"+
      "<div id='igModels' style='display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:14px'>"+modelChips+"</div>"+
      "<div style='display:flex;gap:18px;flex-wrap:wrap'>"+
        "<div style='flex:1;min-width:280px;text-align:center'>"+
          "<canvas id='igCanvas' width='2160' height='2160' style='width:100%;max-width:430px;aspect-ratio:1/1;border-radius:12px;background:#111;box-shadow:0 12px 36px rgba(0,0,0,.5)'></canvas>"+
          "<div id='igState' style='font-size:.78rem;color:#9a968f;margin-top:8px'>Generando imagen…</div>"+
        "</div>"+
        "<div style='flex:1;min-width:280px;display:flex;flex-direction:column;gap:13px'>"+
          "<div id='igImgBlock'>"+
            "<div style='font-size:.74rem;color:#a7a39c;margin-bottom:6px'>Imagen del perfume <span style='color:#7d7a74'>(opcional)</span></div>"+
            "<div style='display:flex;gap:8px'>"+
              "<button id='igSrcNone' style='flex:1;background:#2a2e33;border:1px solid #c4965a;color:#fff;border-radius:8px;padding:8px;font-size:.74rem;cursor:pointer'>🚫 Ninguna</button>"+
              "<button id='igSrcSys' style='flex:1;background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:8px;padding:8px;font-size:.74rem;cursor:pointer'>🖼️ Del sistema</button>"+
              "<button id='igSrcPng' style='flex:1;background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:8px;padding:8px;font-size:.74rem;cursor:pointer'>⬆️ Subir PNG</button>"+
              "<input type='file' id='igFile' accept='image/png,image/*' style='display:none'>"+
            "</div>"+
            "<button id='igRmBg' style='display:none;width:100%;margin-top:8px;background:#2a2e33;border:1px solid #c4965a;color:#fff;border-radius:8px;padding:8px;font-size:.74rem;cursor:pointer'>✂️ Quitar fondo blanco</button>"+
            "<div id='igImgSliders' style='margin-top:9px;display:none;flex-direction:column;gap:6px'>"+
              "<label style='font-size:.7rem;color:#cfccc6;display:flex;align-items:center;gap:8px'>Tamaño <input type='range' id='igSize' min='40' max='400' value='100' style='flex:1'></label>"+
              "<label style='font-size:.7rem;color:#cfccc6;display:flex;align-items:center;gap:8px'>Horizontal <input type='range' id='igX' min='-75' max='75' value='0' style='flex:1'></label>"+
              "<label style='font-size:.7rem;color:#cfccc6;display:flex;align-items:center;gap:8px'>Vertical <input type='range' id='igY' min='-65' max='65' value='0' style='flex:1'></label>"+
            "</div>"+
          "</div>"+
          "<div id='igImg2Block' style='display:none;margin-top:4px;border-top:1px solid #2a2e33;padding-top:10px'>"+
            "<div style='font-size:.74rem;color:#a7a39c;margin-bottom:6px'>Segunda imagen <span style='color:#7d7a74'>(va abajo · el perfume)</span></div>"+
            "<button id='igFile2Btn' style='width:100%;background:#2a2e33;border:1px solid #34383d;color:#fff;border-radius:8px;padding:8px;font-size:.74rem;cursor:pointer'>📷 Subir segunda imagen</button>"+
            "<input type='file' id='igFile2' accept='image/png,image/*' style='display:none'>"+
            "<button id='igRmBg2' style='display:none;width:100%;margin-top:8px;background:#2a2e33;border:1px solid #c4965a;color:#fff;border-radius:8px;padding:8px;font-size:.74rem;cursor:pointer'>✂️ Quitar fondo blanco</button>"+
          "</div>"+
          "<div>"+
            "<div style='font-size:.74rem;color:#a7a39c;margin-bottom:6px'>Colores <span style='color:#7d7a74'>(automáticos según la foto · editables)</span></div>"+
            "<div style='display:flex;gap:10px;align-items:center'>"+
              "<label style='font-size:.72rem;color:#cfccc6;display:flex;align-items:center;gap:6px'>Color 1 <input type='color' id='igC1' value='#c4965a' style='width:38px;height:28px;border:none;background:none;cursor:pointer'></label>"+
              "<label style='font-size:.72rem;color:#cfccc6;display:flex;align-items:center;gap:6px'>Color 2 <input type='color' id='igC2' value='#1f3a34' style='width:38px;height:28px;border:none;background:none;cursor:pointer'></label>"+
              "<button id='igAuto' style='margin-left:auto;background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:7px;padding:5px 9px;font-size:.7rem;cursor:pointer'>🎨 Auto</button>"+
            "</div>"+
          "</div>"+
          "<div id='igSplitBlock'>"+
            "<label style='display:block;font-size:.7rem;color:#cfccc6'>División &nbsp;<span style='color:#7d7a74'>(marca arriba / nombre abajo)</span><input type='range' id='igSplit' min='20' max='80' value='42' style='width:100%;margin-top:4px'></label>"+
          "</div>"+
          "<div id='igTextBlock'>"+
            "<div style='font-size:.74rem;color:#a7a39c;margin-bottom:6px'>Colores de los textos</div>"+
            "<div style='display:flex;gap:8px;flex-wrap:wrap'>"+
              "<label style='font-size:.66rem;color:#cfccc6;display:flex;flex-direction:column;align-items:center;gap:3px'>Marca<input type='color' id='igTMarca' value='#ffffff' style='width:42px;height:26px;border:none;background:none;cursor:pointer'></label>"+
              "<label style='font-size:.66rem;color:#cfccc6;display:flex;flex-direction:column;align-items:center;gap:3px'>Nombre<input type='color' id='igTNombre' value='#ffffff' style='width:42px;height:26px;border:none;background:none;cursor:pointer'></label>"+
              "<label style='font-size:.66rem;color:#cfccc6;display:flex;flex-direction:column;align-items:center;gap:3px'>Concentr.<input type='color' id='igTSub' value='#ffffff' style='width:42px;height:26px;border:none;background:none;cursor:pointer'></label>"+
              "<label style='font-size:.66rem;color:#cfccc6;display:flex;flex-direction:column;align-items:center;gap:3px'>Web<input type='color' id='igTWeb' value='#ffffff' style='width:42px;height:26px;border:none;background:none;cursor:pointer'></label>"+
            "</div>"+
            "<div style='font-size:.74rem;color:#a7a39c;margin:10px 0 6px'>Ajustar texto</div>"+
            "<div style='display:flex;gap:6px;margin-bottom:8px'>"+
              "<button class='igTxTab' data-t='marca' style='flex:1;background:#2a2e33;border:1px solid #c4965a;color:#fff;border-radius:7px;padding:6px 2px;font-size:.68rem;cursor:pointer'>Marca</button>"+
              "<button class='igTxTab' data-t='nombre' style='flex:1;background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:7px;padding:6px 2px;font-size:.68rem;cursor:pointer'>Nombre</button>"+
              "<button class='igTxTab' data-t='sub' style='flex:1;background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:7px;padding:6px 2px;font-size:.68rem;cursor:pointer'>Concentr.</button>"+
              "<button class='igTxTab' data-t='web' style='flex:1;background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:7px;padding:6px 2px;font-size:.68rem;cursor:pointer'>Web</button>"+
            "</div>"+
            "<div style='display:flex;flex-direction:column;gap:6px'>"+
              "<label style='font-size:.7rem;color:#cfccc6;display:flex;align-items:center;gap:8px'>Tamaño <input type='range' id='igTxSize' min='40' max='260' value='100' style='flex:1'></label>"+
              "<label style='font-size:.7rem;color:#cfccc6;display:flex;align-items:center;gap:8px'>Horizontal <input type='range' id='igTxX' min='-55' max='55' value='0' style='flex:1'></label>"+
              "<label style='font-size:.7rem;color:#cfccc6;display:flex;align-items:center;gap:8px'>Vertical <input type='range' id='igTxY' min='-55' max='55' value='0' style='flex:1'></label>"+
            "</div>"+
          "</div>"+
          "<div>"+
            "<div style='display:flex;align-items:center;justify-content:space-between;margin-bottom:6px'>"+
              "<span style='font-size:.74rem;color:#a7a39c'>Texto para compartir</span>"+
              "<button id='igOtro' style='background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:7px;padding:5px 9px;font-size:.7rem;cursor:pointer'>🔄 Otra opción</button>"+
            "</div>"+
            "<textarea id='igText' style='width:100%;min-height:120px;resize:vertical;background:#15181b;border:1px solid #34383d;border-radius:9px;color:#e8e6e2;padding:10px;font-size:.82rem;line-height:1.5;font-family:inherit;box-sizing:border-box'></textarea>"+
          "</div>"+
          "<div style='display:flex;gap:9px;flex-wrap:wrap'>"+
            "<button id='igShare' style='flex:1;min-width:140px;background:linear-gradient(135deg,#c4965a,#1f3a34);border:none;color:#fff;font-weight:700;border-radius:10px;padding:12px;cursor:pointer;font-size:.9rem'>📲 Compartir</button>"+
            "<button id='igDown' style='background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:10px;padding:12px 14px;cursor:pointer;font-size:.82rem'>⬇️ Imagen</button>"+
            "<button id='igCopy' style='background:#2a2e33;border:1px solid #44484d;color:#d7d3cd;border-radius:10px;padding:12px 14px;cursor:pointer;font-size:.82rem'>📋 Texto</button>"+
          "</div>"+
        "</div>"+
      "</div>";
    ov.appendChild(box);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){ if(e.target===ov) cerrar(); });
    function cerrar(){ if(ov.parentNode)ov.parentNode.removeChild(ov); }
    box.querySelector('#igClose').onclick=cerrar;

    var cv=box.querySelector('#igCanvas'),stateEl=box.querySelector('#igState');
    var c1i=box.querySelector('#igC1'),c2i=box.querySelector('#igC2'),txt=box.querySelector('#igText');
    var caps=captions(dataCap),capIdx=0; txt.value=caps[0];
    function repaint(){ render(cv,st); }

    /* visibilidad de bloques según modelo */
    var imgBlock=box.querySelector('#igImgBlock'),imgSliders=box.querySelector('#igImgSliders');
    var splitBlock=box.querySelector('#igSplitBlock'),textBlock=box.querySelector('#igTextBlock');
    var rmBgBtn=box.querySelector('#igRmBg');
    function syncModelUI(){
      var m=MODELOS[st.modeloIdx];
      imgBlock.style.display = m.allowImg ? 'block' : 'none';
      imgSliders.style.display = (m.allowImg && st.bottle) ? 'flex' : 'none';
      if(rmBgBtn) rmBgBtn.style.display = (m.allowImg && st.bottle) ? 'block' : 'none';
      var i2=box.querySelector('#igImg2Block'),r2=box.querySelector('#igRmBg2');
      if(i2) i2.style.display = (m.id===32) ? 'block' : 'none';
      if(r2) r2.style.display = (m.id===32 && st.bottle2) ? 'block' : 'none';
      var esSplit=(m.id===1);
      splitBlock.style.display = esSplit?'block':'none';
      textBlock.style.display = (esSplit||m._editReady)?'block':'none';
    }

    /* selector de modelos */
    var chips=box.querySelectorAll('.igModelChip');
    for(var ci=0;ci<chips.length;ci++){ (function(b){ b.onclick=function(){
      st.modeloIdx=+b.getAttribute('data-i');
      for(var k=0;k<chips.length;k++){ var on=(+chips[k].getAttribute('data-i')===st.modeloIdx); chips[k].style.borderColor=on?'#c4965a':'#44484d'; chips[k].style.color=on?'#fff':'#cfccc6'; }
      syncModelUI(); repaint();
    }; })(chips[ci]); }

    box.querySelector('#igOtro').onclick=function(){ capIdx=(capIdx+1)%caps.length; txt.value=caps[capIdx]; };
    box.querySelector('#igAuto').onclick=function(){ st.colors=st._autoColors.slice(); c1i.value=st.colors[0]; c2i.value=st.colors[1]; repaint(); };
    c1i.oninput=function(){ st.colors[0]=c1i.value; repaint(); };
    c2i.oninput=function(){ st.colors[1]=c2i.value; repaint(); };
    box.querySelector('#igSize').oninput=function(){ st.bScale=this.value/100; repaint(); };
    box.querySelector('#igX').oninput=function(){ st.bDX=this.value/100; repaint(); };
    box.querySelector('#igY').oninput=function(){ st.bDY=this.value/100; repaint(); };
    box.querySelector('#igSplit').oninput=function(){ st.splitPct=+this.value; repaint(); };
    box.querySelector('#igTMarca').oninput=function(){ st.tMarca=this.value; repaint(); };
    box.querySelector('#igTNombre').oninput=function(){ st.tNombre=this.value; repaint(); };
    box.querySelector('#igTSub').oninput=function(){ st.tSub=this.value; repaint(); };
    box.querySelector('#igTWeb').oninput=function(){ st.tWeb=this.value; repaint(); };
    var _txTabs=box.querySelectorAll('.igTxTab'),_txSize=box.querySelector('#igTxSize'),_txX=box.querySelector('#igTxX'),_txY=box.querySelector('#igTxY');
    function _loadTx(){ var t=st.tx[st.txActivo]; _txSize.value=Math.round((t.size||1)*100); _txX.value=Math.round((t.dx||0)*100); _txY.value=Math.round((t.dy||0)*100); }
    function _selTx(t){ st.txActivo=t; for(var i=0;i<_txTabs.length;i++){_txTabs[i].style.borderColor=(_txTabs[i].getAttribute('data-t')===t)?'#c4965a':'#44484d';} _loadTx(); }
    for(var _i=0;_i<_txTabs.length;_i++){ (function(b){ b.onclick=function(){ _selTx(b.getAttribute('data-t')); }; })(_txTabs[_i]); }
    _txSize.oninput=function(){ st.tx[st.txActivo].size=this.value/100; repaint(); };
    _txX.oninput=function(){ st.tx[st.txActivo].dx=this.value/100; repaint(); };
    _txY.oninput=function(){ st.tx[st.txActivo].dy=this.value/100; repaint(); };
    _selTx('marca');

    /* imagen del perfume */
    function btnImg(which){
      box.querySelector('#igSrcNone').style.borderColor = which==='none'?'#c4965a':'#44484d';
      box.querySelector('#igSrcSys').style.borderColor = which==='sys'?'#c4965a':'#44484d';
      box.querySelector('#igSrcPng').style.borderColor = which==='png'?'#c4965a':'#44484d';
    }
    box.querySelector('#igSrcNone').onclick=function(){ st.bottle=null; btnImg('none'); syncModelUI(); stateEl.textContent='Sin imagen.'; repaint(); };
    box.querySelector('#igSrcSys').onclick=function(){
      btnImg('sys');
      if(st._sysImg){ st.bottle=st._sysImg; syncModelUI(); stateEl.textContent='Foto del sistema cargada.'; repaint(); return; }
      if(!p.imagen_url){ stateEl.textContent='Este producto no tiene foto cargada. Podés subir un PNG.'; return; }
      stateEl.textContent='Cargando foto del sistema…';
      loadImg(p.imagen_url).then(function(img){ st._sysImg=removeWhite(img); st.bottle=st._sysImg; syncModelUI(); stateEl.textContent='Foto del sistema cargada.'; repaint(); })
        .catch(function(){ stateEl.textContent='⚠️ No se pudo usar la foto del sistema. Probá “Subir PNG”.'; });
    };
    box.querySelector('#igSrcPng').onclick=function(){ box.querySelector('#igFile').click(); };
    box.querySelector('#igFile').onchange=function(e){
      var f=e.target.files&&e.target.files[0]; if(!f)return; btnImg('png'); stateEl.textContent='Cargando PNG…';
      blobToImg(f).then(function(img){ st.bottle=img; syncModelUI(); stateEl.textContent='PNG cargado. Si tiene fondo blanco, tocá ✂️.'; repaint(); }).catch(function(){ stateEl.textContent='No se pudo cargar ese archivo.'; });
    };
    if(rmBgBtn) rmBgBtn.onclick=function(){
      if(!st.bottle){ stateEl.textContent='Primero cargá o elegí una imagen.'; return; }
      stateEl.textContent='Quitando fondo blanco…';
      setTimeout(function(){
        try{ st.bottle=removeWhiteBG(st.bottle); stateEl.textContent='✂️ Fondo blanco eliminado.'; repaint(); }
        catch(e){ stateEl.textContent='No se pudo quitar el fondo de esa imagen.'; }
      },30);
    };

    /* segunda imagen (Dupe Hero: foto de abajo) */
    var file2Btn=box.querySelector('#igFile2Btn'),file2El=box.querySelector('#igFile2'),rmBg2Btn=box.querySelector('#igRmBg2');
    if(file2Btn) file2Btn.onclick=function(){ file2El.click(); };
    if(file2El) file2El.onchange=function(e){
      var f=e.target.files&&e.target.files[0]; if(!f)return; stateEl.textContent='Cargando segunda imagen…';
      blobToImg(f).then(function(img){ st.bottle2=img; syncModelUI(); stateEl.textContent='Segunda imagen cargada. Si tiene fondo blanco, tocá ✂️.'; repaint(); }).catch(function(){ stateEl.textContent='No se pudo cargar ese archivo.'; });
    };
    if(rmBg2Btn) rmBg2Btn.onclick=function(){
      if(!st.bottle2){ stateEl.textContent='Primero cargá la segunda imagen.'; return; }
      stateEl.textContent='Quitando fondo blanco…';
      setTimeout(function(){
        try{ st.bottle2=removeWhiteBG(st.bottle2); stateEl.textContent='✂️ Fondo blanco eliminado.'; repaint(); }
        catch(e){ stateEl.textContent='No se pudo quitar el fondo de esa imagen.'; }
      },30);
    };

    box.querySelector('#igDown').onclick=function(){ cv.toBlob(function(b){ if(!b){toast('No se pudo generar la imagen.','terr');return;} var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(dataCap.empresa+'_'+dataCap.prod+'_'+(MODELOS[st.modeloIdx].nombre)).replace(/[^a-z0-9]+/gi,'_')+'.jpg';a.click(); },'image/jpeg',0.92); };
    box.querySelector('#igCopy').onclick=function(){ try{ navigator.clipboard.writeText(txt.value); var b=box.querySelector('#igCopy'),o=b.textContent; b.textContent='✅ Copiado'; setTimeout(function(){b.textContent=o;},1400);}catch(e){} };
    box.querySelector('#igShare').onclick=function(){
      cv.toBlob(function(blob){ if(!blob){toast('No se pudo generar la imagen para compartir.','terr');return;}
        var file=new File([blob],(dataCap.empresa+'_'+dataCap.prod).replace(/[^a-z0-9]+/gi,'_')+'.jpg',{type:'image/jpeg'});
        var payload={ text:txt.value }; if(navigator.canShare&&navigator.canShare({files:[file]})){ payload.files=[file]; }
        if(navigator.share){ navigator.share(payload).catch(function(){}); }
        else { var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click(); try{navigator.clipboard.writeText(txt.value);}catch(e){} toast('Imagen descargada y texto copiado. Abrí Instagram y publicá. 📲','tok',5000); }
      },'image/jpeg',0.92);
    };

    /* fuentes + primer pintado */
    (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){
      return Promise.all([
        document.fonts?document.fonts.load("600 100px 'Bodoni Moda'").catch(function(){}):0,
        document.fonts?document.fonts.load("600 100px 'Cormorant Garamond'").catch(function(){}):0,
        document.fonts?document.fonts.load("500 100px 'Jost'").catch(function(){}):0,
        document.fonts?document.fonts.load("400 100px 'Marcellus'").catch(function(){}):0,
        document.fonts?document.fonts.load("700 100px 'Playfair Display'").catch(function(){}):0
      ]);
    }).then(repaint);

    btnImg('none'); syncModelUI();

    /* AUTO-COLOR de entrada: lee los 2 colores dominantes de la foto del perfume.
       Fallback: color del líquido (ficha). No carga la imagen en el diseño. */
    function fallbackColores(){
      var liq=colorLiquidoHex(dD.colorliq,'');
      if(liq){ st._autoColors=[liq, isLight(liq)?darken(liq,.55):lighten(liq,.55)]; }
      else { st._autoColors=['#c4965a','#1f3a34']; }
      st.colors=st._autoColors.slice(); c1i.value=_toHex(st.colors[0]); c2i.value=_toHex(st.colors[1]); repaint();
    }
    function _toHex(c){ if(c[0]==='#')return c; var m=parseCol(c); function h(v){v=v.toString(16);return v.length<2?'0'+v:v;} return '#'+h(m.r)+h(m.g)+h(m.b); }
    if(p.imagen_url){
      stateEl.textContent='Detectando colores del perfume…';
      loadImg(p.imagen_url).then(function(img){
        st._sysImg=removeWhite(img); /* lo dejo listo por si elige "Del sistema" */
        var auto=autoColorsFromImg(img);
        if(auto){ st._autoColors=auto; st.colors=auto.slice(); c1i.value=auto[0]; c2i.value=auto[1]; stateEl.textContent='Colores tomados de la foto. Elegí modelo o cambialos.'; repaint(); }
        else { fallbackColores(); stateEl.textContent='Listo. Elegí el modelo.'; }
      }).catch(function(){ fallbackColores(); stateEl.textContent='Listo. Elegí el modelo.'; });
    } else { fallbackColores(); stateEl.textContent='Sin foto: colores por el líquido. Elegí el modelo.'; }

    /* notas con fotos reales */
    loadNotasMaestras().then(function(map){
      var proms=[];
      dD.notas.forEach(function(nombre){
        var url=fotoDeNota(map,nombre); var slot={nombre:nombre,img:null}; st.notes.push(slot);
        if(url){ proms.push(loadImg(url).then(function(img){ slot.img=img; repaint(); }).catch(function(){})); }
      });
      repaint();
      // repintado final garantizado cuando TODAS las fotos terminaron de cargar
      if(proms.length) Promise.all(proms).then(function(){ repaint(); });
    });

    repaint();
  }

  window.belleIGAbrir = abrir;
})();

