const fs=require('fs'); const files=process.argv.slice(2); let H=[],V=[],P={};
for(const f of files){ const R=JSON.parse(fs.readFileSync(f)); H=H.concat(R.hallazgos.filter(h=>h.nuevo)); V=V.concat(R.viol,R.violArranque||[]); Object.assign(P,R.pages); }
console.log('pantallas',Object.keys(P).length,'botones',Object.values(P).reduce((s,x)=>s+x.tocados,0),'+ dentro de ventanas',Object.values(P).reduce((s,x)=>s+x.hijos,0));
const seen=new Set(); console.log('\nHALLAZGOS'); for(const h of H){ const k=h.tipo+h.msg.replace(/\d+/g,'#').slice(0,120); if(seen.has(k)) continue; seen.add(k); console.log('• ['+h.tipo+'] '+h.donde.slice(0,110)+'\n     '+h.msg.slice(0,330)); }
const sv=new Set(); console.log('\nCONSULTAS INVÁLIDAS'); for(const v of V){ const k=v.msg; if(sv.has(k)) continue; sv.add(k); console.log('• '+v.msg+'\n     '+v.m+' '+v.u.replace('https://syylbuvjuekkanxynpps.supabase.co/rest/v1/','').slice(0,200)); }
