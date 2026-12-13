// Funciones que antes tenían usos y ahora solo quedó su definición
const {scripts,ts,fs,parse}=require('./lib.js'); const path=require('path');
const R='/home/user/catalogo/';
function nombres(html){ const out=new Set();
  for(const s of scripts(html)){ const sf=parse(s.code);
    for(const n of sf.statements){
      if(n.kind===ts.SyntaxKind.FunctionDeclaration&&n.name) out.add(n.name.text);
      else if(n.kind===ts.SyntaxKind.ExpressionStatement&&n.expression.kind===ts.SyntaxKind.BinaryExpression){ const l=n.expression.left;
        if(l.kind===ts.SyntaxKind.PropertyAccessExpression&&l.expression.getText(sf)==='window'&&n.expression.right.kind===ts.SyntaxKind.FunctionExpression) out.add(l.name.text); } } }
  return out; }
function cuenta(txt,n){ const re=new RegExp('(?<![\\w$])'+n.replace(/\$/g,'\\$')+'(?![\\w$])','g'); return (txt.match(re)||[]).length; }
const otros=fs.readdirSync(R+'js').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(R+'js/'+f,'utf8')).join('\n');
const arch=process.argv.slice(2).length?process.argv.slice(2):['belle.html','ventas.html','marcela.html'];
const todo={}; for(const f of ['belle.html','ventas.html','marcela.html']) todo[f]=fs.readFileSync(R+f,'utf8');
for(const f of arch){
  const hoy=todo[f], antes=fs.readFileSync(path.join(__dirname,'head',f),'utf8');
  for(const n of nombres(hoy)){
    const c=cuenta(hoy,n)+cuenta(otros,n); if(c>1) continue;
    const ca=cuenta(antes,n)+cuenta(otros,n);
    console.log(f,n,'ahora',c,'antes',ca, ca>1?'<== HUÉRFANA NUEVA':'(ya estaba sin uso)');
  }
}
