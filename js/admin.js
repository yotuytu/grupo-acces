/* =====================================================================
   PANEL DE CONTROL (app instalable) · Grupo Acces
   Inicio · Productos (Cómputo / Mármol por categorías) · Ventas · Ajustes
   Guarda en Firebase (gratis). Sin Firebase configurado funciona en
   MODO DEMO: los cambios quedan solo en este navegador.
   ===================================================================== */
"use strict";
(() => {
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : NaN; };
  const red = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const money = (n) => "S/ " + Number(n || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const corto = (n) => (n >= 1000 ? "S/ " + (n / 1000).toLocaleString("es-PE", { maximumFractionDigits: 1 }) + " mil" : "S/ " + Math.round(n));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const live = !!(NUBE.firebase && NUBE.firebase.apiKey);
  const BASE = JSON.parse(JSON.stringify(PRODUCTOS));
  const BASE_TRABAJOS = JSON.parse(JSON.stringify(TRABAJOS));
  const PAGOS = ["Efectivo", "Yape", "Plin", "Transferencia", "Tarjeta", "Otro"];
  const COLOR_PAGO = { Efectivo: "#3dd39a", Yape: "#9b7bff", Plin: "#29b6f0", Transferencia: "#ffb224", Tarjeta: "#ff4893", Otro: "#9aa3b4" };
  const COLORES = ["#ffd000", "#ff9f1c", "#ff5a4f", "#ff4893", "#a3e635", "#2dd4bf", "#29b6f0", "#9b7bff"];
  const LINEAS = { computo: "Cómputo", marmol: "Mármol" };
  const CMYK = '<span class="punto-cmyk" aria-hidden="true"><i style="background:#29b6f0"></i><i style="background:#ff4893"></i><i style="background:#ffd000"></i><i style="background:#1c1c1c;outline:1px solid #555"></i></span>';

  /* ---------- Íconos ---------- */
  const I = {
    inicio: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    productos: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    ventas: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    ajustes: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    ver: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    luna: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
    flecha: '<path d="M6 9l6 6 6-6"/>',
    caja: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    tinta: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 01-12 0c0-3.5 3-7 6-11z"/>',
    piedra: '<path d="M4 18l3-9 6-4 7 5-2 8z"/><path d="M7 9l5 4 8-3M12 13l-1 5"/>',
    aviso: '<path d="M3 11l15-6v14L3 13z"/><path d="M7 13v4a2 2 0 004 0v-3"/>',
    porcentaje: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    tienda: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a3 3 0 01-5.3 1.9A3 3 0 0112 14a3 3 0 01-2.7-1.1A3 3 0 014 11z"/><path d="M5 13v7h14v-7"/>',
    logo: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    color: '<path d="M12 3a9 9 0 100 18c1.1 0 1.5-.9 1-1.8-.6-1-.1-2.2 1-2.2H17a4 4 0 004-4c0-5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    camion: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    descargar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    martillo: '<path d="M14 6l4 4-8 8-4-4z"/><path d="M15 3l6 6M3 21l4-4"/>',
    salir: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    movil: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
  };
  const ico = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- Tema claro / oscuro ---------- */
  let tema = leer("panel_tema", "auto");
  const temaReal = () => (tema === "auto" ? (matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro") : tema);
  function aplicarTema() {
    document.documentElement.dataset.tema = temaReal();
    const m = $('meta[name="theme-color"]');
    if (m) m.content = temaReal() === "claro" ? "#eceef2" : "#12151c";
  }
  aplicarTema();
  matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", () => { if (tema === "auto") aplicarTema(); });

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
  let tab = leer("panel_tab", "inicio");
  let seccion = leer("panel_seccion", "computo");
  let abiertas = new Set(leer("panel_abiertas", []));
  let filtro = "todos", busca = "", rango = "hoy", instalar = null;
  let temporizador = null, sucio = false, desuscribir = [], yaImpreso = false;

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
    const avisarCambio = () => oyentes.forEach((f) => f());
    window.addEventListener("storage", avisarCambio);
    const suscribir = (f) => { oyentes.add(f); f(); return () => oyentes.delete(f); };
    return {
      onAuth: (cb) => cb({ email: "demo" }),
      login: async () => {}, logout: async () => {},
      onDatos: (cb) => suscribir(() => cb(leer("nube", null))),
      saveDatos: async (o) => { poner("nube", o); avisarCambio(); },
      onVentas: (cb) => suscribir(() => cb(leer("ventas_demo", []).sort((a, b) => b.fecha - a.fecha))),
      addVenta: async (v) => { const l = leer("ventas_demo", []); l.push({ ...v, id: "v" + Date.now() + Math.random().toString(36).slice(2, 5) }); poner("ventas_demo", l); avisarCambio(); },
      setVenta: async (id, v) => { poner("ventas_demo", leer("ventas_demo", []).map((x) => (x.id === id ? { ...v, id } : x))); avisarCambio(); },
      delVenta: async (id) => { poner("ventas_demo", leer("ventas_demo", []).filter((x) => x.id !== id)); avisarCambio(); }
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
    return [...base, ...nuevos];
  }
  const activo = (p) => p.activo !== false;
  const agotado = (p) => typeof p.stock === "number" && p.stock <= 0;
  const poco = (p) => typeof p.stock === "number" && p.stock > 0 && p.stock <= D.umbral;
  const enOferta = (p) => p.oferta > 0 && p.oferta < p.precio;
  const sinPrecio = (p) => !(Number(p.precio) > 0);
  const precioVenta = (p) => (sinPrecio(p) ? 0 : enOferta(p) ? p.oferta : p.precio);
  const buscarP = (id) => lista().find((p) => p.id === id);
  const parche = (o, patch) => { for (const k in patch) { if (patch[k] === undefined) delete o[k]; else o[k] = patch[k]; } };
  function setProd(id, patch) {
    const n = D.nuevos.find((x) => x.id === id);
    if (n) { parche(n, patch); return; }
    const o = D.productos[id] || (D.productos[id] = {});
    parche(o, patch);
    if (!Object.keys(o).length) delete D.productos[id];
  }
  const vivos = () => lista().filter((p) => !p.eliminado);
  const deLinea = (ln) => vivos().filter((p) => p.linea === ln);
  const gruposDe = (ln) => [...new Set(lista().filter((p) => p.linea === ln).map((p) => p.grupo))];

  function pasaFiltro(p) {
    if (filtro === "eliminados") return !!p.eliminado;
    if (p.eliminado) return false;
    if (filtro === "agotados" && !agotado(p)) return false;
    if (filtro === "poco" && !poco(p)) return false;
    if (filtro === "inactivos" && activo(p)) return false;
    if (filtro === "ofertas" && !enOferta(p)) return false;
    const q = busca.trim().toLowerCase();
    return !q || `${p.nombre} ${p.grupo} ${p.id}`.toLowerCase().includes(q);
  }

  /* ---------- Trabajos a medida (mármol) ---------- */
  const trabajosActuales = () => D.trabajos || BASE_TRABAJOS.map((t) => ({ ...t, activo: true }));

  /* ---------- Ventas ---------- */
  const inicioDia = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  function ventasEn(r) {
    const a = new Date();
    const ini = r === "hoy" ? inicioDia(a)
      : r === "ayer" ? inicioDia(new Date(a.getFullYear(), a.getMonth(), a.getDate() - 1))
      : r === "semana" ? inicioDia(new Date(a.getFullYear(), a.getMonth(), a.getDate() - 6))
      : r === "mes" ? new Date(a.getFullYear(), a.getMonth(), 1).getTime() : 0;
    const fin = r === "ayer" ? inicioDia(a) : Infinity;
    return ventas.filter((v) => v.fecha >= ini && v.fecha < fin);
  }
  const suma = (l) => red(l.reduce((s, v) => s + (v.total || 0), 0));
  const fechaLarga = (ms) => new Date(ms).toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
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

  /* ---------- Fotos (se comprimen en el celular antes de guardarse) ---------- */
  function comprimir(file, max, q, transparente) {
    return new Promise((ok, no) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
        const x = c.getContext("2d");
        if (!transparente) { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
        x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob((b) => {
          if (b && b.type === "image/webp") return ok(b);
          c.toBlob((b2) => (b2 ? ok(b2) : no(new Error("img"))), transparente ? "image/png" : "image/jpeg", q);
        }, "image/webp", q);
      };
      img.onerror = () => no(new Error("img"));
      img.src = u;
    });
  }
  const KB_FOTO = 32, KB_LIMITE = 950;
  async function subirFoto(file, { max = 560, q = 0.72, transparente = false } = {}) {
    const blob = await comprimir(file, max, q, transparente);
    const c = NUBE.cloudinary || {};
    if (c.cloud && c.preset) {
      const fd = new FormData(); fd.append("file", blob); fd.append("upload_preset", c.preset);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`, { method: "POST", body: fd });
      if (!r.ok) throw new Error("cloudinary");
      return (await r.json()).secure_url;
    }
    const url = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(blob); });
    if ((JSON.stringify(D).length + url.length) / 1024 > KB_LIMITE) throw new Error("lleno");
    return url;
  }
  const errorFoto = (e) => avisar(e.message === "lleno" ? "Ya no hay espacio para más fotos. Mira Ajustes > Espacio para fotos." : "No se pudo subir la foto.", true);
  function elegirFoto(opciones, listo) {
    const inp = Object.assign(document.createElement("input"), { type: "file", accept: "image/*" });
    inp.onchange = async () => { if (!inp.files[0]) return; try { listo(await subirFoto(inp.files[0], opciones)); } catch (e) { errorFoto(e); listo(null); } };
    inp.click();
  }

  /* ======================================================================
     VISTAS
     ====================================================================== */
  const titulos = { inicio: "Inicio", productos: "Productos", ventas: "Ventas", ajustes: "Ajustes" };

  function render() {
    const app = $("#app");
    if (!listo) return;
    if (live && !user) { app.innerHTML = vistaLogin(); return; }
    const y = window.scrollY;
    const logo = D.empresa.logo;
    app.innerHTML = `
      <div class="app">
        <header class="top">
          <div class="marca ${logo ? "con-logo" : ""}"><img src="${esc(logo || "img/icono.svg")}" alt=""></div>
          <div><h1>${titulos[tab]}</h1><small>${esc(emp("nombre"))}</small></div>
          <span class="espacio"></span>
          <button class="icono-btn" type="button" data-act="tema" aria-label="${temaReal() === "claro" ? "Cambiar a tema oscuro" : "Cambiar a tema claro"}">${ico(temaReal() === "claro" ? "luna" : "sol")}</button>
          <a class="icono-btn" href="index.html" target="_blank" rel="noopener" aria-label="Ver mi página">${ico("ver")}</a>
        </header>
        <main class="vista" id="vista">${!live ? `<p class="demo">${ico("info")}<span><b>Modo demo.</b> Los cambios se guardan solo en este navegador.</span></p>` : ""}${vista()}</main>
      </div>
      ${tab === "ventas" ? `<button class="fab" type="button" data-act="venta">${ico("mas")} Registrar venta</button>` : ""}
      <nav class="nav" aria-label="Secciones"><div class="barra">${Object.keys(titulos).map((t) => `<button type="button" data-tab="${t}" aria-current="${tab === t}">${ico(t)}<span>${titulos[t]}</span></button>`).join("")}</div></nav>`;
    window.scrollTo(0, y);
    if (tab === "inicio") setTimeout(() => { yaImpreso = true; }, 800);
  }
  const vista = () => ({ inicio: vistaInicio, productos: vistaProductos, ventas: vistaVentas, ajustes: vistaAjustes }[tab]());

  function vistaLogin() {
    return `
      <div class="login">
        <div class="marca"><img src="img/icono.svg" alt="" width="68" height="68"></div>
        <div class="cmyk" aria-hidden="true"><i style="background:#29b6f0"></i><i style="background:#ff4893"></i><i style="background:#ffd000"></i><i style="background:var(--texto)"></i></div>
        <div><h1>Panel de tu tienda</h1><p class="nota" style="margin-top:.5rem">Entra con tu correo y tu clave para cambiar precios, stock y ventas.</p></div>
        <form id="form-login">
          <label class="campo">Correo<input name="correo" type="email" autocomplete="username" inputmode="email" required></label>
          <label class="campo">Clave<input name="clave" type="password" autocomplete="current-password" required></label>
          <p class="error" id="error-login"></p>
          <button class="btn fuerte ancho" type="submit">Entrar</button>
        </form>
      </div>`;
  }

  /* ---------- INICIO ---------- */
  function vistaInicio() {
    const abierto = D.empresa.abierto !== false;
    const hoy = ventasEn("hoy"), ayer = ventasEn("ayer"), mes = ventasEn("mes");
    const tHoy = suma(hoy), tAyer = suma(ayer);
    const todos = vivos().filter(activo);
    const ag = todos.filter(agotado), po = todos.filter(poco);
    const ahora = new Date();
    const saludo = ahora.getHours() < 12 ? "Buenos días" : ahora.getHours() < 19 ? "Buenas tardes" : "Buenas noches";

    // Semana
    const dias = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - i);
      const ini = d.getTime(), fin = ini + 864e5;
      dias.push({ d, total: suma(ventas.filter((v) => v.fecha >= ini && v.fecha < fin)), hoy: i === 0 });
    }
    const maxDia = Math.max(1, ...dias.map((x) => x.total));
    const tSemana = red(dias.reduce((s, x) => s + x.total, 0));

    // Más vendidos del mes
    const cuenta = {};
    mes.forEach((v) => (v.items || []).forEach((i) => { const c = cuenta[i.id] || (cuenta[i.id] = { id: i.id, nombre: i.nombre, cant: 0, total: 0 }); c.cant = red(c.cant + i.cant); c.total = red(c.total + i.cant * i.precio); }));
    const top = Object.values(cuenta).sort((a, b) => b.total - a.total).slice(0, 5);

    const comp = deLinea("computo"), marm = deLinea("marmol");
    const agComp = comp.filter((p) => activo(p) && agotado(p)).length, agMarm = marm.filter((p) => activo(p) && agotado(p)).length;
    const nTrab = trabajosActuales().filter((t) => t.activo !== false).length;

    const alerta = (p) => `
      <div class="fila-item">
        <img src="${esc(p.imagen)}" alt="">
        <button type="button" class="t" data-act="editar" data-id="${esc(p.id)}"><b>${esc(p.nombre)}</b><small class="${agotado(p) ? "mal" : "poco"}">${agotado(p) ? "Agotado" : `Quedan ${p.stock}`}</small></button>
        <div class="stepper"><button type="button" data-act="menos" data-id="${esc(p.id)}" aria-label="Quitar uno">−</button><input type="number" inputmode="numeric" min="0" step="any" data-act="stock" data-id="${esc(p.id)}" value="${p.stock}" aria-label="Stock de ${esc(p.nombre)}"><button type="button" data-act="mas" data-id="${esc(p.id)}" aria-label="Agregar uno">+</button></div>
      </div>`;

    return `
      <div class="inicio-grid">
        <div class="col-izq">
          <div class="estado ${abierto ? "" : "cerrado"}">
            <span class="luz"></span>
            <div class="txt"><b>${abierto ? "Abierto" : "Cerrado"}</b><span>${abierto ? "Tus clientes ven que estás atendiendo" : "Tu página avisa que estás cerrado"}</span></div>
            <label class="sw grande"><input type="checkbox" data-act="abierto" ${abierto ? "checked" : ""} aria-label="Tienda abierta"><i></i></label>
          </div>

          <div class="impresora">
            <button type="button" class="recibo ${yaImpreso ? "" : "imprime"}" data-tab="ventas" aria-label="Resumen del día. Toca para ver las ventas">
              <span class="cab"><b>${esc(emp("nombre"))}</b><span>${saludo} · ${esc(fechaLarga(Date.now()))}</span></span>
              <span class="corte"></span>
              <span class="fila total-fila"><span>Ventas de hoy</span><i></i><span class="total">${money(tHoy)}</span></span>
              <span class="fila"><span>N.º de ventas</span><i></i><span>${hoy.length}</span></span>
              <span class="fila"><span>Promedio por venta</span><i></i><span>${money(hoy.length ? tHoy / hoy.length : 0)}</span></span>
              <span class="fila"><span>Ayer</span><i></i><span>${money(tAyer)}</span></span>
              <span class="corte"></span>
              <span class="fila"><span>Este mes</span><i></i><span>${money(suma(mes))}</span></span>
              <span class="fila"><span>Productos agotados</span><i></i><span class="${ag.length ? "mal" : ""}">${ag.length}</span></span>
              <span class="fila"><span>Se están acabando</span><i></i><span>${po.length}</span></span>
              <span class="barras" aria-hidden="true"></span>
              <span class="aviso-pie">Toca el ticket para ver tus ventas</span>
            </button>
          </div>

          <div class="rapidos">
            <button class="rapido" type="button" data-act="venta"><span class="ic amarillo">${ico("ventas")}</span>Registrar venta</button>
            <button class="rapido" type="button" data-act="nuevo" data-linea="computo"><span class="ic cian">${ico("tinta")}</span>Añadir a cómputo</button>
            <button class="rapido" type="button" data-act="nuevo" data-linea="marmol"><span class="ic gris">${ico("piedra")}</span>Añadir a mármol</button>
            <button class="rapido" type="button" data-act="ir-aviso"><span class="ic magenta">${ico("aviso")}</span>Poner un aviso</button>
            <button class="rapido" type="button" data-act="precios"><span class="ic naranja">${ico("porcentaje")}</span>Cambiar precios</button>
            <a class="rapido" href="index.html" target="_blank" rel="noopener"><span class="ic verde">${ico("tienda")}</span>Ver mi página</a>
          </div>
        </div>

        <div class="col-der">
          <section class="card" aria-label="Ventas de la semana">
            <div class="titulo"><h2>Últimos 7 días</h2><button class="enlace" type="button" data-tab="ventas">Ver ventas</button></div>
            <div class="semana">${dias.map((x) => `<div class="col ${x.hoy ? "hoy" : ""}"><div class="barra-dia" style="height:${Math.max(3, (x.total / maxDia) * 100)}%">${x.total && (x.hoy || x.total === maxDia) ? `<span>${corto(x.total)}</span>` : ""}</div><small>${x.hoy ? "Hoy" : x.d.toLocaleDateString("es-PE", { weekday: "short" }).replace(".", "")}</small></div>`).join("")}</div>
            <div class="semana-pie"><span>En la semana: <b>${money(tSemana)}</b></span><span>Mejor día: <b>${tSemana ? dias.reduce((a, b) => (b.total > a.total ? b : a)).d.toLocaleDateString("es-PE", { weekday: "long" }) : "—"}</b></span></div>
          </section>

          <div class="lineas">
            <button type="button" class="linea-tile computo" data-act="ir-seccion" data-linea="computo">
              <span class="marca-color" aria-hidden="true"><i style="background:#29b6f0"></i><i style="background:#ff4893"></i><i style="background:#ffd000"></i></span>
              <span class="dentro"><b>Cómputo</b><span>${comp.length} productos</span>${agComp ? `<span class="alerta">${agComp} agotado${agComp > 1 ? "s" : ""}</span>` : ""}</span>
            </button>
            <button type="button" class="linea-tile marmol" data-act="ir-seccion" data-linea="marmol">
              <span class="dentro"><b>Mármol</b><span>${marm.length} piedras y ${nTrab} trabajos</span>${agMarm ? `<span class="alerta">${agMarm} agotado${agMarm > 1 ? "s" : ""}</span>` : ""}</span>
            </button>
          </div>

          ${ag.length || po.length ? `
          <section class="card" aria-label="Necesitan atención">
            <div class="titulo"><h2>Necesitan atención</h2>${ag.length + po.length > 6 ? `<button class="enlace" type="button" data-act="ver-filtro" data-f="${ag.length ? "agotados" : "poco"}">Ver todos</button>` : ""}</div>
            <div class="lista">${[...ag, ...po].slice(0, 6).map(alerta).join("")}</div>
          </section>` : `
          <section class="card"><div class="titulo"><h2>Inventario</h2></div><p class="nota">Todo en orden: ningún producto agotado ni por acabarse.</p></section>`}

          <section class="card" aria-label="Lo más vendido del mes">
            <div class="titulo"><h2>Lo más vendido del mes</h2></div>
            ${top.length ? `<ol class="lista">${top.map((t, i) => { const p = buscarP(t.id); return `<li class="fila-item"><span class="puesto">${i + 1}</span><img src="${esc(p ? p.imagen : "img/icono.svg")}" alt=""><span class="t"><b>${esc(t.nombre)}</b><small>${t.cant} vendido${t.cant === 1 ? "" : "s"}</small></span><span class="monto">${money(t.total)}</span></li>`; }).join("")}</ol>`
              : `<p class="nota">Cuando registres ventas, aquí verás tus productos estrella.</p>`}
          </section>

          ${instalar || esIOS() ? `<section class="card"><div class="card-tit">${ico("movil")} Instalar en tu celular</div><p class="nota">${instalar ? "Ponla en tu pantalla de inicio y ábrela como cualquier app." : "En iPhone: toca Compartir y luego “Añadir a pantalla de inicio”."}</p>${instalar ? '<button class="btn fuerte" data-act="instalar">Instalar app</button>' : ""}</section>` : ""}
        </div>
      </div>`;
  }
  const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !matchMedia("(display-mode: standalone)").matches;

  /* ---------- PRODUCTOS ---------- */
  const chips = [["todos", "Todos"], ["agotados", "Agotados"], ["poco", "Poco stock"], ["ofertas", "En oferta"], ["inactivos", "Ocultos"], ["eliminados", "Eliminados"]];

  function vistaProductos() {
    const nComp = deLinea("computo").length, nMarm = deLinea("marmol").length;
    return `
      <div class="vista-estrecha" style="display:grid;gap:1rem">
        <div class="secciones" role="group" aria-label="Elegir sección">
          <button type="button" class="computo" data-seccion="computo" aria-pressed="${seccion === "computo"}">${CMYK} Cómputo <em>${nComp}</em></button>
          <button type="button" class="marmol" data-seccion="marmol" aria-pressed="${seccion === "marmol"}"><span class="punto-veta" aria-hidden="true"></span> Mármol <em>${nMarm}</em></button>
        </div>
        <div id="seccion">${htmlSeccion()}</div>
      </div>`;
  }

  function htmlSeccion() {
    const ln = seccion;
    const prods = deLinea(ln);
    const grupos = gruposDe(ln);
    const nAg = prods.filter((p) => activo(p) && agotado(p)).length;
    const textoBanner = ln === "computo"
      ? `${prods.length} productos en ${grupos.length} categorías${nAg ? `. ${nAg} agotado${nAg > 1 ? "s" : ""}` : ""}`
      : `${prods.length} piedras en ${grupos.length} categorías y ${trabajosActuales().length} trabajos a medida`;
    return `
      <div class="${ln}-sec" style="display:grid;gap:1rem">
        <div class="banner ${ln}">
          <div><h2>${LINEAS[ln]}</h2><p>${textoBanner}</p></div>
          <button class="btn fuerte" type="button" data-act="nuevo" data-linea="${ln}">${ico("mas")} Añadir producto de ${LINEAS[ln].toLowerCase()}</button>
        </div>
        <div class="buscar"><input id="busca" type="search" placeholder="Buscar en ${LINEAS[ln].toLowerCase()}…" value="${esc(busca)}" autocomplete="off" aria-label="Buscar producto"></div>
        <div class="chips" role="group" aria-label="Filtrar">${chips.map(([k, t]) => `<button type="button" class="chip" data-chip="${k}" aria-pressed="${filtro === k}">${t}</button>`).join("")}</div>
        <div id="categorias" style="display:grid;gap:.7rem">${htmlCategorias()}</div>
      </div>`;
  }

  function htmlCategorias() {
    const ln = seccion;
    const filtrando = filtro !== "todos" || busca.trim();
    const todos = lista().filter((p) => p.linea === ln);
    const grupos = gruposDe(ln);
    let html = grupos.map((g) => {
      const delGrupo = todos.filter((p) => p.grupo === g);
      const visibles = delGrupo.filter(pasaFiltro);
      if (filtrando && !visibles.length) return "";
      const total = delGrupo.filter((p) => !p.eliminado).length;
      if (!filtrando && !total) return "";
      const nAg = delGrupo.filter((p) => !p.eliminado && activo(p) && agotado(p)).length;
      const clave = ln + "|" + g;
      const abierta = filtrando || abiertas.has(clave);
      return `
        <section class="categoria ${abierta ? "abierta" : ""}" data-cat="${esc(clave)}">
          <div class="cat-cab">
            <button type="button" class="abrir" data-act="cat" data-clave="${esc(clave)}" aria-expanded="${abierta}">
              ${ico("flecha")}<b>${esc(g)}</b><em>${filtrando ? visibles.length : total}</em>${nAg ? `<em class="alerta-cat">${nAg} agotado${nAg > 1 ? "s" : ""}</em>` : ""}
            </button>
            ${filtro === "eliminados" ? "" : `<button type="button" class="mas" data-act="nuevo" data-linea="${ln}" data-grupo="${esc(g)}" aria-label="Añadir producto a ${esc(g)}">${ico("mas")} Añadir</button>`}
          </div>
          ${abierta ? `<div class="cat-cuerpo">${(filtrando ? visibles : delGrupo.filter((p) => !p.eliminado)).map(fila).join("")}</div>` : ""}
        </section>`;
    }).join("");

    if (ln === "marmol" && (filtro === "todos" || filtro === "inactivos")) html += htmlTrabajos();
    if (!html.trim()) html = `<div class="vacio"><p>${busca.trim() ? `No hay productos que coincidan con “${esc(busca)}”.` : "No hay productos con este filtro."}</p><button class="btn chico" type="button" data-chip="todos">Ver todos</button></div>`;
    if (!filtrando) html += `<button type="button" class="nueva-cat" data-act="nueva-cat" data-linea="${ln}">${ico("mas")} Crear una categoría nueva</button>`;
    return html;
  }

  function htmlTrabajos() {
    const l = trabajosActuales();
    const q = busca.trim().toLowerCase();
    const items = l.map((t, i) => ({ t, i })).filter(({ t }) => (filtro !== "inactivos" || t.activo === false) && (!q || t.nombre.toLowerCase().includes(q)));
    if ((filtro !== "todos" || q) && !items.length) return "";
    const clave = "marmol|__trabajos";
    const abierta = filtro !== "todos" || !!q || abiertas.has(clave);
    return `
      <section class="categoria ${abierta ? "abierta" : ""}">
        <div class="cat-cab">
          <button type="button" class="abrir" data-act="cat" data-clave="${clave}" aria-expanded="${abierta}">${ico("flecha")}<b>Trabajos a medida</b><em>${items.length}</em></button>
          <button type="button" class="mas" data-act="trabajo" data-i="-1" aria-label="Añadir trabajo a medida">${ico("mas")} Añadir</button>
        </div>
        ${abierta ? `<div class="cat-cuerpo">${items.map(({ t, i }) => `
          <div class="prod ${t.activo === false ? "off" : ""}">
            <img class="foto" src="${esc(t.imagen)}" alt="" loading="lazy" style="object-fit:cover">
            <button type="button" class="info" data-act="trabajo" data-i="${i}"><b>${esc(t.nombre)}</b><span class="precio"><small>Se cotiza por WhatsApp</small></span>${t.activo === false ? '<span class="etiquetas"><span class="etiqueta gris">Oculto</span></span>' : ""}</button>
            <label class="sw"><input type="checkbox" data-act="trabajo-on" data-i="${i}" ${t.activo !== false ? "checked" : ""} aria-label="Mostrar ${esc(t.nombre)} en la página"><i></i></label>
          </div>`).join("")}</div>` : ""}
      </section>`;
  }

  function fila(p) {
    const et = [];
    if (p.eliminado) et.push('<span class="etiqueta gris">Eliminado</span>');
    else {
      if (!activo(p)) et.push('<span class="etiqueta gris">Oculto</span>');
      if (agotado(p)) et.push('<span class="etiqueta mal">Agotado</span>');
      else if (poco(p)) et.push('<span class="etiqueta poco">Poco stock</span>');
      if (enOferta(p)) et.push('<span class="etiqueta oferta">Oferta</span>');
      if (p.destacado) et.push('<span class="etiqueta ok">En portada</span>');
    }
    const m2 = p.unidad === "m²";
    const precio = sinPrecio(p) ? "A consultar" : enOferta(p) ? `<s>${money(p.precio)}</s>${money(p.oferta)}` : money(p.precio);
    return `
      <div class="prod ${activo(p) && !p.eliminado ? "" : "off"}" data-id="${esc(p.id)}">
        <img class="foto" src="${esc(p.imagen)}" alt="" loading="lazy" style="background:${esc(p.fondo || "#fff")}">
        <button type="button" class="info" data-act="editar" data-id="${esc(p.id)}"><b>${esc(p.nombre)}</b><span class="precio">${precio} ${sinPrecio(p) ? "" : `<small>${m2 ? "por m²" : esc(p.unidad)}</small>`}</span>${et.length ? `<span class="etiquetas">${et.join("")}</span>` : ""}</button>
        ${p.eliminado ? `<button class="btn chico" data-act="restaurar" data-id="${esc(p.id)}">Restaurar</button>` : `<label class="sw"><input type="checkbox" data-act="toggle" data-id="${esc(p.id)}" ${activo(p) ? "checked" : ""} aria-label="Mostrar ${esc(p.nombre)} en la página"><i></i></label>`}
        ${p.eliminado ? "" : `<div class="abajo"><span class="nota">${m2 ? "Stock (m²)" : "Stock"}</span>
          <div class="stepper"><button type="button" data-act="menos" data-id="${esc(p.id)}" aria-label="Quitar uno">−</button><input type="number" inputmode="numeric" min="0" step="any" data-act="stock" data-id="${esc(p.id)}" value="${typeof p.stock === "number" ? p.stock : ""}" placeholder="∞" aria-label="Stock de ${esc(p.nombre)}"><button type="button" data-act="mas" data-id="${esc(p.id)}" aria-label="Agregar uno">+</button></div></div>`}
      </div>`;
  }

  /* ---------- VENTAS ---------- */
  function vistaVentas() {
    const l = ventasEn(rango);
    const total = suma(l);
    const porPago = {};
    l.forEach((v) => { porPago[v.pago || "Otro"] = red((porPago[v.pago || "Otro"] || 0) + v.total); });
    const dias = {};
    l.forEach((v) => { const k = fechaLarga(v.fecha); (dias[k] = dias[k] || []).push(v); });
    return `
      <div class="vista-estrecha" style="display:grid;gap:1rem">
        <div class="chips" role="group" aria-label="Período">${[["hoy", "Hoy"], ["semana", "7 días"], ["mes", "Este mes"], ["todo", "Todo"]].map(([k, t]) => `<button type="button" class="chip" data-rango="${k}" aria-pressed="${rango === k}">${t}</button>`).join("")}</div>
        <section class="card">
          <div class="resumen-ventas"><div><b>${money(total)}</b><span class="nota">${l.length} ${l.length === 1 ? "venta" : "ventas"}</span></div><div><b>${money(l.length ? total / l.length : 0)}</b><span class="nota">promedio por venta</span></div></div>
          ${total ? `<div class="barra-pago">${Object.entries(porPago).map(([k, v]) => `<i style="width:${(v / total) * 100}%;background:${COLOR_PAGO[k] || "#9aa3b4"}"></i>`).join("")}</div>
          <div class="leyenda">${Object.entries(porPago).map(([k, v]) => `<span><s style="background:${COLOR_PAGO[k] || "#9aa3b4"}"></s>${esc(k)} <b>${money(v)}</b></span>`).join("")}</div>` : ""}
        </section>
        ${l.length ? Object.entries(dias).map(([d, vs]) => `<p class="dia"><span>${esc(d)}</span><span>${money(suma(vs))}</span></p>${vs.map(filaVenta).join("")}`).join("")
          : `<div class="vacio"><p>Aún no hay ventas en este período.</p><button class="btn fuerte" type="button" data-act="venta">${ico("mas")} Registrar una venta</button></div>`}
      </div>`;
  }
  const filaVenta = (v) => `
    <button type="button" class="venta" data-act="editarventa" data-id="${esc(v.id)}">
      <span class="l1"><span>${esc((v.items || []).map((i) => `${i.cant}× ${i.nombre}`).join(", ").slice(0, 90))}</span><span>${money(v.total)}</span></span>
      <span class="l2">${horaCorta(v.fecha)} · ${esc(v.pago || "Otro")}${v.nota ? " · " + esc(v.nota) : ""}</span>
    </button>`;

  /* ---------- AJUSTES ---------- */
  function vistaAjustes() {
    const kb = Math.round(JSON.stringify(D).length / 1024);
    const pct = Math.min(100, (kb / KB_LIMITE) * 100);
    const quedan = Math.max(0, Math.floor((KB_LIMITE - kb) / KB_FOTO));
    const nube = NUBE.cloudinary && NUBE.cloudinary.cloud;
    const t = D.tema.acento || "#ffd000";
    return `
      <div class="vista-estrecha" style="display:grid;gap:1rem">
      <form class="card" data-form="empresa">
        <div class="card-tit">${ico("tienda")} Datos de tu empresa</div>
        <label class="campo">Nombre<input name="nombre" value="${esc(emp("nombre"))}" required></label>
        <label class="campo">Dirección<input name="direccion" value="${esc(emp("direccion"))}"></label>
        <label class="campo">Horario<input name="horario" value="${esc(emp("horario"))}"></label>
        <div class="fila2"><label class="campo">Teléfono<input name="telefono" value="${esc(emp("telefono"))}" inputmode="tel"></label>
        <label class="campo">WhatsApp<input name="whatsapp" value="${esc(emp("whatsapp"))}" inputmode="numeric"></label></div>
        <label class="campo">Correo<input name="correo" type="email" value="${esc(emp("correo"))}"></label>
        <p class="nota">El WhatsApp va con código de país y sin espacios, por ejemplo 51954002901.</p>
        <button class="btn fuerte" type="submit">Guardar datos</button>
      </form>

      <section class="card">
        <div class="card-tit">${ico("logo")} Logo</div>
        <div class="foto-edit"><img src="${esc(D.empresa.logo || "img/icono.svg")}" alt="Logo actual">
          <div class="btns"><button class="btn chico" type="button" data-act="logo">Cambiar logo</button>${D.empresa.logo ? '<button class="btn chico peligro" type="button" data-act="logo-quitar">Quitar logo</button>' : ""}</div></div>
        <p class="nota">Sale arriba en tu página. Funciona mejor una imagen cuadrada o con fondo transparente.</p>
      </section>

      <section class="card">
        <div class="card-tit">${ico("color")} Colores</div>
        <p class="nota">Color principal de tu página</p>
        <div class="colores">${COLORES.map((c) => `<button type="button" data-color="${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${t.toLowerCase() === c}"></button>`).join("")}<input type="color" value="${t}" data-act="color-libre" aria-label="Elegir otro color"></div>
        <p class="nota">Aspecto de este panel</p>
        <div class="temas" role="group" aria-label="Aspecto del panel">${[["claro", "Claro"], ["oscuro", "Oscuro"], ["auto", "Automático"]].map(([k, n]) => `<button type="button" data-elegir-tema="${k}" aria-pressed="${tema === k}">${n}</button>`).join("")}</div>
      </section>

      <form class="card" data-form="aviso">
        <div class="card-tit">${ico("aviso")} Aviso en tu página</div>
        <div class="chk"><span>Mostrar el aviso arriba<small>Promociones, feriados, cambios de horario</small></span><label class="sw"><input type="checkbox" name="activo" ${D.aviso.activo ? "checked" : ""}><i></i></label></div>
        <label class="campo">Texto del aviso<textarea name="texto" id="texto-aviso" maxlength="160" placeholder="Ej.: Mañana feriado, atendemos hasta la 1 p. m.">${esc(D.aviso.texto)}</textarea></label>
        <button class="btn fuerte" type="submit">Guardar aviso</button>
      </form>

      <form class="card" data-form="stock">
        <div class="card-tit">${ico("caja")} Stock</div>
        <label class="campo">Avisarme cuando queden… o menos<input name="umbral" type="number" min="0" inputmode="numeric" value="${D.umbral}"></label>
        <label class="campo">En tu página, mostrar cuántos quedan
          <select name="mostrar"><option value="pocos" ${D.mostrarStock === "pocos" ? "selected" : ""}>Solo cuando queden pocos</option><option value="siempre" ${D.mostrarStock === "siempre" ? "selected" : ""}>Siempre</option><option value="nunca" ${D.mostrarStock === "nunca" ? "selected" : ""}>Nunca (solo “Agotado”)</option></select></label>
        <button class="btn fuerte" type="submit">Guardar</button>
      </form>

      <form class="card" data-form="entregas">
        <div class="card-tit">${ico("camion")} Tarifas de entrega</div>
        ${ENTREGAS.map((z) => { const o = D.entregas[z.id] || {}; return `
          <div class="chk" style="display:grid;gap:.5rem"><b>${esc(z.nombre)}</b>
            <div class="fila2"><label class="campo">Paquetes (S/)<input name="p_${z.id}" type="number" step="0.01" min="0" inputmode="decimal" value="${o.precio ?? z.precio}"></label>
            <label class="campo">Con mármol (S/)<input name="m_${z.id}" type="number" step="0.01" min="0" inputmode="decimal" value="${o.precioPesado ?? z.precioPesado}"></label></div></div>`; }).join("")}
        <button class="btn fuerte" type="submit">Guardar tarifas</button>
      </form>

      <section class="card">
        <div class="card-tit">${ico("martillo")} Herramientas</div>
        <div class="herramientas">
          <button class="herramienta" type="button" data-act="precios"><span class="ic naranja">${ico("porcentaje")}</span><span>Subir o bajar precios<small>Por porcentaje, a todo o a una categoría</small></span></button>
          <button class="herramienta" type="button" data-act="csv-prod"><span class="ic cian">${ico("descargar")}</span><span>Descargar productos<small>Archivo para Excel</small></span></button>
          <button class="herramienta" type="button" data-act="csv-ventas"><span class="ic verde">${ico("descargar")}</span><span>Descargar ventas<small>Archivo para Excel</small></span></button>
          <button class="herramienta" type="button" data-act="backup"><span class="ic gris">${ico("descargar")}</span><span>Guardar copia de seguridad<small>Todo tu panel en un archivo</small></span></button>
          <button class="herramienta" type="button" data-act="restaurar-copia"><span class="ic gris">${ico("subir")}</span><span>Restaurar una copia<small>Reemplaza lo actual por la copia</small></span></button>
        </div>
      </section>

      <section class="card">
        <div class="card-tit">${ico("logo")} Espacio para fotos nuevas</div>
        ${nube ? `<p class="nota">Tus fotos nuevas se guardan en Cloudinary, así que no ocupan este espacio.</p>` : `
        <div class="medidor ${pct > 85 ? "lleno" : pct > 60 ? "medio" : ""}"><i style="width:${Math.max(2, pct)}%"></i></div>
        <p><b>Te queda espacio para unas ${quedan} fotos más</b></p>
        <p class="nota">Usado: ${kb} KB de ${KB_LIMITE} KB. Las fotos de tus productos de siempre y tus ventas no cuentan. Solo cuentan las fotos que subes desde el panel (productos nuevos, logo y trabajos).</p>`}
      </section>

      <section class="card">
        <div class="card-tit">${ico("movil")} Aplicación</div>
        ${instalar ? '<button class="btn fuerte" type="button" data-act="instalar">Instalar en mi celular</button>' : '<p class="nota">Para instalarla: en Chrome toca ⋮ y “Instalar aplicación”. En iPhone: Compartir y “Añadir a pantalla de inicio”.</p>'}
        ${live ? `<p class="nota">Sesión iniciada como ${esc(user && user.email)}</p><button class="btn peligro" type="button" data-act="salir">${ico("salir")} Cerrar sesión</button>` : ""}
      </section>
      </div>`;
  }

  /* ======================================================================
     EDITORES
     ====================================================================== */
  function hojaProducto(id, preset = {}) {
    const existente = id ? buscarP(id) : null;
    const nuevo = !existente;
    const ln0 = existente ? existente.linea : (preset.linea || seccion);
    const p = existente || { id: "", nombre: "", linea: ln0, grupo: preset.grupo || "", precio: "", unidad: ln0 === "marmol" ? "pieza" : "unidad", descripcion: "", ficha: {}, imagen: "img/icono.svg", fondo: "#ffffff" };
    let foto = p.imagen;
    const controla = typeof p.stock === "number";
    const fichaTxt = Object.entries(p.ficha || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
    const unidades = (ln) => [...new Set((ln === "marmol" ? ["pieza", "m²", "unidad"] : ["unidad", "cartucho", "caja", "botella de 70 ml", "paquete"]).concat(lista().filter((x) => x.linea === ln).map((x) => x.unidad)))];
    const titulo = nuevo ? (preset.grupo ? `Nuevo producto en ${preset.grupo}` : preset.nuevaCat ? "Nueva categoría" : `Nuevo producto de ${LINEAS[ln0].toLowerCase()}`) : "Editar producto";

    hoja(titulo, `
      <form id="f-prod">
        <span class="pastilla ${ln0}" id="pastilla">${ln0 === "computo" ? CMYK : '<span class="punto-veta"></span>'} <span>${LINEAS[ln0]}</span></span>
        <div class="foto-edit"><img id="prev-foto" src="${esc(foto)}" alt="Foto del producto"><div class="btns"><button class="btn chico" type="button" id="b-foto">${nuevo ? "Subir foto" : "Cambiar foto"}</button><span class="nota" id="n-foto"></span></div></div>
        <label class="campo">Nombre del producto<input name="nombre" value="${esc(p.nombre)}" required maxlength="90"></label>
        <div class="fila2">
          <label class="campo">Sección<select name="linea" ${nuevo ? "" : "disabled"}><option value="computo" ${p.linea === "computo" ? "selected" : ""}>Cómputo</option><option value="marmol" ${p.linea === "marmol" ? "selected" : ""}>Mármol</option></select></label>
          <label class="campo">Categoría<input name="grupo" id="campo-grupo" list="l-grupos" value="${esc(p.grupo)}" placeholder="${ln0 === "marmol" ? "Blanca, Gris…" : "Tóner, Tinta…"}" required></label>
        </div>
        ${preset.nuevaCat ? '<p class="nota" style="margin-top:-.4rem">Escribe el nombre de la categoría nueva. Se crea al guardar este primer producto.</p>' : ""}
        <datalist id="l-grupos"></datalist>
        <div class="fila2">
          <label class="campo">Precio (S/)<input name="precio" type="number" step="0.01" min="0" inputmode="decimal" value="${p.precio ?? ""}" placeholder="A consultar"></label>
          <label class="campo">Precio de oferta<input name="oferta" type="number" step="0.01" min="0" inputmode="decimal" value="${p.oferta || ""}" placeholder="Opcional"></label>
        </div>
        <div class="fila2">
          <label class="campo">Stock (cuántos quedan)<input name="stock" type="number" step="any" min="0" inputmode="numeric" value="${controla ? p.stock : ""}" placeholder="Sin límite"></label>
          <label class="campo">Se vende por<input name="unidad" list="l-unidades" value="${esc(p.unidad)}"></label>
        </div>
        <datalist id="l-unidades"></datalist>
        <p class="nota" style="margin-top:-.4rem">Si dejas el precio vacío, en tu página sale “Precio a consultar” y el cliente te pide por WhatsApp. Deja el stock vacío si no quieres controlarlo; con 0 sale “Agotado”. “m²” activa la calculadora de medidas.</p>
        <label class="campo">Descripción<textarea name="descripcion">${esc(p.descripcion)}</textarea></label>
        <label class="campo">Detalles (uno por línea, así: Marca: Epson)<textarea name="ficha" placeholder="Marca: Epson&#10;Color: Negro">${esc(fichaTxt)}</textarea></label>
        <div class="chk"><span>Mostrar en la página<small>Apágalo para ocultarlo sin borrarlo</small></span><label class="sw"><input type="checkbox" name="activo" ${activo(p) ? "checked" : ""}><i></i></label></div>
        <div class="chk"><span>Destacado en la portada</span><label class="sw"><input type="checkbox" name="destacado" ${p.destacado ? "checked" : ""}><i></i></label></div>
        <div class="chk" id="chk-modelo"><span>Pedir modelo de impresora<small>Para tintas y tóner</small></span><label class="sw"><input type="checkbox" name="pideModelo" ${p.pideModelo ? "checked" : ""}><i></i></label></div>
        <p class="error" id="e-prod"></p>
        <button class="btn fuerte ancho" type="submit">${nuevo ? "Añadir producto" : "Guardar cambios"}</button>
        ${nuevo ? "" : `<div class="acciones">
          <a class="btn" href="producto.html?p=${encodeURIComponent(p.id)}" target="_blank" rel="noopener">Ver en la página</a>
          ${p._base && D.productos[p.id] ? '<button class="btn" type="button" id="b-reset">Volver al original</button>' : "<span></span>"}
        </div>
        <button class="btn peligro ancho" type="button" id="b-borrar">Eliminar producto</button>`}
      </form>`, (h, cerrar) => {
      const f = $("#f-prod", h);
      const actualizarLinea = () => {
        const ln = f.linea.value;
        $("#l-grupos", h).innerHTML = gruposDe(ln).map((g) => `<option value="${esc(g)}">`).join("");
        $("#l-unidades", h).innerHTML = unidades(ln).map((u) => `<option value="${esc(u)}">`).join("");
        $("#chk-modelo", h).hidden = ln === "marmol";
        const pa = $("#pastilla", h); pa.className = "pastilla " + ln; pa.innerHTML = `${ln === "computo" ? CMYK : '<span class="punto-veta"></span>'} <span>${LINEAS[ln]}</span>`;
      };
      actualizarLinea();
      f.linea.addEventListener("change", () => { if (nuevo && !f.unidad.value || ["unidad", "m²"].includes(f.unidad.value)) f.unidad.value = f.linea.value === "marmol" ? "pieza" : "unidad"; actualizarLinea(); });
      if (preset.nuevaCat) setTimeout(() => $("#campo-grupo", h).focus(), 250);
      else if (nuevo) setTimeout(() => f.nombre.focus(), 250);

      $("#b-foto", h).addEventListener("click", () => {
        $("#n-foto", h).textContent = "Subiendo…";
        elegirFoto({}, (url) => { if (url) { foto = url; $("#prev-foto", h).src = foto; $("#n-foto", h).textContent = "Foto lista"; } else $("#n-foto", h).textContent = ""; });
      });
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const v = (n) => f.elements[n];
        const nombre = v("nombre").value.trim(), precio = num(v("precio").value), grupo = v("grupo").value.trim();
        if (!nombre) { $("#e-prod", h).textContent = "Escribe el nombre."; return; }
        if (!grupo) { $("#e-prod", h).textContent = "Escribe la categoría."; return; }
        const consultar = v("precio").value === "";
        if (!consultar && !(precio >= 0)) { $("#e-prod", h).textContent = "Escribe un precio válido o déjalo vacío para “A consultar”."; return; }
        const oferta = consultar || v("oferta").value === "" ? undefined : num(v("oferta").value);
        if (oferta !== undefined && !(oferta >= 0 && oferta < precio)) { $("#e-prod", h).textContent = "La oferta debe ser menor que el precio."; return; }
        const stock = v("stock").value === "" ? undefined : Math.max(0, num(v("stock").value));
        if (stock !== undefined && Number.isNaN(stock)) { $("#e-prod", h).textContent = "El stock debe ser un número."; return; }
        const ficha = {};
        v("ficha").value.split("\n").forEach((l) => { const i = l.indexOf(":"); if (i > 0 && l.slice(i + 1).trim()) ficha[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
        const ln = nuevo ? v("linea").value : p.linea;
        const datos = {
          nombre, precio: consultar ? null : red(precio), oferta: oferta ? red(oferta) : undefined, stock, grupo,
          unidad: v("unidad").value.trim() || "unidad", descripcion: v("descripcion").value.trim(), ficha, imagen: foto,
          activo: v("activo").checked ? undefined : false, destacado: v("destacado").checked,
          pideModelo: ln === "computo" && v("pideModelo").checked ? true : undefined
        };
        if (nuevo) {
          const idN = nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + Math.random().toString(36).slice(2, 5);
          const o = { id: idN, linea: ln, fondo: "#ffffff" };
          parche(o, datos);
          D.nuevos.push(o);
          seccion = ln; poner("panel_seccion", seccion);
          abiertas.add(ln + "|" + grupo); poner("panel_abiertas", [...abiertas]);
        } else {
          const orig = BASE.find((x) => x.id === p.id);
          if (orig) for (const k in datos) { if (JSON.stringify(datos[k]) === JSON.stringify(orig[k])) datos[k] = undefined; }
          setProd(p.id, datos);
        }
        cerrar(); render();
        await guardar(nuevo ? "Producto añadido" : "Cambios guardados");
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

  function hojaVenta(id) {
    const v = id ? ventas.find((x) => x.id === id) : null;
    const items = v ? v.items.map((i) => ({ ...i })) : [{ id: "", nombre: "", cant: 1, precio: 0 }];
    const prods = vivos().sort((a, b) => a.nombre.localeCompare(b.nombre));
    const opciones = (sel) => `<option value="">Elegir producto…</option>` + ["computo", "marmol"].map((ln) =>
      `<optgroup label="${LINEAS[ln]}">${prods.filter((p) => p.linea === ln).map((p) => `<option value="${esc(p.id)}" ${p.id === sel ? "selected" : ""}>${esc(p.nombre)}</option>`).join("")}</optgroup>`).join("");

    hoja(v ? "Editar venta" : "Registrar venta", `
      <form id="f-venta">
        <div class="lineas-venta" id="lineas"></div>
        <button class="btn chico" type="button" id="b-otra">${ico("mas")} Otro producto</button>
        <p style="font-family:Ticket,monospace;font-size:1.5rem;font-weight:600">Total: <span id="t-venta"></span></p>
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
        const fl = e.target.closest("[data-i]"); if (!fl) return;
        const it = items[fl.dataset.i], c = e.target.dataset.c;
        if (c === "id") {
          const p = buscarP(e.target.value);
          it.id = e.target.value; it.nombre = p ? p.nombre : "";
          if (p) { it.precio = precioVenta(p); $("[data-c=precio]", fl).value = it.precio; }
        } else it[c] = num(e.target.value) || 0;
        total();
      });
      $("#lineas", h).addEventListener("input", (e) => { const fl = e.target.closest("[data-i]"); if (fl && e.target.dataset.c !== "id") { items[fl.dataset.i][e.target.dataset.c] = num(e.target.value) || 0; total(); } });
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

  function hojaPrecios() {
    const opc = ["computo", "marmol"].map((ln) => `<optgroup label="${LINEAS[ln]}"><option value="l:${ln}">Todo ${LINEAS[ln].toLowerCase()}</option>${gruposDe(ln).map((g) => `<option value="g:${esc(ln)}|${esc(g)}">${esc(g)}</option>`).join("")}</optgroup>`).join("");
    hoja("Subir o bajar precios", `
      <form id="f-precios">
        <label class="campo">¿A cuáles productos?<select name="ambito"><option value="todos">Todos los productos</option>${opc}</select></label>
        <label class="campo">Porcentaje (usa − para bajar)<input name="pct" type="number" step="0.1" inputmode="decimal" placeholder="Ej.: 5 o -10" required></label>
        <p class="nota" id="vista-precios">Escribe el porcentaje para ver cuántos productos cambian.</p>
        <button class="btn fuerte ancho" type="submit">Aplicar</button>
      </form>`, (h, cerrar) => {
      const f = $("#f-precios", h);
      const afectados = () => vivos().filter((p) => !sinPrecio(p)).filter((p) => {
        const a = f.ambito.value;
        if (a === "todos") return true;
        if (a.startsWith("l:")) return p.linea === a.slice(2);
        const [ln, g] = a.slice(2).split("|"); return p.linea === ln && p.grupo === g;
      });
      const previo = () => { const n = afectados().length, pct = num(f.pct.value); $("#vista-precios", h).textContent = f.pct.value === "" || Number.isNaN(pct) ? "Escribe el porcentaje para ver cuántos productos cambian." : `Cambiarán ${n} productos (${pct > 0 ? "+" : ""}${pct} %).`; };
      f.addEventListener("input", previo);
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const pct = num(f.pct.value);
        if (Number.isNaN(pct) || pct <= -100) return;
        const l = afectados();
        if (!confirm(`¿Cambiar el precio de ${l.length} productos en ${pct} %?`)) return;
        l.filter((p) => !sinPrecio(p)).forEach((p) => setProd(p.id, { precio: red(p.precio * (1 + pct / 100)), oferta: p.oferta ? red(p.oferta * (1 + pct / 100)) : undefined }));
        cerrar(); render(); await guardar("Precios actualizados");
      });
    });
  }

  function hojaTrabajo(i) {
    const l = trabajosActuales();
    const t = i >= 0 ? l[i] : { nombre: "", descripcion: "", imagen: "img/icono.svg", activo: true };
    let foto = t.imagen;
    hoja(i >= 0 ? "Editar trabajo a medida" : "Nuevo trabajo a medida", `
      <form id="f-trab">
        <span class="pastilla marmol"><span class="punto-veta"></span> Mármol · Trabajos a medida</span>
        <div class="foto-edit"><img id="prev-t" src="${esc(foto)}" alt="" style="object-fit:cover"><div class="btns"><button class="btn chico" type="button" id="b-foto-t">${i >= 0 ? "Cambiar foto" : "Subir foto"}</button><span class="nota" id="n-foto-t"></span></div></div>
        <label class="campo">Nombre<input name="nombre" value="${esc(t.nombre)}" required placeholder="Ej.: Mesa de centro"></label>
        <label class="campo">Descripción<textarea name="descripcion" placeholder="Materiales, medidas, modelos…">${esc(t.descripcion)}</textarea></label>
        <p class="nota">Estos trabajos no tienen precio fijo: en tu página salen con un botón para cotizar por WhatsApp.</p>
        <button class="btn fuerte ancho" type="submit">${i >= 0 ? "Guardar cambios" : "Añadir trabajo"}</button>
        ${i >= 0 ? '<button class="btn peligro ancho" type="button" id="b-del-t">Eliminar trabajo</button>' : ""}
      </form>`, (h, cerrar) => {
      $("#b-foto-t", h).onclick = () => { $("#n-foto-t", h).textContent = "Subiendo…"; elegirFoto({}, (url) => { if (url) { foto = url; $("#prev-t", h).src = foto; $("#n-foto-t", h).textContent = "Foto lista"; } else $("#n-foto-t", h).textContent = ""; }); };
      $("#f-trab", h).onsubmit = async (e) => {
        e.preventDefault();
        const nombre = e.target.nombre.value.trim(); if (!nombre) return;
        const n = { nombre, descripcion: e.target.descripcion.value.trim(), imagen: foto, activo: t.activo !== false };
        if (i >= 0) l[i] = n; else l.push(n);
        D.trabajos = l; abiertas.add("marmol|__trabajos"); poner("panel_abiertas", [...abiertas]);
        cerrar(); render(); await guardar(i >= 0 ? "Cambios guardados" : "Trabajo añadido");
      };
      const d = $("#b-del-t", h);
      if (d) d.onclick = async () => { if (!confirm(`¿Eliminar “${t.nombre}”?`)) return; l.splice(i, 1); D.trabajos = l; cerrar(); render(); await guardar("Trabajo eliminado"); };
    });
  }

  function descargar(nombre, texto, tipo) {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([texto], { type: tipo })), download: nombre });
    document.body.append(a); a.click(); a.remove();
  }
  const csv = (filas) => "\ufeff" + filas.map((f) => f.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");

  /* ======================================================================
     EVENTOS
     ====================================================================== */
  const app = document.getElementById("app");
  const pintarCategorias = () => { const c = $("#categorias"); if (c) c.innerHTML = htmlCategorias(); };

  function irA(nuevoTab) { tab = nuevoTab; poner("panel_tab", tab); window.scrollTo(0, 0); render(); }

  app.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-tab],[data-chip],[data-rango],[data-act],[data-color],[data-seccion],[data-elegir-tema]");
    if (!t || t.tagName === "INPUT") return;
    if (t.dataset.tab) { irA(t.dataset.tab); return; }
    if (t.dataset.seccion) { seccion = t.dataset.seccion; poner("panel_seccion", seccion); busca = ""; if (filtro === "eliminados") filtro = "todos"; render(); return; }
    if (t.dataset.chip) { filtro = t.dataset.chip; $$("[data-chip]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.chip === filtro)); pintarCategorias(); return; }
    if (t.dataset.rango) { rango = t.dataset.rango; render(); return; }
    if (t.dataset.color) { D.tema.acento = t.dataset.color; render(); await guardar("Color guardado"); return; }
    if (t.dataset.elegirTema) { tema = t.dataset.elegirTema; poner("panel_tema", tema); aplicarTema(); render(); return; }
    const id = t.dataset.id;
    switch (t.dataset.act) {
      case "tema": tema = temaReal() === "claro" ? "oscuro" : "claro"; poner("panel_tema", tema); aplicarTema(); render(); break;
      case "editar": hojaProducto(id); break;
      case "nuevo": hojaProducto(null, { linea: t.dataset.linea || seccion, grupo: t.dataset.grupo }); break;
      case "nueva-cat": hojaProducto(null, { linea: t.dataset.linea || seccion, nuevaCat: true }); break;
      case "cat": {
        const k = t.dataset.clave;
        if (abiertas.has(k)) abiertas.delete(k); else abiertas.add(k);
        poner("panel_abiertas", [...abiertas]);
        pintarCategorias(); break;
      }
      case "ir-seccion": seccion = t.dataset.linea; poner("panel_seccion", seccion); filtro = "todos"; busca = ""; irA("productos"); break;
      case "ver-filtro": { filtro = t.dataset.f; busca = ""; const prim = vivos().find((p) => activo(p) && (filtro === "agotados" ? agotado(p) : poco(p))); if (prim) { seccion = prim.linea; poner("panel_seccion", seccion); } irA("productos"); break; }
      case "ir-aviso": irA("ajustes"); setTimeout(() => { const a = $("#texto-aviso"); if (a) { a.scrollIntoView({ block: "center" }); a.focus(); } }, 50); break;
      case "venta": hojaVenta(); break;
      case "editarventa": hojaVenta(id); break;
      case "trabajo": hojaTrabajo(Number(t.dataset.i)); break;
      case "menos": case "mas": {
        const p = buscarP(id); if (!p) break;
        if (t.dataset.act === "menos" && typeof p.stock !== "number") break;
        const actual = typeof p.stock === "number" ? p.stock : 0;
        setProd(id, { stock: Math.max(0, actual + (t.dataset.act === "mas" ? 1 : -1)) });
        const caja = t.closest(".stepper"); const q = buscarP(id);
        if (caja) $("input", caja).value = q.stock;
        guardarPronto(); refrescarFila(id);
        break;
      }
      case "restaurar": setProd(id, { eliminado: undefined }); render(); await guardar("Producto restaurado"); break;
      case "logo":
        elegirFoto({ max: 256, transparente: true }, async (url) => { if (!url) return; D.empresa.logo = url; render(); await guardar("Logo guardado"); });
        break;
      case "logo-quitar": delete D.empresa.logo; render(); await guardar("Logo quitado"); break;
      case "precios": hojaPrecios(); break;
      case "csv-prod":
        descargar("productos.csv", csv([["Nombre", "Sección", "Categoría", "Precio", "Oferta", "Stock", "Unidad", "Visible"], ...vivos().map((p) => [p.nombre, LINEAS[p.linea], p.grupo, p.precio, p.oferta || "", p.stock ?? "", p.unidad, activo(p) ? "Sí" : "No"])]), "text/csv"); break;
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

  // Actualiza solo la fila tocada (sin redibujar toda la pantalla)
  function refrescarFila(id) {
    const p = buscarP(id); if (!p) return;
    $$(`.prod[data-id="${CSS.escape(id)}"]`).forEach((f) => {
      if (f.contains(document.activeElement)) document.activeElement.blur();
      if (!f.isConnected) return;
      const n = document.createElement("div"); n.innerHTML = fila(p); f.replaceWith(n.firstElementChild);
    });
    $$(`.fila-item .t[data-id="${CSS.escape(id)}"] small`).forEach((s) => { s.className = agotado(p) ? "mal" : poco(p) ? "poco" : ""; s.textContent = agotado(p) ? "Agotado" : typeof p.stock === "number" ? `Quedan ${p.stock}` : "Sin límite"; });
  }

  app.addEventListener("change", async (e) => {
    const t = e.target, id = t.dataset.id;
    if (t.dataset.act === "abierto") { D.empresa.abierto = t.checked; render(); await guardar(t.checked ? "Tienda abierta" : "Tienda cerrada"); }
    else if (t.dataset.act === "toggle") { setProd(id, { activo: t.checked ? undefined : false }); refrescarFila(id); await guardar(t.checked ? "Visible en tu página" : "Oculto en tu página"); }
    else if (t.dataset.act === "trabajo-on") { const l = trabajosActuales(); l[Number(t.dataset.i)].activo = t.checked; D.trabajos = l; pintarCategorias(); await guardar(t.checked ? "Visible en tu página" : "Oculto en tu página"); }
    else if (t.dataset.act === "stock") {
      const v = t.value === "" ? undefined : Math.max(0, num(t.value));
      if (v !== undefined && Number.isNaN(v)) return;
      setProd(id, { stock: v }); refrescarFila(id); await guardar(v === undefined ? "Sin control de stock" : "Stock guardado");
    }
    else if (t.dataset.act === "color-libre") { D.tema.acento = t.value; render(); await guardar("Color guardado"); }
  });

  app.addEventListener("input", (e) => {
    if (e.target.id === "busca") { busca = e.target.value; pintarCategorias(); }
  });

  app.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === "form-login") {
      const er = $("#error-login"); er.textContent = "";
      try { await DB.login(f.correo.value.trim(), f.clave.value); }
      catch (x) { er.textContent = /network/i.test(x.code || x.message) ? "No hay internet. Revisa tu conexión." : "Correo o clave incorrectos."; }
      return;
    }
    const q = f.dataset.form;
    if (q === "empresa") { ["nombre", "direccion", "horario", "telefono", "whatsapp", "correo"].forEach((k) => { D.empresa[k] = f[k].value.trim(); }); D.empresa.whatsapp = D.empresa.whatsapp.replace(/\D/g, ""); render(); await guardar("Datos guardados"); }
    if (q === "aviso") { D.aviso = { activo: f.activo.checked, texto: f.texto.value.trim() }; await guardar(f.activo.checked ? "Aviso publicado" : "Aviso guardado"); }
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
    desuscribir.push(DB.onDatos((o) => { if (sucio) return; D = normalizar(o); if (!hojasAbiertas) render(); }, (er) => console.error(er)));
    desuscribir.push(DB.onVentas((l) => { ventas = l; if (!hojasAbiertas) render(); }, () => avisar("Este correo no tiene permiso para ver las ventas.", true)));
  }

  (async () => {
    try { DB = await iniciarDB(); }
    catch (e) { app.innerHTML = '<p class="cargando">No se pudo conectar. Revisa tu internet y vuelve a abrir el panel.</p>'; return; }
    DB.onAuth((u) => {
      user = u; listo = true;
      if (u) suscribir(); else { desuscribir.forEach((f) => f && f()); desuscribir = []; }
      render();
    });
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  })();
})();
