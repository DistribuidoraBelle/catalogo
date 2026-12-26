import sys,re
path,tema=sys.argv[1],sys.argv[2]
s=open(path).read()
C=dict(oro=dict(lt='#F6E3AE',g='linear-gradient(180deg,#FFF6D6 0%,#F1CF7A 38%,#B98A2E 58%,#F5DC94 100%)',ln='rgba(240,206,120,.85)'),
       plata=dict(lt='#E9EEF7',g='linear-gradient(180deg,#FFFFFF 0%,#DDE4EE 40%,#8E9AAD 60%,#EEF2F8 100%)',ln='rgba(220,228,240,.85)'))[tema]
if 'Cinzel' not in s:
    s=s.replace('<link href="https://fonts.googleapis.com/css2?family=Montserrat','<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Playfair+Display:wght@700;800&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Montserrat',1)
a=s.index('<div id="F" class="L">');b=s.index('<svg id="sv"')
F=f'''<div id="F" class="L"><div id="fcam" style="position:absolute;inset:0;transform-origin:50% 46%"><img src="bg2/fondoFin.png" style="left:0;top:0;width:1080px;height:1920px">
 <div style="position:absolute;inset:0;background:radial-gradient(ellipse 80% 55% at 50% 48%,rgba(5,6,10,.55),rgba(5,6,10,.25) 70%,rgba(5,6,10,.5))"></div></div>
 <div id="fk" style="position:absolute;left:90px;right:90px;top:330px;height:120px;border-radius:60px;background:rgba(6,7,12,.72);border:3px solid {C['ln']};box-shadow:0 10px 30px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font:700 54px Cinzel,serif;letter-spacing:9px;color:{C['lt']};text-shadow:0 3px 10px rgba(0,0,0,.9)">LOS ENCONTRÁS EN</div>
 <div id="fl1" style="display:none"></div>
 <div id="fw" style="position:absolute;left:50px;right:50px;top:1290px;padding:30px 0 26px;border-radius:34px;background:rgba(6,7,12,.78);border:4px solid {C['ln']};box-shadow:0 14px 40px rgba(0,0,0,.65);text-align:center">
  <div style="font:800 86px 'Playfair Display',serif;letter-spacing:1px;line-height:1.05;background:{C['g']};-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 6px rgba(0,0,0,.8))">distribuidorabelle.com</div>
  <div style="margin-top:12px;font:700 32px Cinzel,serif;letter-spacing:10px;color:{C['lt']}">DISTRIBUIDORA DE PERFUMES</div></div>
 <div id="fl2" style="display:none"></div>
 <div id="fsp"></div>
</div>
'''
s=s[:a]+F+s[b:]
i=s.index("else {show('F');");j=s.index("  var ff=",i)
new=f"""else {{show('F');mark=false;var lt=t-CFG.outLos,L=CFG.end-CFG.outLos;document.getElementById('fcam').style.transform='scale('+(1.0+0.04*eio(lt/L))+')';
 var k1=e5((lt-0.5)/0.9);var fk=document.getElementById('fk');fk.style.opacity=k1;fk.style.transform='scale('+(0.9+0.1*k1)+')';
 var l1=document.getElementById('fl1');var w1=380*e5((lt-0.6)/1.0);l1.style.width=w1+'px';l1.style.marginLeft=(-w1/2)+'px';
 var k2=e5((lt-0.9)/0.9);var fw=document.getElementById('fw');fw.style.opacity=k2;fw.style.transform='translateY('+((1-k2)*40)+'px)';
 var l2=document.getElementById('fl2');var w2=620*e5((lt-1.0)/1.0);l2.style.width=w2+'px';l2.style.marginLeft=(-w2/2)+'px';
 document.getElementById('fsp').innerHTML='';
  for(var i=0;i<10;i++){{var ph=(t*0.5+hsh(i*7))%1;o+=chispa(300+hsh(i)*480,520+hsh(i+5)*700,6+12*hsh(i*3),Math.sin(ph*Math.PI)*.55*k2)}}
"""
s=s[:i]+new+s[j:]
s=s.replace("'logoB_w.png','bgold.png',","'logoB_w.png',")
open(path,'w').write(s)
print('ok')
