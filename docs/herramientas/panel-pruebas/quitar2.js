// Quita funciones de primer nivel por nombre: node quitar2.js archivo.html nombre1 nombre2…
const {scripts,ts,fs,parse}=require('./lib.js');
const ruta=process.argv[2], nombres=new Set(process.argv.slice(3)); let html=fs.readFileSync(ruta,'utf8'); const cortes=[];
for(const s of scripts(html)){ const sf=parse(s.code);
  for(const n of sf.statements){ if(n.kind===ts.SyntaxKind.FunctionDeclaration&&n.name&&nombres.has(n.name.text)){ let a=s.start+n.getStart(sf), b=s.start+n.end; if(html[b]==='\n')b++; cortes.push({a,b,n:n.name.text}); } } }
cortes.sort((x,y)=>y.a-x.a); for(const c of cortes){ console.log('quito',c.n,c.b-c.a,'| arriba:',JSON.stringify(html.slice(Math.max(0,c.a-160),c.a))); html=html.slice(0,c.a)+html.slice(c.b); }
fs.writeFileSync(ruta,html);
