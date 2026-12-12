// uso: node cap.js <archivo.html> <salida> [pc|cel]
const { chromium } = require('playwright');
(async () => { const [f, out, modo] = process.argv.slice(2); const b = await chromium.launch();
  const cel = modo === 'cel';
  const p = await b.newPage({ viewport: cel ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: cel ? 2 : 1 });
  await p.goto('file://' + __dirname + '/' + f, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.screenshot({ path: __dirname + '/' + out, fullPage: true }); console.log(out, 'alto', h); await b.close(); })();
