(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var pesos = function (n) { return "$" + Number(n).toLocaleString("es-AR"); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var waLink = function (m) { return "https://wa.me/" + TIENDA.wa + "?text=" + encodeURIComponent(m); };
  var mailLink = function (as, m) { return "mailto:" + TIENDA.mail + "?subject=" + encodeURIComponent(as) + "&body=" + encodeURIComponent(m); };
  $$(".wa-direct").forEach(function (a) { a.href = waLink(a.dataset.msg || "¡Hola Azúcar & Amor! Quiero hacer una consulta."); });
  $$("[data-tel]").forEach(function (e) { e.textContent = TIENDA.tel; });
  $$("[data-mail]").forEach(function (e) { e.textContent = TIENDA.mail; if (e.tagName === "A") e.href = "mailto:" + TIENDA.mail; });

  /* ---------- Menú ---------- */
  var prod = {}, catalog = $("#catalog"), filters = $("#filters");
  var dibujo = function (icon, c) { return '<svg viewBox="0 0 100 100" aria-hidden="true" style="--a:' + c[0] + ";--b:" + c[1] + '"><use href="#i-' + icon + '"/></svg>'; };
  filters.innerHTML = '<button type="button" class="chip" data-f="all" aria-pressed="true">Todo</button>' + MENU.map(function (c) { return '<button type="button" class="chip" data-f="' + c.id + '" aria-pressed="false">' + c.name + "</button>"; }).join("");
  catalog.innerHTML = MENU.map(function (c) {
    return '<div class="cat" data-cat="' + c.id + '"><div class="cat-head"><h3>' + c.name + "</h3>" + (c.items.length > 1 ? "<small>" + c.items.length + " opciones</small>" : "") + "</div>" +
      (c.desc ? '<p class="cat-desc">' + c.desc + "</p>" : "") + '<div class="grid">' + c.items.map(function (it, i) {
        var k = c.id + "-" + i; prod[k] = { n: it.n + (it.sufijo || ""), cat: c.name, precio: it.precio };
        return '<article class="item' + (it.custom ? " wide" : "") + '"><div class="pic" style="background:' + c.bg + '">' + (it.tag ? '<span class="tag">' + it.tag + "</span>" : "") + dibujo(it.icon || c.icon, it.c) + '</div><div class="body"><h4>' + it.n + "</h4>" + (it.d && it.d !== it.tag + "." ? "<p>" + it.d + "</p>" : "") +
          '<div class="row"><span class="price">' + (it.custom ? "Precio según tu pedido" : it.precio ? pesos(it.precio) : "Precio a confirmar") + "</span>" +
          (it.custom ? '<button class="add" type="button" data-custom="' + it.custom + '">Personalizar →</button>' : '<span class="ctrl" data-key="' + k + '"></span>') + "</div></div></article>";
      }).join("") + "</div></div>";
  }).join("");
  filters.addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", filters).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    $$(".cat").forEach(function (s) { s.hidden = !(b.dataset.f === "all" || s.dataset.cat === b.dataset.f); });
    var top = $("#menuTop").getBoundingClientRect().top + scrollY - 90; if (scrollY > top) scrollTo({ top: top });
    filters.scrollTo({ left: b.offsetLeft - filters.clientWidth / 2 + b.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- Carrito (queda guardado en el celu) ---------- */
  var cart = { q: {}, custom: [] };
  try { var g = JSON.parse(localStorage.getItem("aya-carrito")); if (g && g.q && Array.isArray(g.custom)) { Object.keys(g.q).forEach(function (k) { if (prod[k]) cart.q[k] = g.q[k]; }); cart.custom = g.custom; } } catch (e) { }
  function guardar() { try { localStorage.setItem("aya-carrito", JSON.stringify(cart)); } catch (e) { } }
  var stepper = function (k, q) { return '<span class="stepper"><button type="button" data-act="dec" data-key="' + k + '" aria-label="Quitar uno">−</button><output>' + q + '</output><button type="button" data-act="inc" data-key="' + k + '" aria-label="Agregar uno">+</button></span>'; };
  function ctrl(k) { var el = $('.ctrl[data-key="' + k + '"]'); if (el) el.innerHTML = cart.q[k] ? stepper(k, cart.q[k]) : '<button class="add" type="button" data-act="inc" data-key="' + k + '">Agregar +</button>'; }
  Object.keys(prod).forEach(ctrl);
  var cartBtn = $("#cartBtn");
  function volar(from) {
    if (reduce) return;
    var a = from.getBoundingClientRect(), b = cartBtn.getBoundingClientRect(), d = document.createElement("div"); d.className = "fly"; document.body.appendChild(d);
    var x0 = a.left + a.width / 2 - 8, y0 = a.top + a.height / 2 - 8, x1 = b.left + b.width - 22, y1 = b.top + b.height / 2 - 8;
    d.animate([{ transform: "translate(" + x0 + "px," + y0 + "px)" }, { transform: "translate(" + (x0 + x1) / 2 + "px," + (Math.min(y0, y1) - 120) + "px) scale(1.3)", offset: .5 }, { transform: "translate(" + x1 + "px," + y1 + "px) scale(.5)" }], { duration: 650, easing: "cubic-bezier(.5,0,.5,1)" }).onfinish = function () { d.remove(); cartBtn.classList.remove("bump"); void cartBtn.offsetWidth; cartBtn.classList.add("bump"); };
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-custom],[data-quitar]"); if (!b) return;
    if (b.dataset.custom) return abrirCustom(b.dataset.custom);
    if (b.dataset.quitar) { cart.custom.splice(+b.dataset.quitar, 1); return pintar(); }
    var k = b.dataset.key, mas = b.dataset.act === "inc", q = Math.max(0, Math.min(200, (cart.q[k] || 0) + (mas ? 1 : -1)));
    if (mas && !b.closest(".drawer")) volar(b);
    if (q) cart.q[k] = q; else delete cart.q[k];
    ctrl(k); pintar();
  });

  /* ---------- Envío ---------- */
  var lugar = $("#lugar");
  lugar.innerHTML = '<option value="">Elegí tu partido</option>' + ZONAS.map(function (z) { return '<optgroup label="' + z.nombre + " · " + pesos(z.precio) + '">' + z.lugares.slice().sort(function (a, b) { return a.localeCompare(b, "es"); }).map(function (l) { return '<option value="' + z.id + "|" + l + '">' + l + "</option>"; }).join("") + "</optgroup>"; }).join("");
  $("#tablaEnvios").innerHTML = ZONAS.map(function (z) { return "<li><div><b>" + z.nombre + "</b>" + (z.lugares.length > 1 ? "<small>" + z.lugares.join(", ") + "</small>" : "<small>Toda la ciudad</small>") + "</div><strong>" + pesos(z.precio) + "</strong></li>"; }).join("");
  var form = $("#checkout");
  function zona() { if (form.entrega.value !== "envio" || !lugar.value) return null; var p = lugar.value.split("|"), z = ZONAS.find(function (x) { return x.id === p[0]; }); return { l: p[1], p: z.precio }; }

  function pintar() {
    guardar();
    var ks = Object.keys(cart.q), n = cart.custom.length + ks.reduce(function (s, k) { return s + cart.q[k]; }, 0);
    $("#count").textContent = n;
    $("#lines").innerHTML = cart.custom.map(function (c, i) {
      return '<li class="cu"><span><b>' + esc(c.n) + (c.q > 1 ? " × " + c.q : "") + "</b><small>" + c.det.map(esc).join("<br>") + "</small>" + (c.fotos.length ? '<span class="mini">' + c.fotos.map(function (f) { return '<img alt="Tu referencia" src="/foto/' + esc(f) + '">'; }).join("") + "</span>" : "") + '</span><button type="button" class="link" data-quitar="' + i + '">Quitar</button></li>';
    }).join("") + ks.map(function (k) { return "<li><span><b>" + prod[k].n + "</b><small>" + prod[k].cat + (prod[k].precio ? " · " + pesos(prod[k].precio * cart.q[k]) : "") + "</small></span>" + stepper(k, cart.q[k]) + "</li>"; }).join("") ||
      '<li class="empty"><strong>Tu pedido está vacío</strong>Sumá productos desde el menú y te aparecen acá.</li>';
    form.hidden = !n;
    var env = form.entrega.value === "envio", z = zona(); $("#lugarBox").hidden = !env;
    var sub = 0, falta = cart.custom.length > 0; ks.forEach(function (k) { if (prod[k].precio) sub += prod[k].precio * cart.q[k]; else falta = true; });
    $("#total").innerHTML = "<div><span>Productos</span><b>" + (falta ? (sub ? pesos(sub) + " + a confirmar" : "A confirmar") : pesos(sub)) + "</b></div><div><span>" + (env ? "Envío estimado" + (z ? " a " + z.l : "") : "Retiro en Zona Oeste") + "</span><b>" + (env ? (z ? pesos(z.p) : "Elegí tu partido") : "Sin costo") + "</b></div>";
  }
  form.addEventListener("change", function () { $("#errPedido").textContent = ""; pintar(); });

  var drawer = $("#drawer"), scrim = $("#scrim"), antes;
  function abrirCart() { antes = document.activeElement; $("#hecho").hidden = true; $("#armando").hidden = false; pintar(); drawer.inert = false; drawer.classList.add("on"); scrim.classList.add("on"); document.documentElement.style.overflow = "hidden"; $("#closeCart").focus({ preventScroll: true }); }
  function cerrarCart() { if (drawer.inert) return; drawer.inert = true; drawer.classList.remove("on"); scrim.classList.remove("on"); document.documentElement.style.overflow = ""; if (antes) antes.focus({ preventScroll: true }); }
  cartBtn.onclick = $("#openCart2").onclick = abrirCart; $("#closeCart").onclick = scrim.onclick = cerrarCart;
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("dialog[open]")) cerrarCart(); });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var er = $("#errPedido"), bt = $("#send"), env = form.entrega.value === "envio", z = zona(); er.textContent = "";
    if (env && !z) { er.textContent = "Elegí a qué partido te lo llevamos."; lugar.focus(); return; }
    var items = cart.custom.concat(Object.keys(cart.q).map(function (k) { return { n: prod[k].n, q: cart.q[k], det: [], fotos: [] }; }));
    var resp = form.respuesta.value, entrega = env ? "Envío a " + z.l + " (estimado " + pesos(z.p) + ")" : "Retiro en Zona Oeste";
    var d = { items: items, nombre: form.nombre.value, email: form.email.value, tel: form.tel.value, respuesta: resp, entrega: entrega, notas: form.notas.value };
    bt.disabled = true; bt.textContent = "Guardando…";
    try {
      var r = await api("pedidos", d);
      var m = "¡Hola Azúcar & Amor! Soy " + d.nombre.trim() + ". Hice el pedido #" + r.num + ":\n" + items.map(function (i) {
        return "\n• " + i.q + " × " + i.n + i.det.map(function (x) { return "\n   - " + x; }).join("") + i.fotos.map(function (f) { return "\n   Foto: " + location.origin + "/foto/" + f; }).join("");
      }).join("") + "\n\n" + entrega + (d.notas.trim() ? "\nDetalles: " + d.notas.trim() : "") + "\nMail: " + d.email.trim() + "\nPrefiero que me respondan por " + (resp === "mail" ? "mail" : "WhatsApp") + ".";
      $("#num").textContent = "#" + r.num;
      var w = $("#okWa"), ma = $("#okMail"); w.href = waLink(m); ma.href = mailLink("Pedido #" + r.num + " - Azúcar & Amor", m);
      (resp === "mail" ? w : ma).className = "btn btn-ghost"; (resp === "mail" ? ma : w).className = "btn send"; $("#okBtns").prepend(resp === "mail" ? ma : w);
      cart = { q: {}, custom: [] }; Object.keys(prod).forEach(ctrl); form.notas.value = ""; pintar();
      $("#armando").hidden = true; $("#hecho").hidden = false; $("#hecho").focus(); if (yo) cargarYo();
    } catch (x) { er.textContent = x.message; }
    bt.disabled = false; bt.textContent = "Hacer el pedido";
  });

  /* ---------- Personalizados ---------- */
  var CM = [20, 18, 16, 14, 12], SAB = [["Chocolate", "#6b4230"], ["Red velvet", "#a32a34"], ["Vainilla", "#f0cf8e"], ["Cítrico", "#f2d34f"]];
  var pisos = [{ cm: 20, s: 2 }], tipo = "torta", fotos = [], subiendo = 0, pf = $("#pers");
  var TIPOS = {
    torta: { t: "Torta personalizada", ph: "Ej.: torta blanca con flores lilas y el nombre Sofi, para 15 años.", lc: "¿Cuántos rellenos y cuántos sabores querés?", pc: "Ej.: 2 rellenos, dulce de leche y frutillas con crema. Si querés más de un sabor de bizcochuelo, contanos acá." },
    cupcakes: { t: "Cupcakes personalizados", ph: "Ej.: con crema rosa y mariposas, para un cumple de 5.", lc: "¿Algún sabor o detalle?", pc: "Ej.: mitad vainilla y mitad chocolate." },
    galletitas: { t: "Galletitas royal icing", ph: "Ej.: corazones con las iniciales M y J en dorado.", lc: "¿Algún detalle más?", pc: "Ej.: forma, colores, nombres, si van en bolsitas." }
  };
  function acomodar() { var n = pisos.length, prev = -1; pisos.forEach(function (p, i) { var j = Math.min(Math.max(CM.indexOf(p.cm), prev + 1), CM.length - n + i); p.cm = CM[j]; prev = j; }); }
  function pintarPisos() {
    acomodar(); var n = pisos.length;
    $("#nPisos").innerHTML = CM.map(function (_, i) { return '<button type="button" class="opt" data-n="' + (i + 1) + '" aria-pressed="' + (n === i + 1) + '">' + (i + 1) + "</button>"; }).join("");
    $("#pisos").innerHTML = pisos.map(function (p, i) {
      var min = i ? CM.indexOf(pisos[i - 1].cm) + 1 : 0, max = CM.length - n + i;
      return '<fieldset class="piso"><legend>Piso ' + (i + 1) + (n > 1 ? (i === 0 ? " · el de abajo" : i === n - 1 ? " · el de arriba" : "") : "") + '</legend><div class="opts">' + CM.map(function (c, j) { return '<button type="button" class="opt" data-p="' + i + '" data-cm="' + c + '" aria-pressed="' + (c === p.cm) + '"' + (j < min || j > max ? " disabled" : "") + ">" + c + " cm</button>"; }).join("") + '</div><div class="opts">' + SAB.map(function (s, j) { return '<button type="button" class="opt sab" data-p="' + i + '" data-s="' + j + '" aria-pressed="' + (j === p.s) + '"><i style="background:' + s[1] + '"></i>' + s[0] + "</button>"; }).join("") + "</div></fieldset>";
    }).join("");
    vista();
  }
  function n1(n) { return n === 1 ? " piso" : " pisos"; }
  function vista() {
    var v = $("#vista");
    if (tipo !== "torta") { v.innerHTML = '<div class="trio">' + [["#f3a9b8", tipo === "cupcakes" ? "#e2b26a" : "#fff"], ["#a9c9c0", tipo === "cupcakes" ? "#c98a52" : "#fff"], ["#f6d58a", tipo === "cupcakes" ? "#7a4630" : "#fff"]].map(function (c) { return dibujo(tipo === "cupcakes" ? "cupcake" : "glasa", c); }).join("") + "</div>"; return; }
    var h = pisos.length > 3 ? 46 : 58, y = 300, s = '<ellipse cx="160" cy="304" rx="136" ry="13" fill="#e6d6c1"/><rect x="138" y="304" width="44" height="26" fill="#e6d6c1"/><ellipse cx="160" cy="332" rx="62" ry="8" fill="#d9c5ab"/>';
    pisos.forEach(function (p, i) {
      var w = p.cm * 11.4, x = 160 - w / 2, c = SAB[p.s][1]; y -= h;
      s += '<g class="tier" style="animation-delay:' + i * .06 + 's"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + c + '"/><rect x="' + x + '" y="' + (y + h * .42) + '" width="' + w + '" height="6" fill="#fff8ee"/><rect x="' + x + '" y="' + (y + h * .74) + '" width="' + w + '" height="6" fill="#fff8ee"/><path d="M' + x + " " + (y + 12) + "v-6a6 6 0 0 1 6-6h" + (w - 12) + "a6 6 0 0 1 6 6v6" + Array(8).fill("q" + -w / 32 + " 11 " + -w / 16 + " 0t" + -w / 16 + " 0").join("") + 'z" fill="#fff8ee"/><text x="160" y="' + (y + h * .68) + '" text-anchor="middle" class="cm">' + p.cm + " cm</text></g>";
    });
    v.innerHTML = '<svg viewBox="0 20 320 322" role="img" aria-label="Torta de ' + pisos.length + (n1(pisos.length)) + '">' + s + '<g transform="translate(160 ' + y + ')"><circle cx="-14" cy="-6" r="9" fill="#c22b4c"/><circle cx="14" cy="-6" r="9" fill="#c22b4c"/><circle cx="0" cy="-10" r="11" fill="#d8344a"/><circle cx="-27" cy="-3" r="5" fill="#3f4a7a"/><circle cx="27" cy="-3" r="5" fill="#3f4a7a"/></g></svg>';
  }
  function elegirTipo(t) {
    tipo = t; $$("#tipos button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.t === t); });
    var T = TIPOS[t]; $("#soloTorta").hidden = t !== "torta"; $("#soloCant").hidden = t === "torta";
    $("#persTit").textContent = T.t; pf.idea.placeholder = T.ph; $("#lblCom").textContent = T.lc; pf.com.placeholder = T.pc; $("#errPers").textContent = "";
    $("#lblCant").textContent = t === "cupcakes" ? "¿Cuántos cupcakes?" : "¿Cuántas galletitas?"; vista();
  }
  function abrirCustom(t) { elegirTipo(t); $("#personalizar").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
  $("#tipos").onclick = function (e) { var b = e.target.closest("button"); if (b) elegirTipo(b.dataset.t); };
  $("#soloTorta").addEventListener("click", function (e) {
    var b = e.target.closest(".opt"); if (!b) return; var d = b.dataset, sel;
    if (d.n) { while (pisos.length > +d.n) pisos.pop(); while (pisos.length < +d.n) pisos.push({ cm: CM[pisos.length], s: pisos[pisos.length - 1].s }); sel = '[data-n="' + d.n + '"]'; }
    else if (d.cm) { pisos[d.p].cm = +d.cm; sel = '[data-p="' + d.p + '"][data-cm="' + d.cm + '"]'; }
    else { pisos[d.p].s = +d.s; sel = '[data-p="' + d.p + '"][data-s="' + d.s + '"]'; }
    pintarPisos(); $("#soloTorta " + sel).focus({ preventScroll: true });
  });
  async function achicar(file) {
    var u = URL.createObjectURL(file);
    try {
      var im = await new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error("No pude abrir esa foto. Probá con otra o con una captura.")); }; i.src = u; });
      for (var max = 1400, q = .82; ; max *= .75, q -= .06) {
        var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k);
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        var b = await new Promise(function (ok) { c.toBlob(ok, "image/jpeg", q); }); if (b.size < 800000 || max < 500) return b;
      }
    } finally { URL.revokeObjectURL(u); }
  }
  function pintarFotos() { $("#fotos").innerHTML = fotos.map(function (f, i) { return '<span class="foto"><img alt="Referencia ' + (i + 1) + '" src="' + f.u + '"><button type="button" data-f="' + i + '" aria-label="Quitar foto">×</button></span>'; }).join("") + (subiendo ? '<span class="foto cargando">Subiendo…</span>' : ""); $("#subir").hidden = fotos.length + subiendo >= 3; }
  $("#fotos").onclick = function (e) { var b = e.target.closest("[data-f]"); if (b) { fotos.splice(+b.dataset.f, 1); pintarFotos(); } };
  $("#file").onchange = async function () {
    var fs = Array.from(this.files).slice(0, 3 - fotos.length); this.value = ""; $("#errPers").textContent = "";
    for (var f of fs) {
      subiendo++; pintarFotos();
      try { var b = await achicar(f), r = await fetch("/api/fotos", { method: "POST", headers: { "content-type": "image/jpeg" }, body: b }), j = await r.json(); if (!r.ok) throw new Error(j.error); fotos.push({ id: j.id, u: URL.createObjectURL(b) }); }
      catch (x) { $("#errPers").textContent = x instanceof TypeError ? "No se pudo subir la foto. Revisá la conexión." : x.message; }
      subiendo--; pintarFotos();
    }
  };
  pf.addEventListener("submit", function (e) {
    e.preventDefault(); var er = $("#errPers"), idea = pf.idea.value.trim(), com = pf.com.value.trim(), q = 1, det = [];
    if (subiendo) { er.textContent = "Esperá un segundo, se está subiendo la foto."; return; }
    if (!idea && !fotos.length) { er.textContent = "Mandanos una foto de referencia o contanos cómo lo querés."; pf.idea.focus(); return; }
    if (tipo === "torta") pisos.forEach(function (p, i) { det.push("Piso " + (i + 1) + ": " + p.cm + " cm, bizcochuelo " + SAB[p.s][0].toLowerCase()); });
    else { q = Math.floor(+pf.cant.value); if (!(q >= 1 && q <= 999)) { er.textContent = "Decinos la cantidad."; pf.cant.focus(); return; } }
    if (idea) det.push("Idea: " + idea); if (com) det.push((tipo === "torta" ? "Rellenos y sabores: " : "Comentario: ") + com);
    cart.custom.push({ n: TIPOS[tipo].t, q: q, det: det, fotos: fotos.map(function (f) { return f.id; }) });
    fotos = []; pintarFotos(); pf.idea.value = pf.com.value = ""; er.textContent = ""; abrirCart();
  });

  /* ---------- Cuenta ---------- */
  var yo = null, dlg = $("#cuenta"), fc = $("#formCuenta"), modo = "entrar", token = "";
  function pintarYo() {
    $("#yoBtn span").textContent = yo ? yo.nombre.split(" ")[0] : "Entrar"; $("#avisoCuenta").hidden = !!yo;
    if (yo) ["nombre", "email", "tel"].forEach(function (k) { if (!form[k].value) form[k].value = yo[k] || ""; });
    $("#conCuenta").hidden = !yo; $("#sinCuenta").hidden = !!yo; if (yo) $("#yoDatos").innerHTML = "<b>" + esc(yo.nombre) + "</b><br>" + esc(yo.email);
  }
  async function cargarYo() {
    try { var r = await api("yo"); yo = r.yo; pintarYo(); if (yo) $("#misPedidos").innerHTML = r.pedidos.map(function (p) { return "<li><b>#" + p.id + " · " + new Date(p.creado.replace(" ", "T") + "Z").toLocaleDateString("es-AR") + "</b><small>" + JSON.parse(p.items).map(function (i) { return i.q + " × " + esc(i.n); }).join(", ") + "</small></li>"; }).join("") || "<li><small>Todavía no hiciste pedidos.</small></li>"; } catch (e) { }
  }
  function ponerModo(m) {
    modo = m; var crear = m === "crear"; $$("#modos button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.m === m); }); $("#modos").hidden = m === "clave";
    $("#soloCrear").hidden = !crear; fc.nombre.required = crear; fc.clave.autocomplete = m === "entrar" ? "current-password" : "new-password"; $("#errCuenta").textContent = "";
    $("#olvide").hidden = m !== "entrar"; $("#lblClave").textContent = m === "clave" ? "Tu contraseña nueva (8 o más)" : crear ? "Contraseña (8 o más)" : "Contraseña"; $("#btCuenta").textContent = { entrar: "Entrar", crear: "Crear mi cuenta", clave: "Guardar contraseña" }[m];
  }
  $("#modos").onclick = function (e) { var b = e.target.closest("button"); if (b) ponerModo(b.dataset.m); };
  $("#yoBtn").onclick = function () { dlg.showModal(); }; $("#cerrarCuenta").onclick = function () { dlg.close(); };
  $("#avisoCuenta").onclick = function () { ponerModo("crear"); dlg.showModal(); };
  dlg.onclick = function (e) { if (e.target === dlg) dlg.close(); };
  $("#salir").onclick = async function () { try { await api("salir", {}); yo = null; ["nombre", "email", "tel"].forEach(function (k) { form[k].value = ""; }); pintarYo(); ponerModo("entrar"); } catch (e) { } };
  fc.addEventListener("submit", async function (e) {
    e.preventDefault(); var bt = $("#btCuenta"), er = $("#errCuenta"), t = bt.textContent; er.textContent = "";
    if (modo !== "entrar" && fc.clave.value.length < 8) { er.textContent = "La contraseña tiene que tener 8 letras o números como mínimo."; return; }
    bt.disabled = true; bt.textContent = "Un segundo…";
    try {
      var d = { email: fc.email.value, pre: await estirar(fc.email.value, fc.clave.value) };
      if (modo === "crear") { d.nombre = fc.nombre.value; d.tel = fc.tel.value; } if (modo === "clave") d.token = token;
      await api({ entrar: "entrar", crear: "cuenta", clave: "clave" }[modo], d); fc.reset(); await cargarYo(); dlg.close();
    } catch (x) { er.textContent = x.message; }
    bt.disabled = false; bt.textContent = t;
  });
  if (location.hash.indexOf("#clave=") === 0) { token = location.hash.slice(7); history.replaceState(null, "", "/"); ponerModo("clave"); dlg.showModal(); } else ponerModo("entrar");

  elegirTipo("torta"); pintarPisos(); pintarFotos(); pintar(); cargarYo();

  /* ---------- Lluvia de granas ---------- */
  var cv = $("#sugar"), ctx = cv.getContext("2d"), hero = cv.parentElement, COL = ["#e3a99b", "#f7ecdc", "#b8683f", "#a9c08b", "#f6d36a"], bits = [], W, H, raf;
  function size() { var d = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  function make(y) { return { x: Math.random() * W, y: y == null ? Math.random() * H : y, l: 4 + Math.random() * 7, w: 2.2 + Math.random() * 1.6, r: Math.random() * 3, vr: (Math.random() - .5) * .04, vy: .25 + Math.random() * .55, s: Math.random() * 6, c: COL[Math.floor(Math.random() * 5)], a: .35 + Math.random() * .45 }; }
  function draw() { ctx.clearRect(0, 0, W, H); bits.forEach(function (b) { ctx.save(); ctx.globalAlpha = b.a; ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-b.l / 2, -b.w / 2, b.l, b.w, b.w / 2); else ctx.rect(-b.l / 2, -b.w / 2, b.l, b.w); ctx.fill(); ctx.restore(); }); }
  function tick() { bits.forEach(function (b, i) { b.y += b.vy; b.s += .015; b.x += Math.sin(b.s) * .3; b.r += b.vr; if (b.y > H + 10) bits[i] = make(-10); }); draw(); raf = requestAnimationFrame(tick); }
  size(); for (var i = 0, N = Math.round(Math.min(70, W / 16)); i < N; i++) bits.push(make());
  addEventListener("resize", function () { size(); draw(); });
  if (reduce) draw(); else new IntersectionObserver(function (en) { cancelAnimationFrame(raf); if (en[0].isIntersecting) tick(); }).observe(hero);
})();
