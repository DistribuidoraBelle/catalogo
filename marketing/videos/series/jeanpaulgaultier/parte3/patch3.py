s=open('index.html').read()
a=s.index('var TH={');b=s.index('};',a)+2
s=s[:a]+"""var TH={ring:{light:0,fg:'#fff',acc:'#D9B45A',word:'#F3D27A',wst:'#5A0610',panel:'#5A0610',band:'#5A0610'},
 negro:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E2C26A',wst:'#000',panel:'#111',band:'#111'},
 oro:{light:1,fg:'#4A2E05',acc:'#9A6A12',word:'#fff',wst:'#8A5A0A',panel:'#5A3A08',band:'#5A3A08'},
 azul:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E2C26A',wst:'#06122E',panel:'#0A1A40',band:'#0A1A40'},
 cereza:{light:0,fg:'#fff',acc:'#E0A04A',word:'#FFD9A0',wst:'#3A0610',panel:'#3A0610',band:'#3A0610'}};"""+s[b:]
a=s.index('function figleaf');b=s.index('function intro(')
s=s[:a]+r"""function crown(x,y,sc,op){return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+sc+')" opacity="'+op+'"><path d="M -40 20 L -46 -22 L -22 -2 L 0 -34 L 22 -2 L 46 -22 L 40 20 Z" fill="url(#gold)" stroke="#7A5A10" stroke-width="3" stroke-linejoin="round"/><rect x="-42" y="20" width="84" height="12" rx="3" fill="url(#gold)" stroke="#7A5A10" stroke-width="3"/><circle cx="-46" cy="-24" r="6" fill="url(#gold)"/><circle cx="0" cy="-36" r="6" fill="url(#gold)"/><circle cx="46" cy="-24" r="6" fill="url(#gold)"/></g>'}
function crownGrid(t,sp,op,sc){var s='';var off=(t*sp)%240;for(var r=0;r<11;r++){var y=-240+off+r*240;for(var c=0;c<5;c++){var x=(r%2?150:30)+c*240;s+=crown(x,y+Math.sin(t*1.5+c+r)*6,sc,op)}}return s}
function ropes(t,col){var s='';[300,560,1500,1760].forEach(function(y,i){var d='M -20 '+y;for(var x=0;x<=1100;x+=60)d+=' L '+x+' '+(y+Math.sin(x/200+t*1.4+i)*8).toFixed(1);s+='<path d="'+d+'" stroke="#000" stroke-opacity=".35" stroke-width="26" fill="none" transform="translate(0 8)"/><path d="'+d+'" stroke="'+col+'" stroke-width="22" fill="none"/><path d="'+d+'" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" transform="translate(0 -6)"/>'});return s}
function sparks(t,col,n){var s='';for(var i=0;i<n;i++){var x=hsh(i+3)*1080,y=(hsh(i+9)*1920+t*30*(0.5+hsh(i)))%1960-20,tw=0.4+0.6*Math.abs(Math.sin(t*2+i));s+='<rect x="'+x+'" y="'+y+'" width="'+(5+hsh(i)*6)+'" height="'+(9+hsh(i+1)*8)+'" fill="'+col+'" opacity="'+(0.7*tw)+'" transform="rotate('+(t*60+i*37)%360+' '+x+' '+y+')"/>'}return s}
function bgRing(t){var s='<radialGradient id="rg1" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#D0182A"/><stop offset=".6" stop-color="#8E0B18"/><stop offset="1" stop-color="#3A030A"/></radialGradient><rect width="1080" height="1920" fill="url(#rg1)"/>';s+=crownGrid(t,16,.22,0.8);s+=ropes(t,'#F4EDE0');return s+sparks(t,'#F3D27A',26)}
function bgNegro(t){var s='<radialGradient id="ng1" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#2A2A2A"/><stop offset=".65" stop-color="#0E0E0E"/><stop offset="1" stop-color="#000"/></radialGradient><rect width="1080" height="1920" fill="url(#ng1)"/>';var off=(t*16)%150;
 for(var k=-20;k<30;k++){var x0=k*150+off;s+='<line x1="'+x0+'" y1="0" x2="'+(x0+1920)+'" y2="1920" stroke="#C9A44C" stroke-width="2" opacity=".22"/><line x1="'+(x0+1920)+'" y1="0" x2="'+x0+'" y2="1920" stroke="#C9A44C" stroke-width="2" opacity=".22"/>'}return s+crownGrid(t,10,.35,0.55)+sparks(t,'#E2C26A',18)}
function bgOro(t){var s=marin(t,'#F6D98A','#D9A33A',64,10,22);s+=crownGrid(t,22,.5,0.6);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".35" filter="url(#bb)"/>'}
function bgAzul(t){var s='<linearGradient id="az1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2F66"/><stop offset=".6" stop-color="#0D1B44"/><stop offset="1" stop-color="#050C24"/></linearGradient><rect width="1080" height="1920" fill="url(#az1)"/>';var off=(t*10)%36;
 for(var x=-36+off;x<1100;x+=36)s+='<rect x="'+x.toFixed(1)+'" y="0" width="3" height="1920" fill="#6F8CD6" opacity=".18"/>';s+='<circle cx="540" cy="950" r="620" fill="#2D4FA8" opacity=".35" filter="url(#bb)"/>';return s+crownGrid(t,12,.28,0.55)+sparks(t,'#E2C26A',14)}
function bgCereza(t){var s='<linearGradient id="cz1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A0714"/><stop offset=".55" stop-color="#8A2A12"/><stop offset="1" stop-color="#E9D9C4"/></linearGradient><rect width="1080" height="1920" fill="url(#cz1)"/>';s+='<circle cx="540" cy="900" r="640" fill="#C2541E" opacity=".35" filter="url(#bb)"/>';return s+crownGrid(t,14,.25,0.6)+sparks(t,'#FFD9A0',24)}
function BG(sc,lt){if(sc.bg==='ring')return bgRing(lt);if(sc.bg==='negro')return bgNegro(lt);if(sc.bg==='oro')return bgOro(lt);if(sc.bg==='azul')return bgAzul(lt);return bgCereza(lt)}
"""+s[b:]
s=s.replace("PARTE 2 · LE BEAU","PARTE 3 · SCANDAL POUR HOMME")
s=s.replace("function outro(lt){var o=marin(lt,'#EAF7F2','#1C8C82',64,10,26)+leafGrid(lt,64,26,function(x,y,r){return figleaf(x,y,0.42,'#C9A44C',r,.95)})+'<circle cx=\"540\" cy=\"1050\" r=\"720\" fill=\"#fff\" opacity=\".55\" filter=\"url(#bb)\"/>';","function outro(lt){var o=bgRing(lt)+'<circle cx=\"540\" cy=\"1050\" r=\"720\" fill=\"#000\" opacity=\".35\" filter=\"url(#bb)\"/>';")
s=s.replace("T('¿CON CUÁL',540,430,{f:'Anton',s:150,c:'#0B4F49'","T('¿CON CUÁL',540,430,{f:'Anton',s:150,c:'#fff'").replace("T('TE QUEDÁS?',540,600,{f:'Anton',s:170,c:'#0F8278',op:qk,st:'#fff'","T('TE QUEDÁS?',540,600,{f:'Anton',s:170,c:'#F3D27A',op:qk,st:'#5A0610'")
s=s.replace('rx="48" fill="#0B4F49"','rx="48" fill="#111"')
s=s.replace("var x=180+i*720/(nb-1),h=nb<6?600:470,","var x=150+i*780/(nb-1),h=nb<6?560:470,")
s=s.replace("#0F8278","#D9B45A")
open('index.html','w').write(s)
