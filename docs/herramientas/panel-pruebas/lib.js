// Utilidades: ubicar funciones de primer nivel dentro de los <script> en línea de un html (con el analizador de TypeScript)
const ts = require('/opt/node22/lib/node_modules/typescript');
const fs = require('fs');
function scripts(html){
  const out=[]; const re=/<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
  while((m=re.exec(html))){ if(/\bsrc\s*=/.test(m[1])) continue; if(/type\s*=\s*["']?(application\/(ld\+)?json|text\/(template|html|plain))/i.test(m[1])) continue;
    const start=m.index+m[0].indexOf('>')+1; out.push({start, code:m[2], attrs:m[1]}); }
  return out;
}
function parse(code){ return ts.createSourceFile('x.js',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS); }
function funcs(html){
  const res=[];
  for(const s of scripts(html)){
    const sf=parse(s.code);
    if(sf.parseDiagnostics&&sf.parseDiagnostics.length) res.push({error:sf.parseDiagnostics.length+' errores', at:s.start});
    for(const n of sf.statements){
      if(n.kind===ts.SyntaxKind.FunctionDeclaration && n.name) res.push({name:n.name.text, a:s.start+n.getStart(sf), b:s.start+n.end});
    }
  }
  return res;
}
function line(html,pos){ return html.slice(0,pos).split('\n').length; }
module.exports={scripts,funcs,line,ts,fs,parse};
