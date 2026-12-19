// Une todos los scripts del panel en un archivo (con mapa de líneas) para pasarle ESLint
const {scripts,fs}=require('../lib.js');
const ROOT=process.argv[2]||require('path').join(__dirname,'../../../..'); const OUT=process.argv[3]||'todo.js';
const html=process.argv[4]||'belle.html';
const FILES=[html].concat((process.argv[5]||'belle-chat.js,js/caja-admin.js,js/adm-incobrables.js,js/reportes-flujo.js,rotacion/temas.js,js/adm-rotacion.js,js/adm-compras.js,js/reportes-pro.js,js/adm-reportes.js,js/adm-campanias.js,js/adm-ig.js,js/fichas-md.js').split(',').filter(Boolean));
let out=[], map=[], n=0;
function push(code,f,l0){ const ls=code.split('\n'); map.push({from:n+1,to:n+ls.length,f,l0}); out=out.concat(ls); n+=ls.length; out.push(';'); n++; }
for(const f of FILES){ const src=fs.readFileSync(ROOT+'/'+f,'utf8'); if(/\.html$/.test(f)){ for(const s of scripts(src)) push(s.code,f,src.slice(0,s.start).split('\n').length-1); } else push(src,f,0); }
fs.writeFileSync(OUT,out.join('\n')); fs.writeFileSync(OUT+'.map.json',JSON.stringify(map)); console.log(OUT,n,'líneas',map.length,'tramos');
