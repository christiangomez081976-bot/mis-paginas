/* La contraseña nunca viaja: se manda el resultado de 310.000 vueltas de PBKDF2. */
async function estirar(sal, clave) {
  var e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(clave), "PBKDF2", false, ["deriveBits"]);
  var b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e.encode("azucar-y-amor:" + sal.trim().toLowerCase()), iterations: 310000 }, k, 256);
  return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
}
async function api(ruta, datos) {
  var r;
  try { r = await fetch("/api/" + ruta, datos ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) } : {}); }
  catch (e) { throw new Error("No hay conexión. Probá de nuevo."); }
  var j = await r.json().catch(function () { return {}; });
  if (!r.ok) { var er = new Error(j.error || "Algo falló. Probá de nuevo."); er.st = r.status; throw er; }
  return j;
}
