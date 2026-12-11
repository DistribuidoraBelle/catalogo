// Revisión de fotos de productos (v3): baja cada foto (jpg/webp/png), mide el fondo y simula el recorte de fondo blanco
// con el MISMO algoritmo que usa la web (inundación estricta desde los bordes + apertura morfológica + borde suave).
// Guarda métricas y miniaturas en fotos_revision. POST {k, ids:[...]} analiza; POST {k, hoja:[ids]} arma una hoja de contacto (base64).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import jpeg from "npm:jpeg-js@0.4.4";
import { decode as webpDecode } from "npm:@jsquash/webp@1.4.0";
import { decode as pngDecode } from "npm:@jsquash/png@3.0.1";
const K = "<<CLAVE-QUITADA>>";
const CAMPOS = ["producto_id","url","w","h","bytes","formato","borde_blanco","borde_luz","borde_sat","fondo","recorte_pct","fuga_pct","obj_pct","toca_borde","sospecha","thumb","thumb_rec","error","actualizado"];

Deno.serve(async (req: Request) => {
  try {
    const u = new URL(req.url);
    let body: any = {};
    if (req.method === "POST") { try { body = await req.json(); } catch (_) { body = {}; } }
    const k = body.k || u.searchParams.get("k");
    if (k !== K) return new Response("no", { status: 401 });
    const SB = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const H: Record<string, string> = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
    if (Array.isArray(body.hoja)) {
      const r = await fetch(SB + "/rest/v1/fotos_revision?select=producto_id,thumb,thumb_rec&producto_id=in.(" + body.hoja.join(",") + ")&order=producto_id", { headers: H });
      const rows = await r.json();
      return new Response(JSON.stringify({ ok: true, n: rows.length, ids: rows.map((x: any) => x.producto_id), jpg: hoja(rows, body.cols || 6) }), { headers: { "Content-Type": "application/json" } });
    }
    const ids: number[] = body.ids || String(u.searchParams.get("ids") || "").split(",").filter(Boolean).map(Number);
    const r = await fetch(SB + "/rest/v1/productos?select=id,imagen_url&id=in.(" + ids.join(",") + ")", { headers: H });
    const prods = await r.json();
    const out: any[] = [];
    for (const p of prods) { const row = await analizar(p); const fila: any = {}; for (const c of CAMPOS) fila[c] = (row[c] === undefined) ? null : row[c]; out.push(fila); }
    const w = await fetch(SB + "/rest/v1/fotos_revision?on_conflict=producto_id", { method: "POST", headers: { ...H, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(out) });
    const det = w.ok ? "" : (await w.text()).slice(0, 160);
    return new Response(JSON.stringify({ ok: w.ok, n: out.length, status: w.status, det }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});

async function decodificar(buf: Uint8Array, ct: string, url: string): Promise<{ width: number; height: number; data: Uint8Array; fmt: string } | null> {
  const esJpg = buf[0] === 0xFF && buf[1] === 0xD8;
  const esPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
  const esWebp = buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50;
  if (esJpg) { const im: any = jpeg.decode(buf, { useTArray: true, maxMemoryUsageInMB: 96, maxResolutionInMP: 40 }); return { width: im.width, height: im.height, data: im.data, fmt: "jpeg" }; }
  if (esWebp) { const im: any = await webpDecode(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)); return { width: im.width, height: im.height, data: new Uint8Array(im.data.buffer), fmt: "webp" }; }
  if (esPng) { const im: any = await pngDecode(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)); return { width: im.width, height: im.height, data: new Uint8Array(im.data.buffer), fmt: "png" }; }
  return null;
}

function flood(luz: Uint8Array, sat: Uint8Array, w: number, h: number, fl: number, fs: number) {
  const n = w * h, vis = new Uint8Array(n), cola = new Int32Array(n); let qi = 0, qf = 0;
  const meter = (j: number) => { if (!vis[j] && luz[j] >= fl && sat[j] <= fs) { vis[j] = 1; cola[qf++] = j; } };
  for (let x = 0; x < w; x++) { meter(x); meter((h - 1) * w + x); } for (let y = 0; y < h; y++) { meter(y * w); meter(y * w + w - 1); }
  while (qi < qf) { const i = cola[qi++]; const x = i % w, y = (i - x) / w; if (x > 0) meter(i - 1); if (x < w - 1) meter(i + 1); if (y > 0) meter(i - w); if (y < h - 1) meter(i + w); }
  return { vis, c: qf };
}
function apertura(m: Uint8Array, w: number, h: number, r: number) {
  if (r <= 0) return m;
  const n = w * h; let a = m;
  const paso = (src: Uint8Array, erode: boolean) => {
    const t = new Uint8Array(n), o = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = erode ? 1 : 0; for (let d = -r; d <= r; d++) { const xx = x + d; const s = (xx < 0 || xx >= w) ? (erode ? 1 : 0) : src[y * w + xx]; if (erode) { if (!s) { v = 0; break; } } else if (s) { v = 1; break; } } t[y * w + x] = v; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = erode ? 1 : 0; for (let d = -r; d <= r; d++) { const yy = y + d; const s = (yy < 0 || yy >= h) ? (erode ? 1 : 0) : t[yy * w + x]; if (erode) { if (!s) { v = 0; break; } } else if (s) { v = 1; break; } } o[y * w + x] = v; }
    return o;
  };
  a = paso(a, true); a = paso(a, false);
  for (let i = 0; i < n; i++) if (a[i] && !m[i]) a[i] = 0;
  return a;
}

async function analizar(p: any) {
  const row: any = { producto_id: p.id, url: p.imagen_url, actualizado: new Date().toISOString(), error: null };
  try {
    if (!p.imagen_url) { row.error = "sin foto"; return row; }
    const res = await fetch(p.imagen_url);
    if (!res.ok) { row.error = "http " + res.status; return row; }
    const buf = new Uint8Array(await res.arrayBuffer());
    row.bytes = buf.length;
    const ct = res.headers.get("content-type") || "";
    const img = await decodificar(buf, ct, p.imagen_url);
    if (!img) { row.formato = (ct.replace("image/", "") || "?").slice(0, 12); row.error = "formato sin decodificador: " + row.formato; return row; }
    row.formato = img.fmt;
    // alfa: si la foto ya tiene transparencia (png/webp), lo transparente cuenta como blanco
    const W = img.width, Hh = img.height, D: Uint8Array = img.data;
    for (let i = 0; i < W * Hh; i++) { const a = D[i * 4 + 3]; if (a < 255) { const t = a / 255; D[i * 4] = Math.round(D[i * 4] * t + 255 * (1 - t)); D[i * 4 + 1] = Math.round(D[i * 4 + 1] * t + 255 * (1 - t)); D[i * 4 + 2] = Math.round(D[i * 4 + 2] * t + 255 * (1 - t)); D[i * 4 + 3] = 255; } }
    row.w = W; row.h = Hh;
    const s = Math.min(1, 360 / Math.max(W, Hh)), w = Math.max(1, Math.round(W * s)), h = Math.max(1, Math.round(Hh * s)), n = w * h;
    const luz = new Uint8Array(n), sat = new Uint8Array(n), R = new Uint8Array(n), G = new Uint8Array(n), B = new Uint8Array(n);
    for (let y = 0; y < h; y++) { const sy = Math.min(Hh - 1, Math.floor(y / s)); for (let x = 0; x < w; x++) { const sx = Math.min(W - 1, Math.floor(x / s)); const o = (sy * W + sx) * 4; const r = D[o], g = D[o + 1], b = D[o + 2]; const i = y * w + x; R[i] = r; G[i] = g; B[i] = b; const mn = Math.min(r, g, b), mx = Math.max(r, g, b); luz[i] = mn; sat[i] = mx - mn; } }
    const m = Math.max(1, Math.round(Math.min(w, h) * 0.03)); let nb = 0, bl = 0, sl = 0, ss = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (x < m || y < m || x >= w - m || y >= h - m) { const i = y * w + x; nb++; sl += luz[i]; ss += sat[i]; if (luz[i] >= 236 && sat[i] <= 12) bl++; } }
    row.borde_blanco = +(bl / nb).toFixed(3); row.borde_luz = +(sl / nb).toFixed(1); row.borde_sat = +(ss / nb).toFixed(1);
    row.fondo = row.borde_blanco >= 0.9 ? "blanco" : (row.borde_luz >= 200 && row.borde_sat <= 20 ? "claro" : "otro");
    const suelto = flood(luz, sat, w, h, 186, 28);
    const estricto = flood(luz, sat, w, h, 230, 16);
    const fondo = apertura(estricto.vis, w, h, 1);
    let cf = 0; for (let i = 0; i < n; i++) if (fondo[i]) cf++;
    row.recorte_pct = +(cf / n * 100).toFixed(1); row.fuga_pct = +((suelto.c - cf) / n * 100).toFixed(1); row.obj_pct = +((n - cf) / n * 100).toFixed(1);
    let toca = 0; for (let x = 0; x < w; x++) { if (!fondo[x]) toca++; if (!fondo[(h - 1) * w + x]) toca++; } for (let y = 0; y < h; y++) { if (!fondo[y * w]) toca++; if (!fondo[y * w + w - 1]) toca++; }
    row.toca_borde = +(toca / (2 * w + 2 * h) * 100).toFixed(1);
    const banda = new Uint8Array(n); { let cur = fondo; for (let k = 0; k < 3; k++) { const nx = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (cur[i] || fondo[i]) { nx[i] = 1; continue; } if ((x > 0 && cur[i - 1]) || (x < w - 1 && cur[i + 1]) || (y > 0 && cur[i - w]) || (y < h - 1 && cur[i + w])) { nx[i] = 1; banda[i] = 1; } } cur = nx; } }
    const sosp: string[] = [];
    if (row.fondo !== "blanco") sosp.push("fondo no blanco");
    if (row.fuga_pct > 5) sosp.push("claro " + row.fuga_pct + "%");
    if (row.obj_pct < 8) sosp.push("objeto chico");
    if (row.recorte_pct < 8 && row.fondo === "blanco") sosp.push("casi no recorta");
    if (row.toca_borde > 15 && row.fondo === "blanco") sosp.push("objeto cortado");
    if (Math.max(W, Hh) < 500) sosp.push("baja resolución " + W + "x" + Hh);
    row.sospecha = sosp.join(" · ");
    const t = Math.min(1, 128 / Math.max(w, h)), tw = Math.max(1, Math.round(w * t)), th = Math.max(1, Math.round(h * t));
    const o1 = new Uint8Array(tw * th * 4), o2 = new Uint8Array(tw * th * 4);
    for (let y = 0; y < th; y++) { const sy = Math.min(h - 1, Math.floor(y / t)); for (let x = 0; x < tw; x++) { const sx = Math.min(w - 1, Math.floor(x / t)); const i = sy * w + sx, q = (y * tw + x) * 4; o1[q] = R[i]; o1[q + 1] = G[i]; o1[q + 2] = B[i]; o1[q + 3] = 255;
      let r = R[i], g = G[i], b = B[i];
      if (fondo[i]) { r = 243; g = 198; b = 224; }
      else if (banda[i] && luz[i] >= 200 && sat[i] <= 24) { const a = Math.max(0, Math.min(1, (240 - luz[i]) / 30)); r = Math.round(r * a + 243 * (1 - a)); g = Math.round(g * a + 198 * (1 - a)); b = Math.round(b * a + 224 * (1 - a)); }
      o2[q] = r; o2[q + 1] = g; o2[q + 2] = b; o2[q + 3] = 255; } }
    row.thumb = b64(jpeg.encode({ data: o1, width: tw, height: th }, 72).data);
    row.thumb_rec = b64(jpeg.encode({ data: o2, width: tw, height: th }, 72).data);
  } catch (e) { row.error = String(e).slice(0, 200); }
  return row;
}

