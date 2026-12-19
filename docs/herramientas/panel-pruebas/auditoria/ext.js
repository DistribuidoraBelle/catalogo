// Extrae todas las consultas a la base que hace el panel (tabla, columnas pedidas, filtros, orden, campos escritos, rpc + parámetros)
const {scripts,ts,fs,parse}=require('../lib.js');
const ROOT=process.argv[2]||require('path').join(__dirname,'../../../..');
const FILES=(process.argv[3]||'belle.html,belle-chat.js,js/caja-admin.js,js/adm-incobrables.js,js/reportes-flujo.js,js/adm-rotacion.js,js/adm-compras.js,js/reportes-pro.js,js/adm-reportes.js,js/adm-campanias.js,js/adm-ig.js,js/fichas-md.js,rotacion/temas.js').split(',');
const K=ts.SyntaxKind; const out=[];
function lineOf(sf,n){ return sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1; }
function encl(n){ let p=n.parent; while(p){ if(ts.isFunctionLike(p)||p.kind===K.SourceFile) return p; p=p.parent; } return null; }
function flat(n,sf,depth){ depth=depth||0; if(!n) return '§';
  if(ts.isStringLiteral(n)||n.kind===K.NoSubstitutionTemplateLiteral) return n.text;
  if(ts.isParenthesizedExpression(n)) return flat(n.expression,sf,depth);
  if(ts.isBinaryExpression(n)&&n.operatorToken.kind===K.PlusToken) return flat(n.left,sf,depth)+flat(n.right,sf,depth);
  if(ts.isTemplateExpression(n)){ let s=n.head.text; for(const sp of n.templateSpans) s+=flat(sp.expression,sf,depth)+sp.literal.text; return s; }
  if(ts.isConditionalExpression(n)){ const a=flat(n.whenTrue,sf,depth), b=flat(n.whenFalse,sf,depth); return '⟦'+a+'‖'+b+'⟧'; }
  if(ts.isIdentifier(n)&&depth<3){ const r=resolveId(n,sf,depth+1); if(r!=null) return r; }
  return '§'; }
function resolveId(id,sf,depth){ const f=encl(id); if(!f) return null; const name=id.text; let parts=[]; let found=false;
  (function walk(x){ if(x!==f&&ts.isFunctionLike(x)&&x.pos>id.pos) return; 
    if(ts.isVariableDeclaration(x)&&ts.isIdentifier(x.name)&&x.name.text===name&&x.initializer&&x.pos<id.pos){ parts=[flat(x.initializer,sf,depth)]; found=true; }
    else if(ts.isBinaryExpression(x)&&ts.isIdentifier(x.left)&&x.left.text===name&&x.pos<id.pos){ if(x.operatorToken.kind===K.EqualsToken){ parts.push('⟦alt:'+flat(x.right,sf,depth)+'⟧'); found=true; } else if(x.operatorToken.kind===K.PlusEqualsToken){ parts.push(flat(x.right,sf,depth)); found=true; } }
    ts.forEachChild(x,walk); })(f);
  return found?parts.join(''):null; }
