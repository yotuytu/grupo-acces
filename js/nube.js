/* =====================================================================
   LO QUE CAMBIAS EN EL PANEL SE VE AQUÍ
   Se carga después de productos.js y antes de app.js. Aplica sobre
   PRODUCTOS, EMPRESA, ENTREGAS y TRABAJOS los cambios hechos en el panel:
   precios, ofertas, stock, activo/inactivo, productos nuevos o eliminados,
   abierto/cerrado, aviso, logo y color.
   ===================================================================== */
(function () {
  const CFG = typeof NUBE !== "undefined" ? NUBE : { firebase: {} };
  const f = CFG.firebase || {};
  const enLinea = !!f.apiKey;
  const CLAVE = enLinea ? "nube_cache" : "nube"; // en modo demo el panel escribe directo en "nube"

  const guardado = (() => { try { return localStorage.getItem(CLAVE); } catch { return null; } })();
  let datos = null;
  try { datos = guardado ? JSON.parse(guardado) : null; } catch { datos = null; }

  if (datos) aplicar(datos);
  if (enLinea) traer();

  /* ---------- Aplicar los cambios del panel ---------- */
  function aplicar(D) {
    try {
      const e = D.empresa || {};
      ["nombre", "direccion", "horario", "telefono", "correo", "whatsapp"].forEach((k) => { if (e[k]) EMPRESA[k] = e[k]; });

      ENTREGAS.forEach((z) => {
        const o = (D.entregas || {})[z.id];
        if (!o) return;
        if (typeof o.precio === "number") z.precio = o.precio;
        if (typeof o.precioPesado === "number") z.precioPesado = o.precioPesado;
      });

      window.NUBE_UMBRAL = typeof D.umbral === "number" ? D.umbral : 5;
      window.NUBE_MOSTRAR = D.mostrarStock || "pocos";

      const ov = D.productos || {};
      const nuevos = (D.nuevos || []).map((n) => Object.assign(
        { linea: "computo", grupo: "Otros", unidad: "unidad", fondo: "#ffffff", destacado: false, descripcion: "", ficha: {}, imagen: "img/icono.svg" }, n));
      const final = [];
      PRODUCTOS.filter((p) => !(ov[p.id] && ov[p.id].eliminado)).concat(nuevos).forEach((p) => {
        if (ov[p.id]) Object.assign(p, ov[p.id]);
        if (p.activo === false) return;
        if (typeof p.oferta === "number" && p.oferta > 0 && p.oferta < p.precio) { p.precioAntes = p.precio; p.precio = p.oferta; }
        p.agotado = typeof p.stock === "number" && p.stock <= 0;
        final.push(p);
      });
      PRODUCTOS.length = 0;
      PRODUCTOS.push(...final);

      if (Array.isArray(D.trabajos) && typeof TRABAJOS !== "undefined") {
        const activos = D.trabajos.filter((t) => t.activo !== false);
        TRABAJOS.length = 0;
        TRABAJOS.push(...activos);
      }

      const dom = () => pintar(D);
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", dom); else dom();
    } catch (err) {
      console.warn("No se pudieron aplicar los cambios del panel", err);
    }
  }

  /* ---------- Parte visual: color, logo y avisos ---------- */
  function pintar(D) {
    const e = D.empresa || {};
    const acento = (D.tema || {}).acento;
    if (acento && /^#[0-9a-f]{6}$/i.test(acento)) {
      const s = document.createElement("style");
      s.textContent = `:root{--amarillo:${acento}}`;
      document.head.append(s);
    }
    if (e.logo) {
      document.querySelectorAll(".logo svg").forEach((svg) => {
        const img = document.createElement("img");
        img.className = "logo-img"; img.alt = ""; img.src = e.logo;
        svg.replaceWith(img);
      });
    }
    const avisos = [];
    if (e.abierto === false) {
      avisos.push(`<div class="banner-nube cerrado" role="status"><b>Estamos cerrados ahora.</b> Puedes dejar tu pedido y te respondemos al abrir.${e.horario ? ` Horario: ${limpiarHtml(e.horario)}.` : ""}</div>`);
    }
    if (D.aviso && D.aviso.activo && D.aviso.texto) {
      avisos.push(`<div class="banner-nube aviso" role="status">${limpiarHtml(D.aviso.texto)}</div>`);
    }
    if (avisos.length) document.body.insertAdjacentHTML("afterbegin", avisos.join(""));
  }

  function limpiarHtml(t) {
    return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- Traer lo último de Firebase y recargar una vez si cambió ---------- */
  async function traer() {
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${f.projectId}/databases/(default)/documents/tienda/datos?key=${f.apiKey}`;
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) return;
      const j = await r.json();
      const texto = j.fields && j.fields.json && j.fields.json.stringValue;
      if (!texto || texto === guardado) return;
      localStorage.setItem(CLAVE, texto);
      const ultima = Number(sessionStorage.getItem("nube_recarga") || 0);
      if (Date.now() - ultima > 15000) {
        sessionStorage.setItem("nube_recarga", String(Date.now()));
        location.reload();
      }
    } catch (err) { /* sin internet: se queda con lo último guardado */ }
  }
})();
