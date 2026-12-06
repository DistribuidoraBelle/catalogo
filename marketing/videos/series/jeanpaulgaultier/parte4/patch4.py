s=open('index.html').read()
a=s.index('var TH={');b=s.index('};',a)+2
s=s[:a]+"""var TH={rosa:{light:1,fg:'#6E1238',acc:'#C2185B',word:'#fff',wst:'#B3124E',panel:'#8E1446',band:'#8E1446'},
 rojo:{light:0,fg:'#fff',acc:'#D9B45A',word:'#F3D27A',wst:'#5A0610',panel:'#5A0610',band:'#5A0610'},
 oro:{light:1,fg:'#4A2E05',acc:'#9A6A12',word:'#fff',wst:'#8A5A0A',panel:'#5A3A08',band:'#5A3A08'},
 violeta:{light:0,fg:'#fff',acc:'#D9B45A',word:'#F3D27A',wst:'#2A0838',panel:'#3A0B4E',band:'#3A0B4E'},
 ambar:{light:0,fg:'#fff',acc:'#E0A04A',word:'#FFD9A0',wst:'#4A1A06',panel:'#4A1A06',band:'#4A1A06'}};"""+s[b:]
a=s.index('function crownGrid');b=s.index('function ropes')
s=s[:a]+r"""function lips(x,y,sc,op){return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+sc+')" opacity="'+op+'"><path d="M -44 0 C -34 -16 -18 -22 -8 -14 C -3 -10 0 -10 0 -10 C 0 -10 3 -10 8 -14 C 18 -22 34 -16 44 0 C 30 4 12 4 0 2 C -12 4 -30 4 -44 0 Z" fill="url(#gold)"/><path d="M -44 0 C -30 6 -12 6 0 4 C 12 6 30 6 44 0 C 30 22 12 26 0 26 C -12 26 -30 22 -44 0 Z" fill="url(#gold)"/><path d="M -40 1 C -20 5 20 5 40 1" stroke="#7A5A10" stroke-width="3" fill="none"/></g>'}
function crownGrid(t,sp,op,sc){var s='';var off=(t*sp)%240;for(var r=0;r<11;r++){var y=-240+off+r*240;for(var c=0;c<5;c++){var x=(r%2?150:30)+c*240;s+=lips(x,y+Math.sin(t*1.5+c+r)*6,sc*0.9,op)}}return s}
"""+s[b:]
a=s.index('function bgRing');b=s.index('function intro(')
s=s[:a]+r"""function bgRosa(t){var s=marin(t,'#FCE4EE','#F4A9C6',64,10,22);s+=crownGrid(t,20,.55,0.75);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".45" filter="url(#bb)"/>'}
function bgRojo(t){var s='<radialGradient id="rj1" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#D0182A"/><stop offset=".6" stop-color="#8E0B18"/><stop offset="1" stop-color="#3A030A"/></radialGradient><rect width="1080" height="1920" fill="url(#rj1)"/>';return s+crownGrid(t,16,.3,0.8)+sparks(t,'#F3D27A',26)}
function bgOro(t){var s=marin(t,'#F6D98A','#D9A33A',64,10,22);s+=crownGrid(t,22,.5,0.7);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".35" filter="url(#bb)"/>'}
function bgVioleta(t){var s='<linearGradient id="vi1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A1A78"/><stop offset=".6" stop-color="#34084A"/><stop offset="1" stop-color="#16021F"/></linearGradient><rect width="1080" height="1920" fill="url(#vi1)"/>';var off=(t*10)%36;
 for(var x=-36+off;x<1100;x+=36)s+='<rect x="'+x.toFixed(1)+'" y="0" width="3" height="1920" fill="#C79BE8" opacity=".16"/>';s+='<circle cx="540" cy="950" r="620" fill="#8E3CC0" opacity=".35" filter="url(#bb)"/>';return s+crownGrid(t,12,.3,0.7)+sparks(t,'#F3D27A',18)}
function bgAmbar(t){var s='<linearGradient id="am1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A1A06"/><stop offset=".55" stop-color="#9A4A14"/><stop offset="1" stop-color="#B07A50"/></linearGradient><rect width="1080" height="1920" fill="url(#am1)"/>';s+='<circle cx="540" cy="900" r="640" fill="#D9762A" opacity=".35" filter="url(#bb)"/>';return s+crownGrid(t,14,.3,0.75)+sparks(t,'#FFD9A0',24)}
function BG(sc,lt){if(sc.bg==='rosa')return bgRosa(lt);if(sc.bg==='rojo')return bgRojo(lt);if(sc.bg==='oro')return bgOro(lt);if(sc.bg==='violeta')return bgVioleta(lt);return bgAmbar(lt)}
"""+s[b:]
s=s.replace("PARTE 3 · SCANDAL POUR HOMME","PARTE 4 · SCANDAL (ELLA)")
s=s.replace("function outro(lt){var o=bgRing(lt)+'<circle cx=\"540\" cy=\"1050\" r=\"720\" fill=\"#000\" opacity=\".35\" filter=\"url(#bb)\"/>';","function outro(lt){var o=bgRojo(lt)+'<circle cx=\"540\" cy=\"1050\" r=\"720\" fill=\"#000\" opacity=\".3\" filter=\"url(#bb)\"/>';")
s=s.replace("var x=135+i*810/(nb-1),h=nb<6?400:470,","var x=135+i*810/(nb-1),h=nb<6?470:470,")
open('index.html','w').write(s)
