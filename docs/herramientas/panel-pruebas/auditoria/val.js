// Valida las consultas extraídas (q.json) contra el esquema real (schema.json)
const fs=require('fs'); const Q=JSON.parse(fs.readFileSync(process.argv[2]||'q.json')); const S=JSON.parse(fs.readFileSync('schema.json'));
const RES=new Set(['select','order','limit','offset','or','and','on_conflict','columns','not.or','not.and']);
const prob=[]; const noTabla={};
function alts(s){ // expande ⟦a‖b⟧ (simple, no anidado profundo) -> lista de variantes
  let out=[s]; let guard=0;
  while(guard++<6){ let ch=false; const nx=[]; for(const x of out){ const i=x.lastIndexOf('⟦'); if(i<0){ nx.push(x); continue; } let d=0,j=i; for(;j<x.length;j++){ if(x[j]==='⟦')d++; else if(x[j]==='⟧'){ d--; if(d===0) break; } }
      const inner=x.slice(i+1,j); ch=true; if(inner.startsWith('alt:')){ nx.push(x.slice(0,i)+x.slice(j+1)); nx.push(inner.slice(4)+x.slice(j+1)); } else { for(const p of inner.split('‖')) nx.push(x.slice(0,i)+p+x.slice(j+1)); } }
    out=[...new Set(nx)].slice(0,40); if(!ch) break; }
  return out; }
function splitTop(s,sep){ const r=[]; let d=0,cur=''; for(const c of s){ if(c==='(')d++; if(c===')')d--; if(c===sep&&d===0){ r.push(cur); cur=''; } else cur+=c; } r.push(cur); return r; }
function chkSel(tab,sel,o){ for(let c of splitTop(sel,',')){ c=c.trim(); if(!c||c==='*'||c.includes('§')) continue; const mm=c.match(/^([a-z_0-9]+:)?([a-z_0-9!]+)\((.*)\)$/i); if(mm){ const rel=mm[2].split('!')[0]; if(!S[rel]) add(o,'relación embebida '+rel+' (sin esquema)',true); else chkSel(rel,mm[3],o); continue; }
    c=c.replace(/^[a-z_0-9]+:/i,'').replace(/::.*$/,'').replace(/->.*$/,''); if(!/^[a-z_0-9]+$/i.test(c)) continue; if(S[tab]&&!S[tab].includes(c)) add(o,'select: '+tab+'.'+c+' no existe'); } }
function add(o,msg,soft){ prob.push({f:o.f,l:o.l,msg,soft:!!soft,q:(o.t+(o.fl?'?'+o.fl:'')).slice(0,150)}); }
for(const o of Q){ for(const v of alts(o.t+(o.fl?(o.t.includes('?')?'&':'?')+o.fl:''))){ let [t,qs]=[v.split('?')[0],v.split('?').slice(1).join('?')];
    if(t.startsWith('rpc/')) continue; if(t.includes('§')||!t) continue;
    if(!S[t]){ noTabla[t]=(noTabla[t]||[]).concat(o.f+':'+o.l); continue; }
    for(const kv of qs.split('&')){ if(!kv) continue; const i=kv.indexOf('='); if(i<0) continue; const k=kv.slice(0,i), val=kv.slice(i+1);
      if(k==='select') chkSel(t,val,o);
      else if(k==='order'){ for(let c of val.split(',')){ c=c.split('.')[0].replace(/->.*$/,''); if(c&&!c.includes('§')&&/^[a-z_0-9]+$/i.test(c)&&!S[t].includes(c)) add(o,'order: '+t+'.'+c+' no existe'); } }
      else if(k==='or'||k==='and'||k==='not.or'||k==='not.and'){ const inner=val.replace(/^\(|\)$/g,''); for(let c of splitTop(inner,',')){ const m=c.match(/^(?:and|or)?\(?([a-z_0-9]+)\.(?:not\.)?(eq|neq|gt|gte|lt|lte|like|ilike|is|in|cs|cd|ov)\./i); if(m&&!S[t].includes(m[1])) add(o,'or: '+t+'.'+m[1]+' no existe'); } }
      else if(k==='on_conflict'||k==='columns'){ for(const c of val.split(',')) if(c&&!c.includes('§')&&!S[t].includes(c)) add(o,k+': '+t+'.'+c+' no existe'); }
      else if(!RES.has(k)){ if(k.includes('§')||!/^[a-z_0-9.>-]+$/i.test(k)) continue; const col=k.replace(/->.*$/,'').split('.')[0]; if(S[col]&&k.includes('.')) continue; if(!S[t].includes(col)) add(o,'filtro: '+t+'.'+col+' no existe'); } }
    if(o.body&&S[t]){ for(const k of o.body.keys) if(!S[t].includes(k)) add(o,o.m+' campo: '+t+'.'+k+' no existe'); } } }
const seen=new Set(); const uniq=prob.filter(p=>{ const k=p.f+p.l+p.msg; if(seen.has(k)) return false; seen.add(k); return true; });
console.log('TABLAS SIN ESQUEMA:'); for(const t in noTabla) console.log('  ',t,'→',[...new Set(noTabla[t])].slice(0,6).join(' '));
console.log('\nPROBLEMAS',uniq.length); for(const p of uniq) console.log((p.soft?'~ ':'! ')+p.f+':'+p.l+'  '+p.msg+'\n      '+p.q);
const sinCuerpo=Q.filter(o=>['POST','PATCH','UPSERT'].includes(o.m)&&!o.t.startsWith('rpc/')&&(!o.body||o.body.parcial)); console.log('\nescrituras cuyo cuerpo no se pudo leer entero:',sinCuerpo.length); fs.writeFileSync('sincuerpo.json',JSON.stringify(sinCuerpo,null,0));
