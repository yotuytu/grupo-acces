/* =====================================================================
   PANEL DE CONTROL (app instalable)
   Inicio · Productos · Ventas · Ajustes
   Guarda todo en Firebase (gratis). Sin Firebase configurado funciona
   en MODO DEMO: los cambios quedan solo en este navegador.
   ===================================================================== */
"use strict";
(() => {
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
  const red = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const money = (n) => "S/ " + Number(n || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const live = !!(NUBE.firebase && NUBE.firebase.apiKey);
  const BASE = JSON.parse(JSON.stringify(PRODUCTOS));
  const BASE_TRABAJOS = JSON.parse(JSON.stringify(TRABAJOS));
  const PAGOS = ["Efectivo", "Yape", "Plin", "Transferencia", "Tarjeta", "Otro"];
  const COLOR_PAGO = { Efectivo: "#34d399", Yape: "#a78bfa", Plin: "#38bdf8", Transferencia: "#fbbf24", Tarjeta: "#f472b6", Otro: "#94a3b8" };
  const COLORES = ["#ffd000", "#ff9f1c", "#ff5a4f", "#ff6fb5", "#a3e635", "#2dd4bf", "#38bdf8", "#c4b5fd"];

  const I = {
    inicio: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    productos: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    ventas: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    ver: '<path d="M14 3h7v7"/><path d="M10 14L21 3"/><path d="M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5"/>'
  };
  const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- Datos ---------- */
  const nuevoD = () => ({ empresa: { abierto: true }, entregas: {}, productos: {}, nuevos: [], trabajos: null, tema: {}, aviso: { activo: false, texto: "" }, umbral: 5, mostrarStock: "pocos" });
  function normalizar(o) {
    const b = nuevoD();
    if (!o) return b;
    return { ...b, ...o, empresa: { ...b.empresa, ...(o.empresa || {}) }, entregas: o.entregas || {}, productos: o.productos || {}, nuevos: o.nuevos || [], tema: o.tema || {}, aviso: { ...b.aviso, ...(o.aviso || {}) } };
  }

  let DB, user = null, listo = false;
  let D = nuevoD();
  let ventas = [];
  let tab = (() => { try { return localStorage.getItem("panel_tab") || "inicio"; } catch { return "inicio"; } })();
  let filtro = "todos", busca = "", rango = "hoy", instalar = null;
  let temporizador = null, sucio = false, desuscribir = [];

  const emp = (k) => D.empresa[k] ?? EMPRESA[k];

  /* ---------- Conexión: Firebase o modo demo ---------- */
  const cargarScript = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

  async function iniciarDB() {
    if (!live) return crearDemo();
    const base = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
    await cargarScript(base + "app-compat.js");
    await cargarScript(base + "auth-compat.js");
    await cargarScript(base + "firestore-compat.js");
    firebase.initializeApp(NUBE.firebase);
    const db = firebase.firestore(), auth = firebase.auth();
    return {
      onAuth: (cb) => auth.onAuthStateChanged(cb),
      login: (e, p) => auth.signInWithEmailAndPassword(e, p),
      logout: () => auth.signOut(),
      onDatos: (cb, er) => db.doc("tienda/datos").onSnapshot((s) => cb(s.exists && s.data().json ? JSON.parse(s.data().json) : null), er),
      saveDatos: (o) => db.doc("tienda/datos").set({ json: JSON.stringify(o), actualizado: Date.now() }),
      onVentas: (cb, er) => db.collection("ventas").orderBy("fecha", "desc").limit(2000).onSnapshot((s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), er),
      addVenta: (v) => db.collection("ventas").add(v),
      setVenta: (id, v) => db.collection("ventas").doc(id).set(v),
      delVenta: (id) => db.collection("ventas").doc(id).delete()
    };
  }

  function crearDemo() {
    const oyentes = new Set();
    const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
    const poner = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const avisar = () => oyentes.forEach((f) => f());
    window.addEventListener("storage", avisar);
    const suscribir = (f) => { oyentes.add(f); f(); return () => oyentes.delete(f); };
    return {
      onAuth: (cb) => cb({ email: "demo" }),
      login: async () => {}, logout: async () => {},
      onDatos: (cb) => suscribir(() => cb(leer("nube", null))),
      saveDatos: async (o) => { poner("nube", o); avisar(); },
      onVentas: (cb) => suscribir(() => cb(leer("ventas_demo", []).sort((a, b) => b.fecha - a.fecha))),
      addVenta: async (v) => { const l = leer("ventas_demo", []); l.push({ ...v, id: "v" + Date.now() }); poner("ventas_demo", l); avisar(); },
      setVenta: async (id, v) => { const l = leer("ventas_demo", []).map((x) => (x.id === id ? { ...v, id } : x)); poner("ventas_demo", l); avisar(); },
      delVenta: async (id) => { poner("ventas_demo", leer("ventas_demo", []).filter((x) => x.id !== id)); avisar(); }
    };
  }

  /* ---------- Guardar (con pequeña espera para no escribir en cada toque) ---------- */
  function guardarPronto(msg) {
    sucio = true;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => volcar(msg), 450);
  }
  async function volcar(msg) {
    clearTimeout(temporizador); temporizador = null; sucio = true;
    try {
      await DB.saveDatos(JSON.parse(JSON.stringify(D)));
      if (msg) avisar(msg);
    } catch (e) {
      console.error(e);
      avisar("No se pudo guardar. Revisa tu internet.", true);
    } finally { if (!temporizador) sucio = false; }
  }
  const guardar = (msg) => { sucio = true; return volcar(msg); };

  /* ---------- Productos ---------- */
  function lista() {
    const base = BASE.map((p) => ({ ...p, ...(D.productos[p.id] || {}), _base: true }));
    const nuevos = D.nuevos.map((p) => ({ linea: "computo", grupo: "Otros", unidad: "unidad", fondo: "#ffffff", ficha: {}, imagen: "img/icono.svg", ...p, _base: false }));
    return [...nuevos, ...base];
  }
  const activo = (p) => p.activo !== false;
  const agotado = (p) => typeof p.stock === "number" && p.stock <= 0;
  const poco = (p) => typeof p.stock === "number" && p.stock > 0 && p.stock <= D.umbral;
  const precioVenta = (p) => (p.oferta > 0 && p.oferta < p.precio ? p.oferta : p.precio);
  const buscarP = (id) => lista().find((p) => p.id === id);
  const parche = (o, patch) => { for (const k in patch) { if (patch[k] === undefined) delete o[k]; else o[k] = patch[k]; } };
  function setProd(id, patch) {
    const n = D.nuevos.find((x) => x.id === id);
    if (n) { parche(n, patch); return; }
    const o = D.productos[id] || (D.productos[id] = {});
    parche(o, patch);
    if (!Object.keys(o).length) delete D.productos[id];
  }

  function filtrar() {
    const q = busca.trim().toLowerCase();
    return lista().filter((p) => {
      if (filtro === "eliminados") return p.eliminado;
      if (p.eliminado) return false;
      if (filtro === "computo" && p.linea !== "computo") return false;
      if (filtro === "marmol" && p.linea !== "marmol") return false;
      if (filtro === "agotados" && !agotado(p)) return false;
      if (filtro === "poco" && !poco(p)) return false;
      if (filtro === "inactivos" && activo(p)) return false;
      if (filtro === "ofertas" && !(p.oferta > 0)) return false;
      return !q || `${p.nombre} ${p.grupo} ${p.id}`.toLowerCase().includes(q);
    });
  }

  /* ---------- Ventas ---------- */
  function ventasEn(r) {
    const a = new Date();
    const ini = r === "hoy" ? new Date(a.getFullYear(), a.getMonth(), a.getDate())
      : r === "semana" ? new Date(a.getFullYear(), a.getMonth(), a.getDate() - 6)
      : r === "mes" ? new Date(a.getFullYear(), a.getMonth(), 1) : new Date(0);
    return ventas.filter((v) => v.fecha >= ini.getTime());
  }
  const suma = (l) => red(l.reduce((s, v) => s + (v.total || 0), 0));
  const fechaCorta = (ms) => new Date(ms).toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
  const horaCorta = (ms) => new Date(ms).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  const aLocal = (ms) => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  function ajustarStock(items, signo) {
    items.forEach((i) => {
      const p = buscarP(i.id);
      if (p && typeof p.stock === "number") setProd(i.id, { stock: Math.max(0, red(p.stock + signo * i.cant)) });
    });
  }

  /* ---------- Aviso ---------- */
  let relojAviso;
  function avisar(texto, mal = false) {
    const a = $("#aviso");
    a.textContent = texto; a.className = (mal ? "mal " : "") + "ver";
    clearTimeout(relojAviso);
    relojAviso = setTimeout(() => a.classList.remove("ver"), 2600);
  }

  /* ---------- Hojas inferiores ---------- */
  let hojasAbiertas = 0;
  function hoja(titulo, cuerpo, montar) {
    const fondo = document.createElement("div");
    fondo.className = "fondo-hoja";
    fondo.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><header><h2>${esc(titulo)}</h2><button type="button" data-cerrar aria-label="Cerrar">✕</button></header><div class="cuerpo">${cuerpo}</div></div>`;
    document.body.append(fondo);
    hojasAbiertas++; document.body.style.overflow = "hidden";
    const cerrar = () => { fondo.remove(); hojasAbiertas = Math.max(0, hojasAbiertas - 1); if (!hojasAbiertas) document.body.style.overflow = ""; };
    fondo.addEventListener("click", (e) => { if (e.target === fondo || e.target.closest("[data-cerrar]")) cerrar(); });
    if (montar) montar($(".hoja", fondo), cerrar);
    return cerrar;
  }

  /* ---------- Fotos ---------- */
  function comprimir(file, max, q, png) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
        const x = c.getContext("2d");
        if (!png) { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
        x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob((b) => (b ? ok(b) : no(new Error("img"))), png ? "image/png" : "image/jpeg", q);
      };
      img.onerror = () => no(new Error("img"));
      img.src = u;
    });
  }
  async function subirFoto(file, { max = 640, q = 0.78, png = false } = {}) {
    const blob = await comprimir(file, max, q, png);
    const c = NUBE.cloudinary || {};
    if (c.cloud && c.preset) {
      const fd = new FormData(); fd.append("file", blob); fd.append("upload_preset", c.preset);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, { method: "POST", body: fd });
      if (!r.ok) throw new Error("cloudinary");
      return (await r.json()).secure_url;
    }
    const url = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(blob); });
    if ((JSON.stringify(D).length + url.length) / 1024 > 900) throw new Error("lleno");
    return url;
  }
  const errorFoto = (e) => avisar(e.message === "lleno" ? "Ya no hay espacio para más fotos. Mira PANEL-LEEME.md (Cloudinary)." : "No se pudo subir la foto.", true);

  /* ---------- Vistas ---------- */
  function render() {
    const app = $("#app");
    if (!listo) return;
    if (live && !user) { app.innerHTML = vistaLogin(); return; }
    const y = window.scrollY;
    const titulos = { inicio: "Resumen", productos: "Productos", ventas: "Ventas", ajustes: "Ajustes" };
    app.innerHTML = `
      <div class="app">
        <div class="top">
          <div class="marca">${D.empresa.logo ? `<img src="${esc(D.empresa.logo)}" alt="">` : '<img src="img/icono.svg" alt="">'}</div>
          <div><h1>${titulos[tab]}</h1><small>${esc(emp("nombre"))}</small></div>
          <span class="espacio"></span>
          <a class="btn chico" href="index.html" target="_blank" rel="noopener">${ico("ver")} Mi página</a>
        </div>
        <main class="vista" id="vista">${!live ? '<p class="demo"><b>Modo demo.</b> Los cambios se guardan solo en este navegador. Para usarlo de verdad conéctalo a Firebase (mira PANEL-LEEME.md).</p>' : ""}${vista()}</main>
      </div>
      ${tab === "productos" ? `<button class="fab" type="button" data-act="nuevo">${ico("mas")} Producto</button>` : ""}
      ${tab === "ventas" ? `<button class="fab" type="button" data-act="venta">${ico("mas")} Venta</button>` : ""}
      <nav class="nav" aria-label="Secciones"><div class="barra">${["inicio", "productos", "ventas", "ajustes"].map((t) => `<button type="button" data-tab="${t}" aria-current="${tab === t}">${ico(t)}<span>${titulos[t] === "Resumen" ? "Inicio" : titulos[t]}</span></button>`).join("")}</div></nav>`;
    window.scrollTo(0, y);
  }
  const vista = () => ({ inicio: vistaInicio, productos: vistaProductos, ventas: vistaVentas, ajustes: vistaAjustes }[tab]());

  function vistaLogin() {
    return `
      <div class="login">
        <div class="marca"><img src="img/icono.svg" alt="" width="64" height="64"></div>
        <div><h1>Panel de control</h1><p class="nota" style="margin-top:.4rem">Entra con tu correo y tu clave para administrar la tienda.</p></div>
        <form id="form-login">
          <label class="campo">Correo<input name="correo" type="email" autocomplete="username" inputmode="email" required></label>
          <label class="campo">Clave<input name="clave" type="password" autocomplete="current-password" required></label>
          <p class="error" id="error-login"></p>
          <button class="btn fuerte ancho" type="submit">Entrar</button>
        </form>
      </div>`;
  }

  function vistaInicio() {
    const abierto = D.empresa.abierto !== false;
    const todos = lista().filter((p) => !p.eliminado);
    const hoy = ventasEn("hoy"), mes = ventasEn("mes");
    const ag = todos.filter((p) => activo(p) && agotado(p));
    const po = todos.filter((p) => activo(p) && poco(p));
    const item = (p) => `<button type="button" class="item-lista" data-act="editar" data-id="${esc(p.id)}"><img src="${esc(p.imagen)}" alt=""><span class="t">${esc(p.nombre)}<small>${agotado(p) ? "Agotado" : `Quedan ${p.stock}`}</small></span></button>`;
    return `
      <div class="estado-tienda ${abierto ? "" : "cerrado"}">
        <span class="punto"></span>
        <div class="txt"><h2>${abierto ? "Abierto" : "Cerrado"}</h2><p>${abierto ? "Tus clientes ven que estás atendiendo." : "Tu página avisa que estás cerrado."}</p></div>
        <label class="sw grande"><input type="checkbox" data-act="abierto" ${abierto ? "checked" : ""} aria-label="Tienda abierta"><i></i></label>
      </div>
      <div class="grid2">
        <div class="stat ok"><small>Ventas de hoy</small><b>${money(suma(hoy))}</b><span>${hoy.length} ${hoy.length === 1 ? "venta" : "ventas"}</span></div>
        <div class="stat"><small>Ventas del mes</small><b>${money(suma(mes))}</b><span>${mes.length} ${mes.length === 1 ? "venta" : "ventas"}</span></div>
        <div class="stat"><small>Productos activos</small><b>${todos.filter(activo).length}</b><span>de ${todos.length} en total</span></div>
        <div class="stat ${ag.length ? "mal" : ""}"><small>Agotados</small><b>${ag.length}</b><span>${po.length} con poco stock</span></div>
      </div>
      <div class="acciones">
        <button class="btn fuerte" type="button" data-act="venta">${ico("mas")} Registrar venta</button>
        <button class="btn" type="button" data-act="nuevo">${ico("mas")} Nuevo producto</button>
      </div>
      ${ag.length ? `<div class="card"><h2>Agotados</h2><div class="lista">${ag.slice(0, 8).map(item).join("")}</div>${ag.length > 8 ? `<button class="btn chico" data-act="ver-filtro" data-f="agotados">Ver los ${ag.length}</button>` : ""}</div>` : ""}
      ${po.length ? `<div class="card"><h2>Se están acabando</h2><div class="lista">${po.slice(0, 8).map(item).join("")}</div></div>` : ""}
      ${!ag.length && !po.length ? '<div class="card"><h2>Inventario</h2><p class="sub">Todo en orden: no hay productos agotados ni con poco stock.</p></div>' : ""}
      ${instalar || esIOS() ? `<div class="card"><h2>Instalar como app</h2><p class="sub">${instalar ? "Ponla en tu pantalla de inicio y ábrela como cualquier app." : "En iPhone: toca Compartir y luego “Añadir a pantalla de inicio”."}</p>${instalar ? '<button class="btn fuerte" data-act="instalar">Instalar en mi celular</button>' : ""}</div>` : ""}`;
  }
  const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;

  const chips = [["todos", "Todos"], ["computo", "Cómputo"], ["marmol", "Mármol"], ["agotados", "Agotados"], ["poco", "Poco stock"], ["ofertas", "Ofertas"], ["inactivos", "Ocultos"], ["eliminados", "Eliminados"]];

  function vistaProductos() {
    return `
      <div class="buscar"><input id="busca" type="search" placeholder="Buscar producto…" value="${esc(busca)}" autocomplete="off"></div>
      <div class="chips" id="chips">${chips.map(([k, t]) => `<button type="button" class="chip" data-chip="${k}" aria-pressed="${filtro === k}">${t}</button>`).join("")}</div>
      <div class="lista" id="lista">${htmlLista()}</div>`;
  }
  function htmlLista() {
    const l = filtrar();
    if (!l.length) return '<p class="nota" style="padding:1.5rem 0;text-align:center">No hay productos aquí.</p>';
    return l.map(fila).join("");
  }
  function fila(p) {
    const ins = [];
    if (p.eliminado) ins.push('<span class="insignia gris">Eliminado</span>');
    else {
      if (!activo(p)) ins.push('<span class="insignia gris">Oculto</span>');
      if (agotado(p)) ins.push('<span class="insignia mal">Agotado</span>');
      else if (poco(p)) ins.push('<span class="insignia aviso">Poco stock</span>');
      if (p.oferta > 0) ins.push('<span class="insignia azul">Oferta</span>');
      if (p.destacado) ins.push('<span class="insignia ok">Destacado</span>');
    }
    const precio = p.oferta > 0 && p.oferta < p.precio ? `<s>${money(p.precio)}</s> ${money(p.oferta)}` : money(p.precio);
    return `
      <div class="prod ${activo(p) && !p.eliminado ? "" : "off"}" data-id="${esc(p.id)}">
        <img class="foto" src="${esc(p.imagen)}" alt="" loading="lazy">
        <button type="button" class="info" data-act="editar" data-id="${esc(p.id)}"><b>${esc(p.nombre)}</b><span>${precio} · ${esc(p.grupo)}</span><div style="margin-top:.25rem">${ins.join("")}</div></button>
        ${p.eliminado ? `<button class="btn chico" data-act="restaurar" data-id="${esc(p.id)}">Restaurar</button>` : `<label class="sw"><input type="checkbox" data-act="toggle" data-id="${esc(p.id)}" ${activo(p) ? "checked" : ""} aria-label="Mostrar en la página"><i></i></label>`}
        ${p.eliminado ? "" : `<div class="abajo"><span class="nota">${p.unidad === "m²" ? "Stock en m²" : "Stock"}</span>
          <div class="stepper"><button type="button" data-act="menos" data-id="${esc(p.id)}" aria-label="Quitar uno">−</button><input type="number" inputmode="numeric" min="0" step="any" data-act="stock" data-id="${esc(p.id)}" value="${typeof p.stock === "number" ? p.stock : ""}" placeholder="∞" aria-label="Stock de ${esc(p.nombre)}"><button type="button" data-act="mas" data-id="${esc(p.id)}" aria-label="Agregar uno">+</button></div></div>`}
      </div>`;
  }

  function vistaVentas() {
    const l = ventasEn(rango);
    const total = suma(l);
    const porPago = {};
    l.forEach((v) => { porPago[v.pago || "Otro"] = red((porPago[v.pago || "Otro"] || 0) + v.total); });
    const dias = {};
    l.forEach((v) => { const k = fechaCorta(v.fecha); (dias[k] = dias[k] || []).push(v); });
    return `
      <div class="chips">${[["hoy", "Hoy"], ["semana", "7 días"], ["mes", "Este mes"], ["todo", "Todo"]].map(([k, t]) => `<button type="button" class="chip" data-rango="${k}" aria-pressed="${rango === k}">${t}</button>`).join("")}</div>
      <div class="card">
        <h2>Resumen</h2>
        <div class="grid2"><div><b style="font-size:1.6rem;font-stretch:112%">${money(total)}</b><p class="nota">${l.length} ${l.length === 1 ? "venta" : "ventas"}</p></div><div><b style="font-size:1.6rem;font-stretch:112%">${money(l.length ? total / l.length : 0)}</b><p class="nota">promedio por venta</p></div></div>
        ${total ? `<div class="barra-pago">${Object.entries(porPago).map(([k, v]) => `<i style="width:${(v / total) * 100}%;background:${COLOR_PAGO[k] || "#94a3b8"}"></i>`).join("")}</div>
        <div class="leyenda">${Object.entries(porPago).map(([k, v]) => `<span><s style="background:${COLOR_PAGO[k] || "#94a3b8"}"></s>${esc(k)} <b>${money(v)}</b></span>`).join("")}</div>` : ""}
      </div>
      ${l.length ? Object.entries(dias).map(([d, vs]) => `<p class="dia">${esc(d)} · ${money(suma(vs))}</p>${vs.map(filaVenta).join("")}`).join("") : '<p class="nota" style="padding:1.5rem 0;text-align:center">Aún no hay ventas en este período.<br>Toca “+ Venta” para registrar una.</p>'}`;
  }
  const filaVenta = (v) => `
    <button type="button" class="venta" data-act="editarventa" data-id="${esc(v.id)}">
      <span class="l1"><span>${esc((v.items || []).map((i) => `${i.cant}× ${i.nombre}`).join(", ").slice(0, 90))}</span><span>${money(v.total)}</span></span>
      <span class="l2">${horaCorta(v.fecha)} · ${esc(v.pago || "Otro")}${v.nota ? " · " + esc(v.nota) : ""}</span>
    </button>`;

  function vistaAjustes() {
    const kb = Math.round(JSON.stringify(D).length / 1024);
    const t = D.tema.acento || "#ffd000";
    return `
      <form class="card" data-form="empresa">
        <h2>Datos de tu empresa</h2>
        <label class="campo">Nombre<input name="nombre" value="${esc(emp("nombre"))}" required></label>
        <label class="campo">Dirección<input name="direccion" value="${esc(emp("direccion"))}"></label>
        <label class="campo">Horario<input name="horario" value="${esc(emp("horario"))}"></label>
        <div class="fila2"><label class="campo">Teléfono<input name="telefono" value="${esc(emp("telefono"))}" inputmode="tel"></label>
        <label class="campo">WhatsApp<input name="whatsapp" value="${esc(emp("whatsapp"))}" inputmode="numeric"></label></div>
        <label class="campo">Correo<input name="correo" type="email" value="${esc(emp("correo"))}"></label>
        <p class="nota">El WhatsApp va con código de país y sin espacios: 51954002901.</p>
        <button class="btn fuerte" type="submit">Guardar datos</button>
      </form>

      <div class="card">
        <h2>Logo</h2>
        <div class="foto-edit"><img src="${esc(D.empresa.logo || "img/icono.svg")}" alt="Logo actual">
          <div class="btns"><button class="btn chico" type="button" data-act="logo">Cambiar logo</button>${D.empresa.logo ? '<button class="btn chico peligro" type="button" data-act="logo-quitar">Quitar logo</button>' : ""}</div></div>
        <p class="nota">Aparece en la cabecera de la página. Mejor una imagen cuadrada o con fondo transparente.</p>
      </div>

      <div class="card">
        <h2>Color de la página</h2>
        <div class="colores">${COLORES.map((c) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${t.toLowerCase() === c}"></button>`).join("")}<input type="color" value="${t}" data-act="color-libre" aria-label="Otro color"></div>
        <p class="nota">Cambia el color de acento de toda la tienda. Para volver al amarillo original elige el primero.</p>
      </div>

      <form class="card" data-form="aviso">
        <h2>Aviso en la página</h2>
        <div class="chk"><span>Mostrar aviso arriba<small>Promociones, feriados, cambios de horario…</small></span><label class="sw"><input type="checkbox" name="activo" ${D.aviso.activo ? "checked" : ""}><i></i></label></div>
        <label class="campo">Texto<textarea name="texto" maxlength="160" placeholder="Ej.: Mañana feriado: atendemos hasta la 1 p. m.">${esc(D.aviso.texto)}</textarea></label>
        <button class="btn fuerte" type="submit">Guardar aviso</button>
      </form>

      <form class="card" data-form="stock">
        <h2>Stock</h2>
        <label class="campo">Avisarme cuando queden… o menos<input name="umbral" type="number" min="0" inputmode="numeric" value="${D.umbral}"></label>
        <label class="campo">En la página mostrar cuántos quedan
          <select name="mostrar"><option value="pocos" ${D.mostrarStock === "pocos" ? "selected" : ""}>Solo cuando queden pocos</option><option value="siempre" ${D.mostrarStock === "siempre" ? "selected" : ""}>Siempre</option><option value="nunca" ${D.mostrarStock === "nunca" ? "selected" : ""}>Nunca (solo “Agotado”)</option></select></label>
        <button class="btn fuerte" type="submit">Guardar</button>
      </form>

      <form class="card" data-form="entregas">
        <h2>Tarifas de entrega</h2>
        ${ENTREGAS.map((z) => { const o = D.entregas[z.id] || {}; return `
          <div class="chk" style="display:grid;gap:.5rem"><b>${esc(z.nombre)}</b>
            <div class="fila2"><label class="campo">Paquetes (S/)<input name="p_${z.id}" type="number" step="0.01" min="0" inputmode="decimal" value="${o.precio ?? z.precio}"></label>
            <label class="campo">Con mármol (S/)<input name="m_${z.id}" type="number" step="0.01" min="0" inputmode="decimal" value="${o.precioPesado ?? z.precioPesado}"></label></div></div>`; }).join("")}
        <button class="btn fuerte" type="submit">Guardar tarifas</button>
      </form>

      <div class="card">
        <h2>Herramientas</h2>
        <button class="btn" type="button" data-act="precios">Subir o bajar precios en %</button>
        <button class="btn" type="button" data-act="trabajos">Trabajos a medida en mármol</button>
        <button class="btn" type="button" data-act="csv-prod">Descargar productos (Excel/CSV)</button>
        <button class="btn" type="button" data-act="csv-ventas">Descargar ventas (Excel/CSV)</button>
        <button class="btn" type="button" data-act="backup">Copia de seguridad (guardar)</button>
        <button class="btn" type="button" data-act="restaurar-copia">Restaurar una copia de seguridad</button>
      </div>

      <div class="card">
        <h2>Aplicación</h2>
        ${instalar ? '<button class="btn fuerte" type="button" data-act="instalar">Instalar en mi celular</button>' : '<p class="sub">Para instalarla: en Chrome toca ⋮ y “Instalar aplicación”. En iPhone: Compartir y “Añadir a pantalla de inicio”.</p>'}
        <p class="nota">Espacio usado en la base de datos: ${kb} KB de 1000 KB${NUBE.cloudinary && NUBE.cloudinary.cloud ? " (las fotos nuevas van a Cloudinary)" : ""}.</p>
        <div class="medidor ${kb > 800 ? "lleno" : ""}"><i style="width:${Math.min(100, kb / 10)}%"></i></div>
        ${live ? `<p class="nota">Sesión: ${esc(user && user.email)}</p><button class="btn peligro" type="button" data-act="salir">Cerrar sesión</button>` : ""}
      </div>`;
  }

  /* ---------- Editor de producto ---------- */
  function hojaProducto(id) {
    const existente = id ? buscarP(id) : null;
    const nuevo = !existente;
    const p = existente || { id: "", nombre: "", linea: "computo", grupo: "", precio: "", unidad: "unidad", descripcion: "", ficha: {}, imagen: "img/icono.svg", fondo: "#ffffff", stock: undefined };
    let foto = p.imagen;
    const grupos = [...new Set(lista().map((x) => x.grupo))].sort();
    const unidades = [...new Set(["unidad", "cartucho", "caja", "botella de 70 ml", "paquete", "m²", ...lista().map((x) => x.unidad)])];
    const controla = typeof p.stock === "number";
    const fichaTxt = Object.entries(p.ficha || {}).map(([k, v]) => `${k}: ${v}`).join("\n");

    hoja(nuevo ? "Nuevo producto" : "Editar producto", `
      <form id="f-prod">
        <div class="foto-edit"><img id="prev-foto" src="${esc(foto)}" alt="Foto del producto"><div class="btns"><button class="btn chico" type="button" id="b-foto">Cambiar foto</button><span class="nota" id="n-foto"></span></div></div>
        <label class="campo">Nombre<input name="nombre" value="${esc(p.nombre)}" required maxlength="90"></label>
        <div class="fila2">
          <label class="campo">Línea<select name="linea" ${nuevo ? "" : "disabled"}><option value="computo" ${p.linea === "computo" ? "selected" : ""}>Cómputo</option><option value="marmol" ${p.linea === "marmol" ? "selected" : ""}>Mármol</option></select></label>
          <label class="campo">Grupo<input name="grupo" list="l-grupos" value="${esc(p.grupo)}" placeholder="Tóner, Mármol…"></label>
        </div>
        <datalist id="l-grupos">${grupos.map((g) => `<option value="${esc(g)}">`).join("")}</datalist>
        <div class="fila2">
          <label class="campo">Precio (S/)<input name="precio" type="number" step="0.01" min="0" inputmode="decimal" value="${p.precio}" required></label>
          <label class="campo">Precio de oferta<input name="oferta" type="number" step="0.01" min="0" inputmode="decimal" value="${p.oferta || ""}" placeholder="Opcional"></label>
        </div>
        <div class="fila2">
          <label class="campo">Stock (cuántos quedan)<input name="stock" type="number" step="any" min="0" inputmode="numeric" value="${controla ? p.stock : ""}" placeholder="Sin límite"></label>
          <label class="campo">Se vende por<input name="unidad" list="l-unidades" value="${esc(p.unidad)}"></label>
        </div>
        <datalist id="l-unidades">${unidades.map((u) => `<option value="${esc(u)}">`).join("")}</datalist>
        <p class="nota" style="margin-top:-.4rem">Deja el stock vacío si no quieres controlarlo. Con 0 aparece como “Agotado”. Para mármol por plancha usa “m²”.</p>
        <label class="campo">Descripción<textarea name="descripcion">${esc(p.descripcion)}</textarea></label>
        <label class="campo">Detalles (uno por línea, así: Marca: Epson)<textarea name="ficha" placeholder="Marca: Epson&#10;Color: Negro">${esc(fichaTxt)}</textarea></label>
        <div class="chk"><span>Mostrar en la página<small>Apágalo para ocultarlo sin borrarlo</small></span><label class="sw"><input type="checkbox" name="activo" ${activo(p) ? "checked" : ""}><i></i></label></div>
        <div class="chk"><span>Destacado en la portada</span><label class="sw"><input type="checkbox" name="destacado" ${p.destacado ? "checked" : ""}><i></i></label></div>
        <div class="chk"><span>Pedir modelo de impresora<small>Para tintas y tóner</small></span><label class="sw"><input type="checkbox" name="pideModelo" ${p.pideModelo ? "checked" : ""}><i></i></label></div>
        <p class="error" id="e-prod"></p>
        <button class="btn fuerte ancho" type="submit">Guardar</button>
        ${nuevo ? "" : `<div class="acciones">
          <a class="btn" href="producto.html?p=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">Ver en la página</a>
          ${p._base && D.productos[p.id] ? '<button class="btn" type="button" id="b-reset">Volver al original</button>' : "<span></span>"}
        </div>
        <button class="btn peligro ancho" type="button" id="b-borrar">Eliminar producto</button>`}
      </form>`, (h, cerrar) => {
      $("#b-foto", h).addEventListener("click", () => {
        const inp = Object.assign(document.createElement("input"), { type: "file", accept: "image/*" });
        inp.onchange = async () => {
          if (!inp.files[0]) return;
          $("#n-foto", h).textContent = "Subiendo…";
          try { foto = await subirFoto(inp.files[0]); $("#prev-foto", h).src = foto; $("#n-foto", h).textContent = "Foto lista"; } catch (e) { $("#n-foto", h).textContent = ""; errorFoto(e); }
        };
        inp.click();
      });
      $("#f-prod", h).addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target, v = (n) => f.elements[n];
        const nombre = v("nombre").value.trim(), precio = num(v("precio").value);
        if (!nombre) { $("#e-prod", h).textContent = "Escribe el nombre."; return; }
        if (!(precio >= 0)) { $("#e-prod", h).textContent = "Escribe un precio válido."; return; }
        const oferta = v("oferta").value === "" ? undefined : num(v("oferta").value);
        if (oferta !== undefined && !(oferta >= 0 && oferta < precio)) { $("#e-prod", h).textContent = "La oferta debe ser menor que el precio."; return; }
        const stock = v("stock").value === "" ? undefined : Math.max(0, num(v("stock").value));
        if (stock !== undefined && Number.isNaN(stock)) { $("#e-prod", h).textContent = "El stock debe ser un número."; return; }
        const ficha = {};
        v("ficha").value.split("\n").forEach((l) => { const i = l.indexOf(":"); if (i > 0 && l.slice(i + 1).trim()) ficha[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
        const datos = {
          nombre, precio: red(precio), oferta: oferta ? red(oferta) : undefined, stock,
          grupo: v("grupo").value.trim() || "Otros", unidad: v("unidad").value.trim() || "unidad",
          descripcion: v("descripcion").value.trim(), ficha, imagen: foto,
          activo: v("activo").checked ? undefined : false, destacado: v("destacado").checked,
          pideModelo: v("pideModelo").checked || undefined
        };
        if (nuevo) {
          const idN = nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Math.random().toString(36).slice(2, 5);
          const o = { id: idN, linea: v("linea").value, fondo: "#ffffff" };
          parche(o, datos);
          D.nuevos.unshift(o);
        } else {
          const orig = BASE.find((x) => x.id === p.id);
          if (orig) for (const k in datos) { if (JSON.stringify(datos[k]) === JSON.stringify(orig[k])) datos[k] = undefined; }
          setProd(p.id, datos);
        }
        cerrar(); render();
        await guardar("Producto guardado");
      });
      const reset = $("#b-reset", h);
      if (reset) reset.addEventListener("click", async () => {
        if (!confirm("¿Volver este producto a como estaba originalmente?")) return;
        delete D.productos[p.id]; cerrar(); render(); await guardar("Producto restablecido");
      });
      const borrar = $("#b-borrar", h);
      if (borrar) borrar.addEventListener("click", async () => {
        if (!confirm(`¿Eliminar “${p.nombre}”? ${p._base ? "Podrás restaurarlo desde el filtro Eliminados." : "No se puede deshacer."}`)) return;
        if (p._base) setProd(p.id, { eliminado: true }); else D.nuevos = D.nuevos.filter((x) => x.id !== p.id);
        cerrar(); render(); await guardar("Producto eliminado");
      });
    });
  }

  /* ---------- Registrar o editar una venta ---------- */
  function hojaVenta(id) {
    const v = id ? ventas.find((x) => x.id === id) : null;
    const items = v ? v.items.map((i) => ({ ...i })) : [{ id: "", nombre: "", cant: 1, precio: 0 }];
    const prods = lista().filter((p) => !p.eliminado).sort((a, b) => a.nombre.localeCompare(b.nombre));
    const opciones = (sel) => `<option value="">Elegir producto…</option>` + ["computo", "marmol"].map((ln) =>
      `<optgroup label="${ln === "computo" ? "Cómputo" : "Mármol"}">${prods.filter((p) => p.linea === ln).map((p) => `<option value="${esc(p.id)}" ${p.id === sel ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</optgroup>`).join("");

    hoja(v ? "Editar venta" : "Registrar venta", `
      <form id="f-venta">
        <div class="lineas-venta" id="lineas"></div>
        <button class="btn chico" type="button" id="b-otra">+ Otro producto</button>
        <p style="font-size:1.4rem;font-weight:800;font-stretch:112%">Total: <span id="t-venta"></span></p>
        <div class="fila2">
          <label class="campo">Pago<select name="pago">${PAGOS.map((x) => `<option ${v && v.pago === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
          <label class="campo">Fecha y hora<input name="fecha" type="datetime-local" value="${aLocal(v ? v.fecha : Date.now())}" required></label>
        </div>
        <label class="campo">Nota (cliente, observación)<input name="nota" value="${esc(v ? v.nota : "")}" maxlength="120"></label>
        ${v ? "" : `<div class="chk"><span>Descontar del stock<small>Solo productos con stock controlado</small></span><label class="sw"><input type="checkbox" name="descontar" checked><i></i></label></div>`}
        <p class="error" id="e-venta"></p>
        <button class="btn fuerte ancho" type="submit">Guardar venta</button>
        ${v ? '<button class="btn peligro ancho" type="button" id="b-borrar-v">Eliminar venta</button>' : ""}
      </form>`, (h, cerrar) => {
      const pintar = () => {
        $("#lineas", h).innerHTML = items.map((it, i) => `
          <div class="linea-venta" data-i="${i}">
            <label class="campo">Producto<select data-c="id">${opciones(it.id)}${it.id && !prods.some((p) => p.id === it.id) ? `<option value="${esc(it.id)}" selected>${esc(it.nombre)}</option>` : ""}</select></label>
            <label class="campo">Cant.<input data-c="cant" type="number" step="any" min="0" inputmode="decimal" value="${it.cant}"></label>
            <label class="campo">Precio<input data-c="precio" type="number" step="0.01" min="0" inputmode="decimal" value="${it.precio}"></label>
            <button type="button" data-quitar="${i}" aria-label="Quitar" ${items.length === 1 ? "disabled" : ""}>✕</button>
          </div>`).join("");
        total();
      };
      const total = () => { $("#t-venta", h).textContent = money(red(items.reduce((s, i) => s + (i.cant || 0) * (i.precio || 0), 0))); };
      pintar();
      $("#lineas", h).addEventListener("change", (e) => {
        const fila = e.target.closest("[data-i]"); if (!fila) return;
        const it = items[fila.dataset.i], c = e.target.dataset.c;
        if (c === "id") {
          const p = buscarP(e.target.value);
          it.id = e.target.value; it.nombre = p ? p.nombre : "";
          if (p) { it.precio = precioVenta(p); $("[data-c=precio]", fila).value = it.precio; }
        } else it[c] = num(e.target.value) || 0;
        total();
      });
      $("#lineas", h).addEventListener("input", (e) => { const fila = e.target.closest("[data-i]"); if (fila && e.target.dataset.c !== "id") { items[fila.dataset.i][e.target.dataset.c] = num(e.target.value) || 0; total(); } });
      $("#lineas", h).addEventListener("click", (e) => { const q = e.target.closest("[data-quitar]"); if (q && items.length > 1) { items.splice(Number(q.dataset.quitar), 1); pintar(); } });
      $("#b-otra", h).addEventListener("click", () => { items.push({ id: "", nombre: "", cant: 1, precio: 0 }); pintar(); });
      $("#f-venta", h).addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const validos = items.filter((i) => i.id && i.cant > 0);
        if (!validos.length) { $("#e-venta", h).textContent = "Elige al menos un producto y su cantidad."; return; }
        const nueva = {
          fecha: new Date(f.fecha.value).getTime() || Date.now(), pago: f.pago.value, nota: f.nota.value.trim(),
          items: validos.map((i) => ({ id: i.id, nombre: i.nombre, cant: red(i.cant), precio: red(i.precio) })),
          total: red(validos.reduce((s, i) => s + i.cant * i.precio, 0)),
          descontado: v ? !!v.descontado : f.descontar.checked
        };
        try {
          if (v) await DB.setVenta(v.id, nueva); else await DB.addVenta(nueva);
          if (v && v.descontado) ajustarStock(v.items, +1);
          if (nueva.descontado) ajustarStock(nueva.items, -1);
          cerrar(); render(); await guardar("Venta guardada");
        } catch (er) { console.error(er); avisar("No se pudo guardar la venta.", true); }
      });
      const b = $("#b-borrar-v", h);
      if (b) b.addEventListener("click", async () => {
        if (!confirm("¿Eliminar esta venta?" + (v.descontado ? " El stock vuelve a sumarse." : ""))) return;
        try {
          await DB.delVenta(v.id);
          if (v.descontado) ajustarStock(v.items, +1);
          cerrar(); render(); await guardar("Venta eliminada");
        } catch (er) { avisar("No se pudo eliminar.", true); }
      });
    });
  }

  /* ---------- Herramientas ---------- */
  function hojaPrecios() {
    const grupos = [...new Set(lista().filter((p) => !p.eliminado).map((p) => p.grupo))].sort();
    hoja("Subir o bajar precios", `
      <form id="f-precios">
        <label class="campo">¿A cuáles?<select name="ambito"><option value="todos">Todos los productos</option><option value="l:computo">Todo cómputo</option><option value="l:marmol">Todo mármol</option>${grupos.map((g) => `<option value="g:${esc(g)}">Grupo: ${esc(g)}</option>`).join("")}</select></label>
        <label class="campo">Porcentaje (usa − para bajar)<input name="pct" type="number" step="0.1" inputmode="decimal" placeholder="Ej.: 5 o -10" required></label>
        <p class="nota" id="vista-precios">Elige el porcentaje para ver cuántos productos cambian.</p>
        <button class="btn fuerte ancho" type="submit">Aplicar</button>
      </form>`, (h, cerrar) => {
      const f = $("#f-precios", h);
      const afectados = () => lista().filter((p) => !p.eliminado && (f.ambito.value === "todos" || (f.ambito.value.startsWith("l:") ? p.linea === f.ambito.value.slice(2) : p.grupo === f.ambito.value.slice(2))));
      const previo = () => { const n = afectados().length, pct = num(f.pct.value); $("#vista-precios", h).textContent = Number.isNaN(pct) ? "Elige el porcentaje para ver cuántos productos cambian." : `Cambiarán ${n} productos (${pct > 0 ? "+" : ""}${pct}%).`; };
      f.addEventListener("input", previo);
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pct = num(f.pct.value);
        if (Number.isNaN(pct) || pct <= -100) return;
        const l = afectados();
        if (!confirm(`¿Cambiar el precio de ${l.length} productos en ${pct}%?`)) return;
        l.forEach((p) => setProd(p.id, { precio: red(p.precio * (1 + pct / 100)), oferta: p.oferta ? red(p.oferta * (1 + pct / 100)) : undefined }));
        cerrar(); render(); await guardar("Precios actualizados");
      });
    });
  }

  const trabajosActuales = () => D.trabajos || BASE_TRABAJOS.map((t) => ({ ...t, activo: true }));
  function hojaTrabajos() {
    const cierra = hoja("Trabajos a medida (mármol)", "", (h) => pintarT(h));
    function pintarT(h) {
      const l = trabajosActuales();
      $(".cuerpo", h).innerHTML = `
        <p class="nota">Son los trabajos que se cotizan por WhatsApp (lobos, mesas, lápidas…). Apaga uno para ocultarlo.</p>
        ${l.map((t, i) => `<div class="item-lista"><img src="${esc(t.imagen)}" alt=""><button type="button" class="t" data-ed="${i}">${esc(t.nombre)}<small>Tocar para editar</small></button><label class="sw"><input type="checkbox" data-on="${i}" ${t.activo !== false ? "checked" : ""}><i></i></label></div>`).join("")}
        <button class="btn fuerte ancho" type="button" data-nuevo-t>+ Nuevo trabajo</button>`;
      $(".cuerpo", h).onclick = (e) => {
        if (e.target.closest("[data-nuevo-t]")) editarT(-1, () => pintarT(h));
        const ed = e.target.closest("[data-ed]"); if (ed) editarT(Number(ed.dataset.ed), () => pintarT(h));
      };
      $(".cuerpo", h).onchange = async (e) => {
        if (e.target.dataset.on === undefined) return;
        const l2 = trabajosActuales(); l2[e.target.dataset.on].activo = e.target.checked; D.trabajos = l2; await guardar("Guardado");
      };
    }
    return cierra;
  }
  function editarT(i, listo) {
    const l = trabajosActuales();
    const t = i >= 0 ? l[i] : { nombre: "", descripcion: "", imagen: "img/icono.svg", activo: true };
    let foto = t.imagen;
    hoja(i >= 0 ? "Editar trabajo" : "Nuevo trabajo", `
      <form id="f-trab">
        <div class="foto-edit"><img id="prev-t" src="${esc(foto)}" alt=""><button class="btn chico" type="button" id="b-foto-t">Cambiar foto</button></div>
        <label class="campo">Nombre<input name="nombre" value="${esc(t.nombre)}" required></label>
        <label class="campo">Descripción<textarea name="descripcion">${esc(t.descripcion)}</textarea></label>
        <button class="btn fuerte ancho" type="submit">Guardar</button>
        ${i >= 0 ? '<button class="btn peligro ancho" type="button" id="b-del-t">Eliminar</button>' : ""}
      </form>`, (h, cerrar) => {
      $("#b-foto-t", h).onclick = () => {
        const inp = Object.assign(document.createElement("input"), { type: "file", accept: "image/*" });
        inp.onchange = async () => { if (!inp.files[0]) return; try { foto = await subirFoto(inp.files[0]); $("#prev-t", h).src = foto; } catch (e) { errorFoto(e); } };
        inp.click();
      };
      $("#f-trab", h).onsubmit = async (e) => {
        e.preventDefault();
        const n = { nombre: e.target.nombre.value.trim(), descripcion: e.target.descripcion.value.trim(), imagen: foto, activo: t.activo !== false };
        if (i >= 0) l[i] = n; else l.push(n);
        D.trabajos = l; cerrar(); listo(); await guardar("Trabajo guardado");
      };
      const d = $("#b-del-t", h);
      if (d) d.onclick = async () => { if (!confirm("¿Eliminar este trabajo?")) return; l.splice(i, 1); D.trabajos = l; cerrar(); listo(); await guardar("Trabajo eliminado"); };
    });
  }

  function descargar(nombre, texto, tipo) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([texto], { type: tipo })), download: nombre });
    document.body.append(a); a.click(); a.remove();
  }
  const csv = (filas) => "\ufeff" + filas.map((f) => f.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");

  /* ---------- Eventos ---------- */
  const app = document.getElementById("app");

  app.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-tab],[data-chip],[data-rango],[data-act],[data-color]");
    if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; try { localStorage.setItem("panel_tab", tab); } catch {} window.scrollTo(0, 0); render(); return; }
    if (t.dataset.chip) { filtro = t.dataset.chip; $$("[data-chip]").forEach((b) => b.setAttribute("aria-pressed", b === t)); $("#lista").innerHTML = htmlLista(); return; }
    if (t.dataset.rango) { rango = t.dataset.rango; render(); return; }
    if (t.dataset.color) { D.tema.acento = t.dataset.color; render(); await guardar("Color guardado"); return; }
    const id = t.dataset.id;
    switch (t.dataset.act) {
      case "editar": hojaProducto(id); break;
      case "nuevo": hojaProducto(); break;
      case "venta": hojaVenta(); break;
      case "editarventa": hojaVenta(id); break;
      case "ver-filtro": tab = "productos"; filtro = t.dataset.f; render(); break;
      case "menos": case "mas": {
        const p = buscarP(id); if (!p) break;
        const actual = typeof p.stock === "number" ? p.stock : 0;
        if (t.dataset.act === "menos" && typeof p.stock !== "number") break;
        setProd(id, { stock: Math.max(0, actual + (t.dataset.act === "mas" ? 1 : -1)) });
        const f = t.closest(".prod"); const q = buscarP(id);
        $("input[data-act=stock]", f).value = q.stock;
        guardarPronto(); refrescarInsignias(id);
        break;
      }
      case "restaurar": setProd(id, { eliminado: undefined }); render(); await guardar("Producto restaurado"); break;
      case "logo": {
        const inp = Object.assign(document.createElement("input"), { type: "file", accept: "image/*" });
        inp.onchange = async () => {
          if (!inp.files[0]) return;
          try { D.empresa.logo = await subirFoto(inp.files[0], { max: 256, png: true }); render(); await guardar("Logo guardado"); } catch (er) { errorFoto(er); }
        };
        inp.click(); break;
      }
      case "logo-quitar": delete D.empresa.logo; render(); await guardar("Logo quitado"); break;
      case "precios": hojaPrecios(); break;
      case "trabajos": hojaTrabajos(); break;
      case "csv-prod":
        descargar("productos.csv", csv([["Nombre", "Línea", "Grupo", "Precio", "Oferta", "Stock", "Unidad", "Visible"], ...lista().filter((p) => !p.eliminado).map((p) => [p.nombre, p.linea, p.grupo, p.precio, p.oferta || "", p.stock ?? "", p.unidad, activo(p) ? "Sí" : "No"])]), "text/csv"); break;
      case "csv-ventas":
        descargar("ventas.csv", csv([["Fecha", "Hora", "Productos", "Total", "Pago", "Nota"], ...ventas.map((v) => [new Date(v.fecha).toLocaleDateString("es-PE"), horaCorta(v.fecha), v.items.map((i) => `${i.cant}x ${i.nombre} (${i.precio})`).join("; "), v.total, v.pago, v.nota || ""])]), "text/csv"); break;
      case "backup":
        descargar(`copia-tienda-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ datos: D, ventas }, null, 1), "application/json"); break;
      case "restaurar-copia": {
        const inp = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
        inp.onchange = async () => {
          try {
            const j = JSON.parse(await inp.files[0].text());
            if (!j.datos || !confirm("Esto reemplaza tus productos y ajustes actuales por los de la copia. ¿Continuar?")) return;
            D = normalizar(j.datos); render(); await guardar("Copia restaurada");
          } catch { avisar("Ese archivo no es una copia válida.", true); }
        };
        inp.click(); break;
      }
      case "instalar": if (instalar) { instalar.prompt(); instalar = null; render(); } break;
      case "salir": await DB.logout(); break;
    }
  });

  function refrescarInsignias(id) {
    const f = $(`.prod[data-id="${CSS.escape(id)}"]`); const p = buscarP(id);
    if (f && f.contains(document.activeElement)) document.activeElement.blur();
    if (f && f.isConnected && p) { const nuevo = document.createElement("div"); nuevo.innerHTML = fila(p); f.replaceWith(nuevo.firstElementChild); }
  }

  app.addEventListener("change", async (e) => {
    const t = e.target, id = t.dataset.id;
    if (t.dataset.act === "abierto") { D.empresa.abierto = t.checked; render(); await guardar(t.checked ? "Tienda abierta" : "Tienda cerrada"); }
    else if (t.dataset.act === "toggle") { setProd(id, { activo: t.checked ? undefined : false }); refrescarInsignias(id); await guardar(t.checked ? "Visible en la página" : "Oculto en la página"); }
    else if (t.dataset.act === "stock") {
      const v = t.value === "" ? undefined : Math.max(0, num(t.value));
      if (v !== undefined && Number.isNaN(v)) return;
      setProd(id, { stock: v }); refrescarInsignias(id); await guardar(v === undefined ? "Sin control de stock" : "Stock guardado");
    }
    else if (t.dataset.act === "color-libre") { D.tema.acento = t.value; render(); await guardar("Color guardado"); }
  });

  app.addEventListener("input", (e) => {
    if (e.target.id === "busca") { busca = e.target.value; $("#lista").innerHTML = htmlLista(); }
  });

  app.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === "form-login") {
      const er = $("#error-login"); er.textContent = "";
      try { await DB.login(f.correo.value.trim(), f.clave.value); }
      catch (x) { er.textContent = /network/i.test(x.code || x.message) ? "Sin internet." : "Correo o clave incorrectos."; }
      return;
    }
    const q = f.dataset.form;
    if (q === "empresa") { ["nombre", "direccion", "horario", "telefono", "whatsapp", "correo"].forEach((k) => { D.empresa[k] = f[k].value.trim(); }); D.empresa.whatsapp = D.empresa.whatsapp.replace(/\D/g, ""); render(); await guardar("Datos guardados"); }
    if (q === "aviso") { D.aviso = { activo: f.activo.checked, texto: f.texto.value.trim() }; await guardar("Aviso guardado"); }
    if (q === "stock") { D.umbral = Math.max(0, parseInt(f.umbral.value, 10) || 0); D.mostrarStock = f.mostrar.value; render(); await guardar("Guardado"); }
    if (q === "entregas") {
      ENTREGAS.forEach((z) => { D.entregas[z.id] = { precio: red(num(f["p_" + z.id].value) || 0), precioPesado: red(num(f["m_" + z.id].value) || 0) }; });
      await guardar("Tarifas guardadas");
    }
  });

  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); instalar = e; render(); });
  window.addEventListener("beforeunload", () => { if (sucio && temporizador) volcar(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && sucio && temporizador) volcar(); });

  /* ---------- Arranque ---------- */
  function suscribir() {
    desuscribir.forEach((f) => f && f()); desuscribir = [];
    desuscribir.push(DB.onDatos((o) => { if (sucio) return; D = normalizar(o); render(); }, (er) => console.error(er)));
    desuscribir.push(DB.onVentas((l) => { ventas = l; if (!hojasAbiertas) render(); }, () => avisar("Este correo no tiene permiso para ver las ventas.", true)));
  }

  (async () => {
    try { DB = await iniciarDB(); }
    catch (e) { app.innerHTML = '<p class="cargando">No se pudo conectar con Firebase. Revisa tu internet y el archivo js/nube-config.js.</p>'; return; }
    DB.onAuth((u) => {
      user = u; listo = true;
      if (u) suscribir(); else { desuscribir.forEach((f) => f && f()); desuscribir = []; }
      render();
    });
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  })();
})();
