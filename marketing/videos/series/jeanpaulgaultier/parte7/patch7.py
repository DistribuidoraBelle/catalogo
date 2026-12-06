import re
s=open('index.html').read()
a=s.index('var TH={');b=s.index('};',a)+2
s=s[:a]+"""var TH={ambar:{light:0,fg:'#fff',acc:'#E0A04A',word:'#FFD9A0',wst:'#3A1404',panel:'#3A1404',band:'#3A1404'},
 negro:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E2C26A',wst:'#000',panel:'#111',band:'#111'},
 piton:{light:0,fg:'#fff',acc:'#C9A44C',word:'#F0D9A0',wst:'#2A1E0A',panel:'#2A1E0A',band:'#2A1E0A'},
 rosa:{light:0,fg:'#fff',acc:'#D9B45A',word:'#F7D0D0',wst:'#4A1A22',panel:'#4A1A22',band:'#4A1A22'},
 cuero:{light:0,fg:'#fff',acc:'#D98A3A',word:'#F3C98A',wst:'#2A1206',panel:'#2A1206',band:'#2A1206'},
 verde:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E6E89A',wst:'#1E2A08',panel:'#1E2A08',band:'#1E2A08'},
 naranja:{light:0,fg:'#fff',acc:'#FFD23F',word:'#FFE7B0',wst:'#7A2206',panel:'#7A2206',band:'#7A2206'}};"""+s[b:]
a=s.index('function conos');b=s.index('function intro(')
s=s[:a]+r"""function firma(t,sp,op){var s='';var off=(t*sp)%240;for(var r=0;r<11;r++){var y=-240+off+r*240;for(var c=0;c<5;c++){var x=(r%2?150:30)+c*240,yy=y+Math.sin(t*1.5+c+r)*6;s+='<g transform="translate('+x+' '+yy.toFixed(1)+') rotate(-12)" opacity="'+op+'"><text x="0" y="0" text-anchor="middle" font-family="Caveat" font-weight="700" font-size="46" fill="url(#gold)">Gaultier</text><path d="M -52 10 Q 0 22 56 6" stroke="url(#gold)" stroke-width="3" fill="none"/></g>'}}return s}
function radial(id,c0,c1,c2){return '<radialGradient id="'+id+'" cx="50%" cy="46%" r="72%"><stop offset="0" stop-color="'+c0+'"/><stop offset=".62" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></radialGradient><rect width="1080" height="1920" fill="url(#'+id+')"/>'}
function bgAmbar(t){return radial('g1','#A3501A','#4A1C06','#140600')+firma(t,14,.28)+sparks(t,'#FFD9A0',22)}
function bgNegro(t){var s=radial('g2','#2E2A2A','#0E0C0C','#000');var off=(t*14)%120;for(var k=-20;k<30;k++){var x0=k*120+off;s+='<line x1="'+x0+'" y1="0" x2="'+(x0+1920)+'" y2="1920" stroke="#C9A44C" stroke-width="1.5" opacity=".18"/><line x1="'+(x0+1920)+'" y1="0" x2="'+x0+'" y2="1920" stroke="#C9A44C" stroke-width="1.5" opacity=".18"/>'}return s+firma(t,10,.25)+sparks(t,'#E2C26A',22)}
function bgPiton(t){var s=radial('g3','#6E5A30','#2E2410','#0E0A04');var off=(t*10)%90;for(var r=-1;r<24;r++)for(var c=-1;c<14;c++){var x=c*90+(r%2?45:0),y=r*80+off;s+='<path d="M '+x+' '+(y-34)+' L '+(x+40)+' '+y+' L '+x+' '+(y+34)+' L '+(x-40)+' '+y+' Z" fill="none" stroke="#C9A44C" stroke-width="2" opacity="'+(0.12+0.1*Math.abs(Math.sin(r*1.3+c)))+'"/>'}return s+sparks(t,'#F0D9A0',18)}
function bgRosa(t){return radial('g4','#8A3A48','#3A1018','#120306')+firma(t,14,.3)+sparks(t,'#F7D0D0',22)}
function bgCuero(t){var s=radial('g5','#7A4018','#2E1406','#0C0400');for(var i=0;i<40;i++){var y=i*50+(t*8)%50;s+='<path d="M -20 '+y+' Q 270 '+(y+12)+' 540 '+y+' T 1100 '+y+'" stroke="#E8B070" stroke-width="1" fill="none" opacity=".08"/>'}for(var i=0;i<7;i++){var y=200+i*260;s+='<line x1="40" y1="'+y+'" x2="1040" y2="'+y+'" stroke="#E8B070" stroke-width="3" stroke-dasharray="14 10" opacity=".28"/>'}return s+sparks(t,'#F3C98A',16)}
function bgVerde(t){return radial('g6','#5E6A1E','#24300A','#0A1002')+firma(t,12,.3)+sparks(t,'#E6E89A',20)}
function bgNaranja(t){var s=marin(t,'#F2662B','#D9481A',64,10,22);return s+firma(t,18,.4)+'<circle cx="540" cy="1000" r="680" fill="#7A2206" opacity=".25" filter="url(#bb)"/>'+sparks(t,'#FFE7B0',16)}
function BG(sc,lt){var f={ambar:bgAmbar,negro:bgNegro,piton:bgPiton,rosa:bgRosa,cuero:bgCuero,verde:bgVerde,naranja:bgNaranja}[sc.bg];return f(lt)}
"""+s[b:]
s=s.replace("PARTE 6 · DIVINE Y LA FAVORITE","PARTE 7 · LES ATELIERS GAULTIER")
s=re.sub(r"var LAY=\[.*?\];","var LAY=[['j133744.png',300,1425,420],['j133745.png',540,1420,430],['j133746.png',780,1425,420],['j133741.png',180,1590,460],['j76519.png',413,1600,470],['j133748.png',650,1600,460],['j133751.png',890,1590,460]];",s,flags=re.S)
s=re.sub(r"\['j83889.png'.*?\]\.forEach\(function\(b\)","['j133741.png','j133744.png','j133745.png','j133746.png','j133748.png','j133751.png','j76519.png'].forEach(function(b)",s)
s=s.replace("function outro(lt){var o=bgNoche(lt)","function outro(lt){var o=bgNegro(lt)")
s=s.replace("var x=150+i*780/(nb-1),h=nb<6?440:400,","var x=110+i*860/(nb-1),h=nb<6?440:330,")
open('index.html','w').write(s)
