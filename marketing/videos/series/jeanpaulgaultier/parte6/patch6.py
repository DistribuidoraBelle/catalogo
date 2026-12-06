import re
s=open('index.html').read()
a=s.index('var TH={');b=s.index('};',a)+2
s=s[:a]+"""var TH={mar:{light:0,fg:'#fff',acc:'#D9B45A',word:'#F3D27A',wst:'#0A1E4A',panel:'#0A1E4A',band:'#0A1E4A'},
 oro:{light:1,fg:'#4A2E05',acc:'#9A6A12',word:'#fff',wst:'#8A5A0A',panel:'#5A3A08',band:'#5A3A08'},
 ambar:{light:0,fg:'#fff',acc:'#E0A04A',word:'#FFD9A0',wst:'#3A1404',panel:'#3A1404',band:'#3A1404'},
 frutal:{light:1,fg:'#8A1238',acc:'#C9A44C',word:'#fff',wst:'#C2185B',panel:'#9E1650',band:'#9E1650'},
 noche:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E2C26A',wst:'#000',panel:'#111',band:'#111'}};"""+s[b:]
a=s.index('function bgSatin');b=s.index('function intro(')
s=s[:a]+r"""function conos(t,sp,op){var s='';var off=(t*sp)%240;for(var r=0;r<11;r++){var y=-240+off+r*240;for(var c=0;c<5;c++){var x=(r%2?150:30)+c*240,yy=y+Math.sin(t*1.5+c+r)*6;s+='<g transform="translate('+x+' '+yy.toFixed(1)+')" opacity="'+op+'"><path d="M -30 -14 Q -15 -34 0 -14 Q 15 -34 30 -14 L 0 34 Z" fill="url(#gold)" stroke="#7A5A10" stroke-width="2.5"/><path d="M -18 -18 L -4 26 M 18 -18 L 4 26 M 0 -14 L 0 34" stroke="#7A5A10" stroke-width="1.5"/></g>'}}return s}
function bgMar(t){var s='<linearGradient id="mr1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B3F8F"/><stop offset=".6" stop-color="#0F2A66"/><stop offset="1" stop-color="#071636"/></linearGradient><rect width="1080" height="1920" fill="url(#mr1)"/>';
 for(var i=0;i<26;i++){var y=150+i*70+Math.sin(t*1.2+i)*6;var d='M -20 '+y;for(var x=0;x<=1100;x+=60)d+=' L '+x+' '+(y+Math.sin(x/90+t*2+i)*8).toFixed(1);s+='<path d="'+d+'" stroke="#9CC4FF" stroke-width="2" fill="none" opacity="'+(0.12+0.08*Math.sin(i))+'"/>'}
 return s+conos(t,12,.3)+sparks(t,'#F3D27A',20)}
function bgOro(t){var s=marin(t,'#F6D98A','#D9A33A',64,10,22);s+=conos(t,22,.5);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".35" filter="url(#bb)"/>'}
function bgAmbar(t){var s='<linearGradient id="am1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A1404"/><stop offset=".55" stop-color="#7A3A10"/><stop offset="1" stop-color="#2A0E02"/></linearGradient><rect width="1080" height="1920" fill="url(#am1)"/>';s+='<circle cx="540" cy="900" r="640" fill="#C2681E" opacity=".35" filter="url(#bb)"/>';return s+conos(t,14,.3)+sparks(t,'#FFD9A0',24)}
function bgFrutal(t){var s=marin(t,'#FFE4EC','#F7A6BE',64,10,22);s+=conos(t,20,.55);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".4" filter="url(#bb)"/>'}
function bgNoche(t){var s='<radialGradient id="nc1" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#2E2A2A"/><stop offset=".65" stop-color="#0E0C0C"/><stop offset="1" stop-color="#000"/></radialGradient><rect width="1080" height="1920" fill="url(#nc1)"/>';var off=(t*14)%120;
 for(var k=-20;k<30;k++){var x0=k*120+off;s+='<line x1="'+x0+'" y1="0" x2="'+(x0+1920)+'" y2="1920" stroke="#C9A44C" stroke-width="1.5" opacity=".2"/><line x1="'+(x0+1920)+'" y1="0" x2="'+x0+'" y2="1920" stroke="#C9A44C" stroke-width="1.5" opacity=".2"/>'}return s+sparks(t,'#E2C26A',26)}
function BG(sc,lt){var f={mar:bgMar,oro:bgOro,ambar:bgAmbar,frutal:bgFrutal,noche:bgNoche}[sc.bg];return f(lt)}
"""+s[b:]
s=s.replace("PARTE 5 · CLASSIQUE Y LA BELLE","PARTE 6 · DIVINE Y LA FAVORITE")
s=re.sub(r"var LAY=\[.*?\];","var LAY=[['j83889.png',145,1600,540],['j93887.png',340,1610,540],['j137522.png',540,1625,600],['j106574.png',740,1610,540],['j120379.png',935,1600,540]];",s,flags=re.S)
s=re.sub(r"\['j427.png'.*?\]\.forEach\(function\(b\)","['j83889.png','j93887.png','j106574.png','j120379.png','j137522.png'].forEach(function(b)",s)
s=s.replace("function outro(lt){var o=bgNochero(lt)","function outro(lt){var o=bgNoche(lt)")
s=s.replace("var x=110+i*860/(nb-1),h=nb<6?470:400,","var x=150+i*780/(nb-1),h=nb<6?440:400,")
open('index.html','w').write(s)
