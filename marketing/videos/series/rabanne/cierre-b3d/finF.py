import sys,re
path,tema=sys.argv[1],sys.argv[2]
s=open(path).read()
C=dict(oro=dict(lt='#F6E3AE',g='linear-gradient(180deg,#FFF6D6 0%,#F1CF7A 38%,#B98A2E 58%,#F5DC94 100%)',ln='rgba(240,206,120,.85)'),
       plata=dict(lt='#E9EEF7',g='linear-gradient(180deg,#FFFFFF 0%,#DDE4EE 40%,#8E9AAD 60%,#EEF2F8 100%)',ln='rgba(220,228,240,.85)'))[tema]
if 'Cinzel' not in s:
    s=s.replace('<link href="https://fonts.googleapis.com/css2?family=Montserrat','<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet"><link href="https://fonts.googleapis.com/css2?family=Montserrat',1)
a=s.index('<div id="F" class="L">');b=s.index('<svg id="sv"')
F=f'''<div id="F" class="L"><div id="fcam" style="position:absolute;inset:0;transform-origin:50% 46%"><img src="bg2/fondoFin.png" style="left:0;top:0;width:1080px;height:1920px">
 <div style="position:absolute;inset:0;background:radial-gradient(ellipse 80% 55% at 50% 48%,rgba(5,6,10,.55),rgba(5,6,10,.25) 70%,rgba(5,6,10,.5))"></div></div>
 <div id="fk" style="position:absolute;left:0;right:0;top:395px;text-align:center;font:500 34px Cinzel,serif;letter-spacing:16px;color:{C['lt']};text-shadow:0 2px 14px rgba(0,0,0,.7)">LOS ENCONTRÁS EN</div>
 <div id="fl1" style="position:absolute;top:470px;left:540px;height:1px;background:{C['ln']}"></div>
 <div id="fw" style="position:absolute;left:0;right:0;top:1330px;text-align:center">
  <div style="font:600 78px 'Cormorant Garamond',serif;letter-spacing:3px;background:{C['g']};-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 10px rgba(0,0,0,.6))">distribuidorabelle.com</div>
  <div style="margin-top:14px;font:500 26px Cinzel,serif;letter-spacing:12px;color:{C['lt']};opacity:.85">DISTRIBUIDORA DE PERFUMES</div></div>
 <div id="fl2" style="position:absolute;top:1318px;left:540px;height:1px;background:{C['ln']}"></div>
 <div id="fsp"></div>
</div>
'''
s=s[:a]+F+s[b:]
i=s.index("else {show('F');");j=s.index("  var ff=",i)
new=f"""else {{show('F');mark=false;var lt=t-CFG.outLos,L=CFG.end-CFG.outLos;document.getElementById('fcam').style.transform='scale('+(1.0+0.04*eio(lt/L))+')';
 var k1=e5((lt-0.5)/0.9);var fk=document.getElementById('fk');fk.style.opacity=k1;fk.style.letterSpacing=(22-6*k1)+'px';
 var l1=document.getElementById('fl1');var w1=380*e5((lt-0.6)/1.0);l1.style.width=w1+'px';l1.style.marginLeft=(-w1/2)+'px';
 var k2=e5((lt-0.9)/0.9);var fw=document.getElementById('fw');fw.style.opacity=k2;fw.style.transform='translateY('+((1-k2)*24)+'px)';
 var l2=document.getElementById('fl2');var w2=620*e5((lt-1.0)/1.0);l2.style.width=w2+'px';l2.style.marginLeft=(-w2/2)+'px';
 document.getElementById('fsp').innerHTML='';
  for(var i=0;i<10;i++){{var ph=(t*0.5+hsh(i*7))%1;o+=chispa(300+hsh(i)*480,520+hsh(i+5)*700,6+12*hsh(i*3),Math.sin(ph*Math.PI)*.55*k2)}}
"""
s=s[:i]+new+s[j:]
s=s.replace("'logoB_w.png','bgold.png',","'logoB_w.png',")
open(path,'w').write(s)
print('ok')