function hoja(rows: any[], cols: number) {
  const CH = 96, CW = 96, G = 4, filas = Math.max(1, Math.ceil(rows.length / cols));
  const Wt = cols * (CW * 2 + G * 3), Ht = filas * (CH + G * 2);
  const out = new Uint8Array(Wt * Ht * 4); for (let i = 0; i < out.length; i += 4) { out[i] = 255; out[i + 1] = 255; out[i + 2] = 255; out[i + 3] = 255; }
  const poner = (b64s: string, x0: number, y0: number) => {
    if (!b64s) return; const bin = atob(b64s); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const im: any = jpeg.decode(u8, { useTArray: true }); const sc = Math.min(CW / im.width, CH / im.height); const dw = Math.round(im.width * sc), dh = Math.round(im.height * sc);
    for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { const sx = Math.min(im.width - 1, Math.floor(x / sc)), sy = Math.min(im.height - 1, Math.floor(y / sc)); const si = (sy * im.width + sx) * 4, di = ((y0 + y) * Wt + x0 + x) * 4; out[di] = im.data[si]; out[di + 1] = im.data[si + 1]; out[di + 2] = im.data[si + 2]; }
  };
  rows.forEach((r, i) => { const c = i % cols, f = Math.floor(i / cols); const x0 = c * (CW * 2 + G * 3) + G, y0 = f * (CH + G * 2) + G; poner(r.thumb, x0, y0); poner(r.thumb_rec, x0 + CW + G, y0); });
  return b64(jpeg.encode({ data: out, width: Wt, height: Ht }, 62).data);
}
function b64(u8: Uint8Array) { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(u8.subarray(i, i + 0x8000))); return btoa(s); }
