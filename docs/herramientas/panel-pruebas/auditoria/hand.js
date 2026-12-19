// Funciones llamadas desde onclick/onchange/... (HTML fijo y HTML armado en cadenas) que no existen como globales
const {scripts,ts,fs,parse}=require('../lib.js');
const ROOT=process.argv[2]||require('path').join(__dirname,'../../../..'); const HTML=process.argv[3]||'belle.html';
const JS=(process.argv[4]||'belle-chat.js,js/caja-admin.js,js/adm-incobrables.js,js/reportes-flujo.js,rotacion/temas.js,js/adm-rotacion.js,js/adm-compras.js,js/reportes-pro.js,js/adm-reportes.js,js/adm-campanias.js,js/adm-ig.js,js/fichas-md.js').split(',').filter(Boolean);
const G=new Set(); const textos=[];
function globs(code){ const sf=parse(code); for(const n of sf.statements){ if(ts.isFunctionDeclaration(n)&&n.name) G.add(n.name.text); if(ts.isVariableStatement(n)) for(const d of n.declarationList.declarations) if(ts.isIdentifier(d.name)) G.add(d.name.text); }
  let m; const re=/(?:window|self|globalThis)\.([A-Za-z_$][\w$]*)\s*=[^=]/g; while((m=re.exec(code))) G.add(m[1]); const re2=/window\[['"]([A-Za-z_$][\w$]*)['"]\]\s*=[^=]/g; while((m=re2.exec(code))) G.add(m[1]); }
const src=fs.readFileSync(ROOT+'/'+HTML,'utf8'); for(const s of scripts(src)) globs(s.code); textos.push([HTML,src]);
for(const f of JS){ const c=fs.readFileSync(ROOT+'/'+f,'utf8'); globs(c); textos.push([f,c]); }
const BI=new Set('if for while switch return function typeof new catch parseInt parseFloat alert confirm prompt setTimeout clearTimeout setInterval String Number Boolean Array Object Math Date JSON encodeURIComponent decodeURIComponent isNaN event this void delete throw else try var open close print fetch requestAnimationFrame escape unescape Promise RegExp Error focus blur scrollTo getComputedStyle'.split(' '));
const res={};
for(const [f,c] of textos){ const re=/\bon(?:click|change|input|keydown|keyup|keypress|submit|blur|focus|mouseover|mouseout|mouseenter|mouseleave|mousedown|mouseup|touchstart|touchend|load|error|paste|dblclick|contextmenu|scroll|toggle|drop|dragover|dragstart|dragend|wheel|pointerdown)\s*=\s*(\\?["'])/g; let m;
  while((m=re.exec(c))){ const q=m[1]; const ini=m.index+m[0].length; let fin=c.indexOf(q,ini); if(fin<0||fin-ini>600) fin=ini+600; let h=c.slice(ini,fin);
    // quitar tramos de concatenación  '+ ... +'  o  "+ ... +"
    const hh=h.replace(/\\?['"]\s*\+[^+]{0,160}?\+\s*\\?['"]/g,' 0 ');
    const r2=/(^|[^.\w$])([A-Za-z_$][\w$]*)\s*\(/g; let k; while((k=r2.exec(hh))){ const n=k[2]; if(BI.has(n)||G.has(n)) continue; const line=c.slice(0,m.index).split('\n').length; (res[n]=res[n]||[]).push(f+':'+line); } } }
console.log('globales',G.size); const ks=Object.keys(res).sort(); console.log('LLAMADAS DESDE BOTONES A FUNCIONES QUE NO SON GLOBALES:',ks.length);
for(const n of ks) console.log('  '+n+' ×'+res[n].length+'  '+[...new Set(res[n])].slice(0,5).join(' '));
