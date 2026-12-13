const {scripts,fs}=require('./lib.js'); const cp=require('child_process'); const os=require('os'); const path=require('path');
let mal=0;
for(const f of process.argv.slice(2)){
  const html=fs.readFileSync(f,'utf8'); const ss=scripts(html); let n=0;
  for(const s of ss){ const t=path.join(os.tmpdir(),'chk_'+process.pid+'_'+(n++)+'.js'); fs.writeFileSync(t,s.code);
    const r=cp.spawnSync('node',['--check',t],{encoding:'utf8'}); if(r.status!==0){ mal++; console.log(f,'script',n,'línea html',html.slice(0,s.start).split('\n').length,'\n',r.stderr.split('\n').slice(0,6).join('\n')); } fs.unlinkSync(t); }
  console.log(f,ss.length,'scripts revisados');
}
process.exit(mal?1:0);