function objKeys(n,sf,depth){ depth=depth||0; if(!n) return null;
  if(ts.isParenthesizedExpression(n)) return objKeys(n.expression,sf,depth);
  if(ts.isObjectLiteralExpression(n)){ const ks=[]; let spread=false; for(const p of n.properties){ if(p.name&&(ts.isIdentifier(p.name)||ts.isStringLiteral(p.name))) ks.push(p.name.text); else spread=true; } return {keys:ks,parcial:spread}; }
  if(ts.isArrayLiteralExpression(n)){ let ks=[],par=false; for(const e of n.elements){ const r=objKeys(e,sf,depth); if(r){ ks=ks.concat(r.keys); par=par||r.parcial; } else par=true; } return {keys:[...new Set(ks)],parcial:par}; }
  if(ts.isIdentifier(n)&&depth<2){ const f=encl(n); if(!f) return null; const name=n.text; let ks=[],found=false,par=false;
    (function walk(x){ if(ts.isVariableDeclaration(x)&&ts.isIdentifier(x.name)&&x.name.text===name&&x.initializer){ const r=objKeys(x.initializer,sf,depth+1); if(r){ ks=ks.concat(r.keys); par=par||r.parcial; found=true; } else par=true; }
      else if(ts.isBinaryExpression(x)&&x.operatorToken.kind===K.EqualsToken){ if(ts.isPropertyAccessExpression(x.left)&&ts.isIdentifier(x.left.expression)&&x.left.expression.text===name){ ks.push(x.left.name.text); found=true; }
        else if(ts.isElementAccessExpression(x.left)&&ts.isIdentifier(x.left.expression)&&x.left.expression.text===name){ if(ts.isStringLiteral(x.left.argumentExpression)){ ks.push(x.left.argumentExpression.text); found=true; } else par=true; }
        else if(ts.isIdentifier(x.left)&&x.left.text===name){ const r=objKeys(x.right,sf,depth+1); if(r){ ks=ks.concat(r.keys); par=par||r.parcial; found=true; } else par=true; } }
      ts.forEachChild(x,walk); })(f);
    return found?{keys:[...new Set(ks)],parcial:par}:null; }
  return null; }
const FN={apiGet:['GET',0,1,-1],apiGetAll:['GET',0,1,-1],apiPost:['POST',0,-1,1],apiPatch:['PATCH',0,2,1],apiDelete:['DELETE',0,1,-1],apiUpsert:['UPSERT',0,-1,1],api:['?',1,3,2]};
for(const f of FILES){ const full=ROOT+'/'+f; if(!fs.existsSync(full)){ console.error('falta',f); continue; } const src=fs.readFileSync(full,'utf8');
  const parts=/\.html$/.test(f)?scripts(src).map(s=>({code:s.code,l0:src.slice(0,s.start).split('\n').length-1})):[{code:src,l0:0}];
  for(const pt of parts){ const sf=parse(pt.code);
    (function walk(n){
      if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&FN[n.expression.text]){ const d=FN[n.expression.text]; let m=d[0]; const a=n.arguments;
        if(m==='?'){ m=a[0]&&ts.isStringLiteral(a[0])?a[0].text:'?'; }
        const t=flat(a[d[1]],sf); const fl=d[2]>=0&&a[d[2]]?flat(a[d[2]],sf):''; const body=d[3]>=0&&a[d[3]]?objKeys(a[d[3]],sf):null;
        out.push({f,l:pt.l0+lineOf(sf,n),fn:n.expression.text,m,t,fl,body,bodySrc:d[3]>=0&&a[d[3]]?a[d[3]].getText(sf).slice(0,60):null}); }
      // fetch directo a /rest/v1/
      if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='fetch'&&n.arguments[0]){ const u=flat(n.arguments[0],sf); const i=u.indexOf('/rest/v1/'); if(i>=0){ const r=u.slice(i+9); const q=r.indexOf('?'); out.push({f,l:pt.l0+lineOf(sf,n),fn:'fetch',m:'?',t:q<0?r:r.slice(0,q),fl:q<0?'':r.slice(q+1),body:null}); } }
      ts.forEachChild(n,walk); })(sf); } }
fs.writeFileSync(process.argv[4]||'q.json',JSON.stringify(out));
const tabs={}, rpcs={}; out.forEach(o=>{ let t=o.t.split('?')[0]; if(/^rpc\//.test(t)) rpcs[t.slice(4)]=(rpcs[t.slice(4)]||0)+1; else tabs[t]=(tabs[t]||0)+1; });
console.log('llamadas',out.length); console.log('TABLAS',Object.keys(tabs).sort().join(' ')); console.log('RPC',Object.keys(rpcs).sort().join(' '));
