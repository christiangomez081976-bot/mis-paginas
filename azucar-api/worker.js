// API de Azúcar & Amor: cuentas, pedidos, fotos de referencia y panel de la dueña.
// La página (carpeta azucar-y-amor/) se sirve como archivos; acá solo llega lo que no es un archivo.
const DIA = 86400;
const ahora = () => Math.floor(Date.now() / 1000);
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const azar = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async t => hex(await crypto.subtle.digest("SHA-256", enc.encode(t)));
class Mal extends Error { constructor(msg, st = 400) { super(msg); this.st = st; } }
const json = (d, st = 200, h = {}) => new Response(JSON.stringify(d), { status: st, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } });
const txt = (v, max) => String(v ?? "").trim().slice(0, max);

// El navegador ya "estira" la contraseña (PBKDF2, 310.000 vueltas) y manda solo el resultado.
async function hashear(pre, sal) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pre), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(sal), iterations: 10000 }, k, 256));
}
function iguales(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const vPre = p => { if (!/^[0-9a-f]{64}$/.test(p || "")) throw new Mal("Falta la contraseña."); return p; };
const vMail = m => { m = txt(m, 120).toLowerCase(); if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(m)) throw new Mal("Revisá el mail, parece incompleto."); return m; };
const vNombre = n => { n = txt(n, 80); if (n.length < 2) throw new Mal("Escribí tu nombre."); return n; };

async function limite(env, k, max, seg) {
  const t = ahora();
  const r = await env.DB.prepare("INSERT INTO limites(k,n,vence) VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN vence<?3 THEN 1 ELSE n+1 END, vence=CASE WHEN vence<?3 THEN ?2 ELSE vence END RETURNING n").bind(k, t + seg, t).first();
  if (r.n > max) throw new Mal("Demasiados intentos. Esperá un rato y probá de nuevo.", 429);
}
const cookie = (n, v, seg) => `${n}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seg}`;
const leer = (req, n) => (req.headers.get("cookie") || "").split(/;\s*/).find(c => c.startsWith(n + "="))?.slice(n.length + 1);
async function abrir(env, tipo, cliente) {
  const t = azar(32), dias = tipo === "panel" ? 30 : 180;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sesiones WHERE vence<?").bind(ahora()),
    env.DB.prepare("INSERT INTO sesiones VALUES(?,?,?,?)").bind(await sha(t), tipo, cliente, ahora() + dias * DIA)]);
  return { "set-cookie": cookie(tipo === "panel" ? "aya_panel" : "aya", t, dias * DIA) };
}
async function quien(env, req) {
  const t = leer(req, "aya"); if (!t) return null;
  return env.DB.prepare("SELECT c.id,c.nombre,c.email,c.tel FROM sesiones s JOIN clientes c ON c.id=s.cliente WHERE s.token=? AND s.tipo='cliente' AND s.vence>?").bind(await sha(t), ahora()).first();
}
async function soloPanel(env, req) {
  const t = leer(req, "aya_panel");
  const s = t && await env.DB.prepare("SELECT 1 FROM sesiones WHERE token=? AND tipo='panel' AND vence>?").bind(await sha(t), ahora()).first();
  if (!s) throw new Mal("Entrá al panel con tu contraseña.", 401);
}
const conf = async (env, k) => (await env.DB.prepare("SELECT v FROM config WHERE k=?").bind(k).first())?.v;

