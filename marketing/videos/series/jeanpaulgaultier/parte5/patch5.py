s=open('index.html').read()
a=s.index('var TH={');b=s.index('};',a)+2
s=s[:a]+"""var TH={satin:{light:1,fg:'#7A3A2A',acc:'#C0705A',word:'#fff',wst:'#B5654E',panel:'#8E4A38',band:'#8E4A38'},
 encaje:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E2C26A',wst:'#000',panel:'#141010',band:'#141010'},
 fucsia:{light:0,fg:'#fff',acc:'#FFD23F',word:'#FFE14D',wst:'#8A0047',panel:'#8A0047',band:'#8A0047'},
 eden:{light:1,fg:'#7A0F22',acc:'#B8892B',word:'#fff',wst:'#A3142E',panel:'#7A0F22',band:'#7A0F22'},
 nochero:{light:0,fg:'#fff',acc:'#D9B45A',word:'#F3D27A',wst:'#2A0208',panel:'#2A0208',band:'#2A0208'},
 agua:{light:0,fg:'#fff',acc:'#E05A6A',word:'#FFE0B0',wst:'#03383C',panel:'#04484D',band:'#04484D'},
 rosea:{light:1,fg:'#8A1240',acc:'#C9A44C',word:'#fff',wst:'#C2185B',panel:'#9E1650',band:'#9E1650'}};"""+s[b:]
a=s.index('function bgRosa');b=s.index('function intro(')
s=s[:a]+r"""function rosa(x,y,sc,op){var s='<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+sc+')" opacity="'+op+'">';for(var i=0;i<5;i++)s+='<ellipse cx="0" cy="-16" rx="14" ry="18" fill="url(#gold)" stroke="#7A5A10" stroke-width="2" transform="rotate('+(i*72)+')"/>';return s+'<circle r="11" fill="url(#gold)" stroke="#7A5A10" stroke-width="2"/><path d="M -5 0 A 5 5 0 1 1 5 0" fill="none" stroke="#7A5A10" stroke-width="2"/></g>'}
function rosaGrid(t,sp,op,sc){var s='';var off=(t*sp)%240;for(var r=0;r<11;r++){var y=-240+off+r*240;for(var c=0;c<5;c++){var x=(r%2?150:30)+c*240;s+=rosa(x,y+Math.sin(t*1.5+c+r)*6,sc,op)}}return s}
function bgSatin(t){var s=marin(t,'#FCEDE6','#F2C4B4',64,10,22);s+=crownGrid(t,20,.5,0.7);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".45" filter="url(#bb)"/>'}
function bgEncaje(t){var s='<radialGradient id="en1" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#3A2A26"/><stop offset=".65" stop-color="#14100E"/><stop offset="1" stop-color="#000"/></radialGradient><rect width="1080" height="1920" fill="url(#en1)"/>';var off=(t*14)%120;
 for(var k=-20;k<30;k++){var x0=k*120+off;s+='<line x1="'+x0+'" y1="0" x2="'+(x0+1920)+'" y2="1920" stroke="#C9A44C" stroke-width="1.5" opacity=".25"/><line x1="'+(x0+1920)+'" y1="0" x2="'+x0+'" y2="1920" stroke="#C9A44C" stroke-width="1.5" opacity=".25"/>'}
 for(var r=0;r<17;r++)for(var c=0;c<10;c++){var x=c*120+(r%2?60:0)+off%120,y=r*120;s+='<circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="#C9A44C" stroke-width="2" opacity=".35"/>'}return s+sparks(t,'#E2C26A',16)}
function bgFucsia(t){var s=marin(t,'#FF3E9A','#E0007A',64,10,24);return s+crownGrid(t,18,.35,0.7)+'<circle cx="540" cy="1000" r="680" fill="#8A0047" opacity=".25" filter="url(#bb)"/>'+sparks(t,'#FFE14D',18)}
function bgEdenB(t){var s=marin(t,'#FBE3E6','#F0A9B4',64,10,22);s+=rosaGrid(t,22,.6,0.7);return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".45" filter="url(#bb)"/>'}
function bgNochero(t){var s='<radialGradient id="nr1" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#7A0A1E"/><stop offset=".6" stop-color="#2A0208"/><stop offset="1" stop-color="#000"/></radialGradient><rect width="1080" height="1920" fill="url(#nr1)"/>';return s+rosaGrid(t,14,.3,0.65)+sparks(t,'#F3D27A',24)}
function bgAgua(t){var s='<linearGradient id="ag1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E8A8E"/><stop offset=".6" stop-color="#04595E"/><stop offset="1" stop-color="#02292C"/></linearGradient><rect width="1080" height="1920" fill="url(#ag1)"/>';
 for(var i=0;i<26;i++){var y=150+i*70+Math.sin(t*1.2+i)*6;var d='M -20 '+y;for(var x=0;x<=1100;x+=60)d+=' L '+x+' '+(y+Math.sin(x/90+t*2+i)*8).toFixed(1);s+='<path d="'+d+'" stroke="#9FF0EA" stroke-width="2" fill="none" opacity="'+(0.14+0.08*Math.sin(i))+'"/>'}
 return s+rosaGrid(t,12,.28,0.6)+sparks(t,'#FFE0B0',18)}
function bgRosea(t){var s='<radialGradient id="rs1" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#FFE3EE"/><stop offset=".6" stop-color="#F7A8C6"/><stop offset="1" stop-color="#E06A98"/></radialGradient><rect width="1080" height="1920" fill="url(#rs1)"/>';return s+rosaGrid(t,18,.55,0.75)+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".35" filter="url(#bb)"/>'}
function BG(sc,lt){var f={satin:bgSatin,encaje:bgEncaje,fucsia:bgFucsia,eden:bgEdenB,nochero:bgNochero,agua:bgAgua,rosea:bgRosea}[sc.bg];return f(lt)}
"""+s[b:]
s=s.replace("PARTE 4 · SCANDAL (ELLA)","PARTE 5 · CLASSIQUE Y LA BELLE")
s=s.replace("function outro(lt){var o=bgRojo(lt)+'<circle cx=\"540\" cy=\"1050\" r=\"720\" fill=\"#000\" opacity=\".3\" filter=\"url(#bb)\"/>';","function outro(lt){var o=bgNochero(lt)+'<circle cx=\"540\" cy=\"1050\" r=\"720\" fill=\"#000\" opacity=\".2\" filter=\"url(#bb)\"/>';")
s=s.replace("var x=135+i*810/(nb-1),h=nb<6?470:470,","var x=110+i*860/(nb-1),h=nb<6?470:400,")
open('index.html','w').write(s)
