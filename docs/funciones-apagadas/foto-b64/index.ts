// Devuelve una imagen pública (storage de Belle o resultado de Adobe) en base64, para poder leerla desde SQL.
Deno.serve(async (req: Request) => {
  const u = new URL(req.url).searchParams.get('url') || '';
  const ok = /^https:\/\/(syylbuvjuekkanxynpps\.supabase\.co\/storage\/|[a-z0-9.-]*\.adobe\.(io|com)\/|[a-z0-9.-]*adobe[a-z0-9.-]*\.(com|io|net)\/|[a-z0-9.-]*\.amazonaws\.com\/|[a-z0-9.-]*\.windows\.net\/)/i.test(u);
  if (!ok) return new Response(JSON.stringify({ error: 'url no permitida' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  const r = await fetch(u);
  if (!r.ok) return new Response(JSON.stringify({ error: 'fetch ' + r.status }), { status: 502, headers: { 'Content-Type': 'application/json' } });
  const buf = new Uint8Array(await r.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, Array.from(buf.subarray(i, i + 0x8000)));
  return new Response(JSON.stringify({ tipo: r.headers.get('content-type'), bytes: buf.length, b64: btoa(bin) }), { headers: { 'Content-Type': 'application/json' } });
});
