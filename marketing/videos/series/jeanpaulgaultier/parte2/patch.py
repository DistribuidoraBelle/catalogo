s=open('index.html').read()
# themes
a=s.index('var TH={');b=s.index('};',a)+2
s=s[:a]+"""var TH={eden:{light:1,fg:'#0B4F49',acc:'#B8892B',word:'#0F8278',wst:'#fff',panel:'#0B4F49',band:'#0B4F49'},
 nochetrop:{light:0,fg:'#fff',acc:'#C9A44C',word:'#E2C26A',wst:'#041414',panel:'#062222',band:'#062222'},
 jardin:{light:1,fg:'#2F4A12',acc:'#D9612A',word:'#4E7A1E',wst:'#fff',panel:'#2F4A12',band:'#2F4A12'},
 narciso:{light:0,fg:'#fff',acc:'#E8B84A',word:'#FFE9A8',wst:'#0C2257',panel:'#0C2257',band:'#0C2257'}};"""+s[b:]
# backgrounds
a=s.index('function bgCapitan');b=s.index('function intro(')
s=s[:a]+r"""function figleaf(x,y,sc,col,rot,op){return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+rot.toFixed(1)+') scale('+sc+')" opacity="'+op+'"><path d="M0 70 L0 10 M0 10 C -10 -6 -34 -2 -40 -20 C -52 -10 -64 -22 -58 -38 C -44 -40 -36 -54 -22 -50 C -24 -66 -10 -78 0 -86 C 10 -78 24 -66 22 -50 C 36 -54 44 -40 58 -38 C 64 -22 52 -10 40 -20 C 34 -2 10 -6 0 10 Z" fill="'+col+'" stroke="'+col+'" stroke-width="3" stroke-linejoin="round"/><path d="M0 10 L0 -70 M0 -10 L-38 -32 M0 -10 L38 -32 M0 -36 L-20 -54 M0 -36 L20 -54" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/></g>'}
function palm(x,y,sc,col,rot,op){var d='',n=11;for(var i=0;i<n;i++){var u=i/(n-1),px=-120+240*u,py=-30*Math.sin(u*Math.PI);var L1=70*Math.sin(u*Math.PI)+18;d+='M'+px.toFixed(1)+' '+py.toFixed(1)+' Q '+(px+10).toFixed(1)+' '+(py-L1*0.6).toFixed(1)+' '+(px+22).toFixed(1)+' '+(py-L1).toFixed(1)+' M'+px.toFixed(1)+' '+py.toFixed(1)+' Q '+(px+10).toFixed(1)+' '+(py+L1*0.6).toFixed(1)+' '+(px+22).toFixed(1)+' '+(py+L1).toFixed(1)+' '}
 return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+rot.toFixed(1)+') scale('+sc+')" opacity="'+op+'"><path d="M -130 0 Q 0 -60 130 0" stroke="'+col+'" stroke-width="6" fill="none"/><path d="'+d+'" stroke="'+col+'" stroke-width="9" stroke-linecap="round" fill="none"/></g>'}
function leafGrid(t,band,sp,fn){var s='';var off=(t*sp)%(band*2);for(var y=-band*2+off+band*1.5;y<1960;y+=band*2){if(Math.round((y-off)/(band*2))%2)continue;var shift=(Math.round((y-off)/(band*4))%2)?90:0;for(var x=shift+45;x<1100;x+=180){var yy=y+Math.sin(x/170+t*1.6+y/300)*10;s+=fn(x,yy,Math.sin(t*1.4+x/90)*10)}}return s}
function bgEden(t){var s=marin(t,'#EAF7F2','#1C8C82',64,10,24);s+=leafGrid(t,64,24,function(x,y,r){return figleaf(x,y,0.42,'#C9A44C',r,.95)});return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".5" filter="url(#bb)"/>'}
function bgNocheTrop(t){var s='<radialGradient id="nt" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#0E4A48"/><stop offset=".65" stop-color="#062626"/><stop offset="1" stop-color="#020C0C"/></radialGradient><rect width="1080" height="1920" fill="url(#nt)"/>';
 var P=[[90,260,1.5,30],[1000,420,1.7,-150],[60,1250,1.6,-20],[1020,1500,1.5,200],[160,1800,1.3,15],[950,120,1.2,-170]];P.forEach(function(p,i){s+=palm(p[0]+Math.sin(t*0.8+i)*14,p[1],p[2],'#0B3B37',p[3]+Math.sin(t*0.9+i*2)*4,.9)});
 var off=(t*16)%160;for(var k=-14;k<16;k++){var x0=k*160+off;s+='<line x1="'+x0+'" y1="0" x2="'+(x0+1100)+'" y2="1920" stroke="#C9A44C" stroke-width="1.6" opacity=".18"/>'}
 for(var i=0;i<40;i++){var x=hsh(i+3)*1080,y=hsh(i+9)*1920,tw=0.4+0.6*Math.abs(Math.sin(t*2+i));s+='<circle cx="'+x+'" cy="'+y+'" r="'+(2+hsh(i)*3)+'" fill="#FFE7A0" opacity="'+(0.6*tw)+'"/>'}return s}
function embLeaf(x,y,sc,rot){return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+rot.toFixed(1)+') scale('+sc+')"><path d="M0 -60 C 34 -40 40 10 0 60 C -40 10 -34 -40 0 -60 Z" fill="#1E7FA8" stroke="#F4D35E" stroke-width="5" stroke-dasharray="8 5"/><path d="M0 -40 C 18 -26 22 4 0 36 C -22 4 -18 -26 0 -40 Z" fill="#F08A3C"/><path d="M0 -48 L0 54" stroke="#2F4A12" stroke-width="4"/></g>'}
function bgJardin(t){var s=marin(t,'#F1F7E6','#A9CC7A',64,10,22);s+=leafGrid(t,64,22,function(x,y,r){return embLeaf(x,y,0.55,r+20)});return s+'<circle cx="540" cy="1000" r="700" fill="#fff" opacity=".45" filter="url(#bb)"/>'}
function narc(x,y,sc,rot){var s='<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+rot.toFixed(1)+') scale('+sc+')">';for(var i=0;i<6;i++)s+='<ellipse cx="0" cy="-24" rx="13" ry="24" fill="#FFFDF4" opacity=".95" transform="rotate('+(i*60)+')"/>';return s+'<circle r="13" fill="#F2B632"/><circle r="7" fill="#E07B12"/></g>'}
function bgNarciso(t){var s='<linearGradient id="nw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B3F8F"/><stop offset=".55" stop-color="#14306B"/><stop offset="1" stop-color="#0A1B45"/></linearGradient><rect width="1080" height="1920" fill="url(#nw)"/>';
 for(var i=0;i<26;i++){var y=200+i*68+Math.sin(t*1.2+i)*6;var d='M -20 '+y;for(var x=0;x<=1100;x+=60)d+=' L '+x+' '+(y+Math.sin(x/90+t*2+i)*7).toFixed(1);s+='<path d="'+d+'" stroke="#9CC4FF" stroke-width="2" fill="none" opacity="'+(0.12+0.1*Math.sin(i))+'"/>'}
 var F=[[110,300],[970,220],[70,800],[1010,700],[120,1350],[980,1290],[200,1700],[880,1780],[540,140]];F.forEach(function(p,i){s+=narc(p[0],p[1]+Math.sin(t*1.3+i)*10,1.5,t*8+i*40)});
 for(var i=0;i<30;i++){var x=hsh(i+3)*1080,y=hsh(i+9)*1920,tw=0.4+0.6*Math.abs(Math.sin(t*2+i));s+='<circle cx="'+x+'" cy="'+y+'" r="'+(2+hsh(i)*3)+'" fill="#FFF3C4" opacity="'+(0.5*tw)+'"/>'}return s}
function BG(sc,lt){if(sc.bg==='eden')return bgEden(lt);if(sc.bg==='nochetrop')return bgNocheTrop(lt);if(sc.bg==='jardin')return bgJardin(lt);return bgNarciso(lt)}
"""+s[b:]
s=s.replace("PARTE 1 · LA FAMILIA LE MALE","PARTE 2 · LE BEAU")
# outro bg: eden stripes + gold fig leaves, bottles bigger
s=s.replace("function outro(lt){var o=marin(lt,'#F6F2E9','#1B3F8F',64,10,26)+anchorGrid(lt,64,26,10)+","function outro(lt){var o=marin(lt,'#EAF7F2','#1C8C82',64,10,26)+leafGrid(lt,64,26,function(x,y,r){return figleaf(x,y,0.42,'#C9A44C',r,.95)})+")
s=s.replace("var x=130+i*820/(nb-1),h=470,","var x=180+i*720/(nb-1),h=nb<6?600:470,")
s=s.replace("T('TE QUEDÁS?',540,600,{f:'Anton',s:170,c:'#C8102E'","T('TE QUEDÁS?',540,600,{f:'Anton',s:170,c:'#0F8278'")
open('index.html','w').write(s)
