/* =====================================================================
   CÓDIGO COMPARTIDO POR TODAS LAS PÁGINAS
   Carrito, precios, tarjetas de producto y ticket.
   ===================================================================== */

/* ---------- Atajos ---------- */
const $ = (selector, dentro = document) => dentro.querySelector(selector);
const $$ = (selector, dentro = document) => [...dentro.querySelectorAll(selector)];

// Evita que un texto escrito por el cliente se interprete como código HTML
const limpiar = (texto) => String(texto ?? "").replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
));

const redondear = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const dinero = (n) => `${EMPRESA.moneda} ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// Mantiene juntos el número y su medida: "80 mm" no se parte en dos líneas
const juntar = (texto) => texto.replace(/ (mm|m²|m)(?=$|[ <])/g, "\u00a0$1");
const buscarProducto = (id) => PRODUCTOS.find((p) => p.id === id);
// Productos sin precio (por ejemplo, la piedra de mármol) se piden por WhatsApp
const sinPrecio = (p) => !(Number(p.precio) > 0);
const conPrecio = (lista) => lista.filter((p) => !sinPrecio(p));
const precioDesde = (lista) => Math.min(...conPrecio(lista).map((p) => p.precio));

/* ---------- Guardar datos en el navegador ---------- */
const memoria = {
  leer(clave, porDefecto) {
    try { return JSON.parse(localStorage.getItem(clave)) ?? porDefecto; } catch { return porDefecto; }
  },
  guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* navegación privada */ }
  },
  borrar(clave) {
    try { localStorage.removeItem(clave); } catch { /* navegación privada */ }
  }
};

/* ---------- Carrito ----------
   Cada línea: { id, cantidad, nota }. La nota guarda el modelo de la
   impresora o las medidas del mármol, y separa líneas del mismo producto. */
const carrito = {
  lineas() {
    return memoria.leer("carrito", []).filter((l) => buscarProducto(l.id) && !buscarProducto(l.id).agotado && !sinPrecio(buscarProducto(l.id)) && l.cantidad > 0);
  },
  guardar(lineas) {
    memoria.guardar("carrito", lineas);
    pintarContador();
    document.dispatchEvent(new Event("carrito"));
  },
  agregar(id, cantidad = 1, nota = "") {
    const lineas = this.lineas();
    const igual = lineas.find((l) => l.id === id && l.nota === nota);
    if (igual) igual.cantidad = redondear(igual.cantidad + cantidad);
    else lineas.push({ id, cantidad: redondear(cantidad), nota });
    this.guardar(lineas);
  },
  cambiar(indice, cantidad) {
    const lineas = this.lineas();
    if (cantidad <= 0) lineas.splice(indice, 1);
    else lineas[indice].cantidad = redondear(cantidad);
    this.guardar(lineas);
  },
  vaciar() { this.guardar([]); }
};

const importe = (linea) => redondear(buscarProducto(linea.id).precio * linea.cantidad);
const subtotal = (lineas) => redondear(lineas.reduce((suma, l) => suma + importe(l), 0));
const llevaMarmol = (lineas) => lineas.some((l) => buscarProducto(l.id).linea === "marmol");
const costoEntrega = (entrega, lineas) => (llevaMarmol(lineas) ? entrega.precioPesado : entrega.precio);
const textoPrecioEntrega = (n) => (n === 0 ? "Gratis" : dinero(n));

/* ---------- Estado del producto: agotado, oferta, cuántos quedan (lo controla el panel) ---------- */
function estadoHtml(p) {
  const modo = window.NUBE_MOSTRAR || "pocos";
  const limite = window.NUBE_UMBRAL ?? 5;
  const hayStock = typeof p.stock === "number";
  if (p.agotado) return `<p class="estado agotado">Agotado por ahora</p>`;
  if (hayStock && p.unidad !== "m²" && modo !== "nunca" && (modo === "siempre" || p.stock <= limite)) {
    return `<p class="estado ${p.stock <= limite ? "poco" : "hay"}">${p.stock <= limite ? "Quedan" : "Disponibles:"} ${p.stock}</p>`;
  }
  if (p.precioAntes) return `<p class="estado oferta">Precio de oferta</p>`;
  return "";
}
const precioHtml = (p) => (sinPrecio(p) ? `<span class="a-consultar">Precio a consultar</span>` : `${p.precioAntes ? `<s class="precio-antes">${dinero(p.precioAntes)}</s>` : ""}${dinero(p.precio)}`);
const unidadHtml = (p) => (sinPrecio(p) ? "" : p.unidad === "m²" ? "por m²" : p.unidad === "pieza" ? "por pieza" : p.unidad);

/* ---------- Tarjeta de producto ---------- */
function tarjeta(p, clase = "") {
  const enlace = `producto.html?p=${p.id}`;
  const boton = p.agotado
    ? `<span class="boton boton-linea boton-agotado" aria-disabled="true">Agotado</span>`
    : p.opciones || sinPrecio(p)
      ? `<a class="boton boton-linea" href="${enlace}">${sinPrecio(p) ? "Ver y pedir" : "Elegir y pedir"}</a>`
    : p.unidad === "m²"
      ? `<a class="boton boton-linea" href="${enlace}">Poner medidas</a>`
      : p.pideModelo
        ? `<a class="boton boton-linea" href="${enlace}">Elegir modelo</a>`
        : `<button class="boton boton-linea" type="button" data-agregar="${p.id}">Agregar al pedido</button>`;
  return `
    <article class="tarjeta ${clase}${p.agotado ? " agotado" : ""}">
      <a class="tarjeta-foto" href="${enlace}" style="--fondo:${p.fondo}" tabindex="-1" aria-hidden="true">
        <img src="${p.imagen}" alt="" loading="lazy" width="900" height="900">
      </a>
      <div class="tarjeta-datos">
        <h3><a href="${enlace}">${p.nombre}</a></h3>
        ${p.lema ? `<p class="tarjeta-lema">${p.lema}</p>` : ""}
        <p class="precio">${precioHtml(p)} <span>${unidadHtml(p)}</span></p>
        ${estadoHtml(p)}
        ${boton}
      </div>
    </article>`;
}

/* ---------- Ticket: el resumen que se ve en Pedidos y en Pago ---------- */
function ticket({ lineas, entrega, codigo, pago }) {
  const sub = subtotal(lineas);
  const envio = entrega ? costoEntrega(entrega, lineas) : null;
  const filas = lineas.map((l) => {
    const p = buscarProducto(l.id);
    const cantidad = p.unidad === "m²" ? `${l.cantidad.toFixed(2)} m²` : l.cantidad;
    return `
      <li>
        <span>${juntar(p.nombre)}</span><b>${dinero(importe(l))}</b>
        <small>${cantidad} × ${dinero(p.precio)}${l.nota ? `<br>${juntar(limpiar(l.nota))}` : ""}</small>
      </li>`;
  }).join("");
  return `
    <p class="ticket-nombre">${EMPRESA.nombre}</p>
    ${codigo ? `<p class="ticket-codigo">Pedido<strong>${codigo}</strong></p>` : ""}
    <ul class="ticket-lineas">${filas}</ul>
    <dl class="ticket-sumas">
      <div><dt>Productos</dt><dd>${dinero(sub)}</dd></div>
      <div><dt>${entrega ? entrega.nombre : "Entrega"}</dt><dd>${envio === null ? "Por elegir" : textoPrecioEntrega(envio)}</dd></div>
      ${pago ? `<div><dt>Pago</dt><dd>${pago}</dd></div>` : ""}
      <div class="ticket-total"><dt>Total</dt><dd>${dinero(redondear(sub + (envio || 0)))}</dd></div>
    </dl>`;
}

/* ---------- Aviso al agregar ---------- */
let relojAviso;
function avisar(texto) {
  let aviso = $(".aviso");
  if (!aviso) {
    aviso = document.createElement("div");
    aviso.className = "aviso";
    aviso.setAttribute("role", "status");
    document.body.append(aviso);
  }
  aviso.innerHTML = `<span>${texto}</span><a href="pedidos.html">Ver mi pedido</a>`;
  requestAnimationFrame(() => aviso.classList.add("visible"));
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => aviso.classList.remove("visible"), 4500);
}

/* ---------- Encabezado y datos de la empresa ---------- */
function pintarContador() {
  const total = carrito.lineas().length;
  $$("[data-contador]").forEach((el) => { el.textContent = total; el.hidden = total === 0; });
}

function pintarEmpresa() {
  // <span data-empresa="direccion"></span> se llena con EMPRESA.direccion
  $$("[data-empresa]").forEach((el) => { el.textContent = EMPRESA[el.dataset.empresa]; });
  document.title = `${document.title} | ${EMPRESA.nombre}`;
  $$("[data-correo]").forEach((el) => { el.href = `mailto:${EMPRESA.correo}`; el.textContent = EMPRESA.correo; });
  $$("[data-whatsapp]").forEach((el) => { el.href = enlaceWhatsApp("Hola, quiero hacer una consulta."); });
  $$("[data-anio]").forEach((el) => { el.textContent = new Date().getFullYear(); });
}

// Sin número configurado, WhatsApp abre igual y deja elegir el contacto
const enlaceWhatsApp = (mensaje) => `https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(mensaje)}`;

/* ---------- Botones "Agregar al pedido" de las tarjetas ---------- */
document.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-agregar]");
  if (!boton) return;
  if (buscarProducto(boton.dataset.agregar).agotado || sinPrecio(buscarProducto(boton.dataset.agregar))) return;
  carrito.agregar(boton.dataset.agregar);
  avisar(`${buscarProducto(boton.dataset.agregar).nombre}: agregado`);
});

pintarEmpresa();
pintarContador();
