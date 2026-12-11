import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { decode } from "npm:@jsquash/webp@1.4.0";
Deno.serve(async (req: Request) => {
  try {
    const u = new URL(req.url); const src = u.searchParams.get("u") || "";
    const r = await fetch(src); const buf = await r.arrayBuffer();
    const im: any = await decode(buf);
    return new Response(JSON.stringify({ ok: true, w: im.width, h: im.height, bytes: buf.byteLength }), { headers: { "Content-Type": "application/json" } });
  } catch (e) { return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 200, headers: { "Content-Type": "application/json" } }); }
});