const RUTAS = {
  "GET /api/yo": async ({ env, req }) => {
    const u = await quien(env, req); if (!u) return json({ yo: null });
    const p = await env.DB.prepare("SELECT id,items,entrega,estado,creado FROM pedidos WHERE cliente=? ORDER BY id DESC LIMIT 30").bind(u.id).all();
    return json({ yo: { nombre: u.nombre, email: u.email, tel: u.tel }, pedidos: p.results });
  },
  "POST /api/cuenta": async ({ env, b, ip }) => {
    await limite(env, "cta:" + ip, 10, 3600);
    const nombre = vNombre(b.nombre), email = vMail(b.email), tel = txt(b.tel, 30), sal = azar(16);
    const r = await env.DB.prepare("INSERT INTO clientes(nombre,email,tel,sal,clave) VALUES(?,?,?,?,?) ON CONFLICT(email) DO NOTHING RETURNING id").bind(nombre, email, tel, sal, await hashear(vPre(b.pre), sal)).first();
    if (!r) throw new Mal("Ya hay una cuenta con ese mail. Probá entrar.", 409);
    return json({ yo: { nombre, email, tel } }, 200, await abrir(env, "cliente", r.id));
  },
  "POST /api/entrar": async ({ env, b, ip }) => {
    const email = vMail(b.email);
    await limite(env, "ent:" + ip, 20, 900); await limite(env, "ent:" + email, 10, 900);
    const u = await env.DB.prepare("SELECT * FROM clientes WHERE email=?").bind(email).first();
    const h = await hashear(vPre(b.pre), u ? u.sal : "x");
    if (!u || !iguales(h, u.clave)) throw new Mal("El mail o la contraseña no coinciden.", 401);
    return json({ yo: { nombre: u.nombre, email, tel: u.tel } }, 200, await abrir(env, "cliente", u.id));
  },
  "POST /api/salir": async ({ env, req }) => {
    const t = leer(req, "aya"); if (t) await env.DB.prepare("DELETE FROM sesiones WHERE token=?").bind(await sha(t)).run();
    return json({ ok: 1 }, 200, { "set-cookie": cookie("aya", "", 0) });
  },
  // Contraseña nueva con el link que genera el panel (sirve una vez, 48 h)
  "POST /api/clave": async ({ env, b, ip }) => {
    await limite(env, "clv:" + ip, 10, 900);
    const email = vMail(b.email), pre = vPre(b.pre), tok = await sha(txt(b.token, 100));
    const u = await env.DB.prepare("SELECT c.id FROM sesiones s JOIN clientes c ON c.id=s.cliente WHERE s.token=? AND s.tipo='clave' AND s.vence>? AND c.email=?").bind(tok, ahora(), email).first();
    if (!u) throw new Mal("El link venció o el mail no es el de la cuenta.", 401);
    const sal = azar(16);
    await env.DB.batch([
      env.DB.prepare("UPDATE clientes SET sal=?,clave=? WHERE id=?").bind(sal, await hashear(pre, sal), u.id),
      env.DB.prepare("DELETE FROM sesiones WHERE cliente=?").bind(u.id)]);
    return json({ ok: 1 }, 200, await abrir(env, "cliente", u.id));
  },
  "POST /api/pedidos": async ({ env, req, b, ip }) => {
    await limite(env, "ped:" + ip, 15, 3600);
    const u = await quien(env, req);
    if (!Array.isArray(b.items) || !b.items.length || b.items.length > 80) throw new Mal("El pedido está vacío.");
    const items = b.items.map(i => ({
      n: txt(i.n, 90), q: Math.min(999, Math.max(1, parseInt(i.q) || 1)),
      det: (Array.isArray(i.det) ? i.det : []).slice(0, 12).map(d => txt(d, 700)),
      fotos: (Array.isArray(i.fotos) ? i.fotos : []).filter(f => /^[0-9a-f]{32}$/.test(f)).slice(0, 3)
    }));
    const r = await env.DB.prepare("INSERT INTO pedidos(cliente,nombre,email,tel,respuesta,items,entrega,notas) VALUES(?,?,?,?,?,?,?,?) RETURNING id")
      .bind(u?.id ?? null, vNombre(b.nombre), vMail(b.email), txt(b.tel, 30), b.respuesta === "mail" ? "mail" : "whatsapp", JSON.stringify(items), txt(b.entrega, 160), txt(b.notas, 1500)).first();
    return json({ num: r.id });
  },
  "GET /api/panel": async ({ env, req }) => {
    if (!await conf(env, "clave")) return json({ activar: true });
    await soloPanel(env, req);
    const [p, c] = await env.DB.batch([
      env.DB.prepare("SELECT * FROM pedidos ORDER BY id DESC LIMIT 300"),
      env.DB.prepare("SELECT c.id,c.nombre,c.email,c.tel,c.creado,(SELECT count(*) FROM pedidos p WHERE p.cliente=c.id) pedidos FROM clientes c ORDER BY c.id DESC LIMIT 2000")]);
    return json({ pedidos: p.results, clientes: c.results });
  },
  // Primera vez: el link privado trae un código; ella elige su contraseña y el código deja de servir
  "POST /api/panel/activar": async ({ env, b, ip }) => {
    await limite(env, "pan:" + ip, 8, 900);
    const cod = await conf(env, "codigo"), pre = vPre(b.pre);
    if (!cod || !iguales(await sha(txt(b.codigo, 100)), cod)) throw new Mal("El link de activación no es válido o ya se usó.", 401);
    const sal = azar(16);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sesiones WHERE tipo='panel'"),
      env.DB.prepare("DELETE FROM config WHERE k='codigo'"),
      env.DB.prepare("INSERT OR REPLACE INTO config VALUES('sal',?),('clave',?)").bind(sal, await hashear(pre, sal))]);
    return json({ ok: 1 }, 200, await abrir(env, "panel", null));
  },
  "POST /api/panel/entrar": async ({ env, b, ip }) => {
    await limite(env, "pan:" + ip, 8, 900);
    const clave = await conf(env, "clave"), h = await hashear(vPre(b.pre), await conf(env, "sal") || "x");
    if (!clave || !iguales(h, clave)) throw new Mal("La contraseña no es correcta.", 401);
    return json({ ok: 1 }, 200, await abrir(env, "panel", null));
  },
  "POST /api/panel/estado": async ({ env, req, b }) => {
    await soloPanel(env, req);
    if (!["nuevo", "visto", "confirmado", "entregado", "cancelado"].includes(b.estado)) throw new Mal("Estado desconocido.");
    await env.DB.prepare("UPDATE pedidos SET estado=? WHERE id=?").bind(b.estado, parseInt(b.id)).run();
    return json({ ok: 1 });
  },
  "POST /api/panel/clave": async ({ env, req, b }) => {
    await soloPanel(env, req);
    const t = azar(24);
    const r = await env.DB.prepare("INSERT INTO sesiones SELECT ?,'clave',id,? FROM clientes WHERE id=?").bind(await sha(t), ahora() + 2 * DIA, parseInt(b.id)).run();
    if (!r.meta.changes) throw new Mal("No encontré esa cuenta.", 404);
    return json({ token: t });
  }
};

