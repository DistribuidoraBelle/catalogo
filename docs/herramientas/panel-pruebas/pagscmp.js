const [,,fa,fb]=process.argv; const a=require(require('path').resolve(fa)), b=require(require('path').resolve(fb)); let mal=0;
const norm=t=>String(t).replace(/\d{1,2}:\d{2}(:\d{2})?/g,'HH:MM').replace(/hace \d+ (seg|min)[a-z]*/g,'hace X');
for(const k of Object.keys(a.pags)){ const x=norm(a.pags[k]), y=norm(b.pags[k]||''); if(x!==y){ mal++; let i=0; while(i<x.length&&x[i]===y[i])i++; console.log('DISTINTO',k,x.length+'/'+y.length); console.log('    A:',JSON.stringify(x.slice(Math.max(0,i-70),i+110))); console.log('    B:',JSON.stringify(y.slice(Math.max(0,i-70),i+110))); } }
console.log('pantallas comparadas',Object.keys(a.pags).length,'· distintas',mal,'· consultas al entrar',a.arranque.length,'→',b.arranque.length,'· errores',a.errores.length,'/',b.errores.length);