async function subirFoto(env, req, ip) {
  await limite(env, "fot:" + ip, 40, 3600);
  if (Number(req.headers.get("content-length") || 0) > 900000) throw new Mal("La foto es muy pesada.", 413);
  const buf = await req.arrayBuffer(), v = new Uint8Array(buf);
  if (buf.byteLength > 900000) throw new Mal("La foto es muy pesada.", 413);
  if (!(v[0] === 0xff && v[1] === 0xd8 && v[2] === 0xff)) throw new Mal("Ese archivo no es una foto.");
  const id = azar(16);
  await env.FOTOS.put(id, buf);
  return json({ id });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), ip = req.headers.get("cf-connecting-ip") || "local";
    try {
      const f = url.pathname.match(/^\/foto\/([0-9a-f]{32})$/);
      if (f && req.method === "GET") {
        const s = await env.FOTOS.get(f[1], "stream");
        if (!s) return new Response("No encontramos esa foto.", { status: 404 });
        return new Response(s, { headers: { "content-type": "image/jpeg", "x-content-type-options": "nosniff", "x-robots-tag": "noindex", "cache-control": "private, max-age=86400", "content-security-policy": "default-src 'none'" } });
      }
      if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
      if (req.method === "POST") {
        const o = req.headers.get("origin");
        if (o && o !== url.origin) throw new Mal("Origen no permitido.", 403);
        if (url.pathname === "/api/fotos") return await subirFoto(env, req, ip);
        if (!(req.headers.get("content-type") || "").startsWith("application/json")) throw new Mal("Formato no permitido.", 415);
      }
      const r = RUTAS[req.method + " " + url.pathname];
      if (!r) throw new Mal("No existe.", 404);
      let b = {};
      if (req.method === "POST") { const t = await req.text(); if (t.length > 120000) throw new Mal("El pedido es muy largo.", 413); try { b = JSON.parse(t) || {}; } catch { throw new Mal("Pedido inválido."); } }
      return await r({ env, req, b, ip });
    } catch (e) {
      if (e instanceof Mal) return json({ error: e.message }, e.st);
      console.error(e.stack || e);
      return json({ error: "Algo falló de nuestro lado. Probá de nuevo o escribinos por WhatsApp." }, 500);
    }
  }
};
