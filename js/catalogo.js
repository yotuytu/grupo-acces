/* =====================================================================
   PÁGINAS DE CÓMPUTO Y MÁRMOL: filtros y lista de productos
   La línea se lee de <body data-linea="computo"> o "marmol".
   ===================================================================== */

const linea = document.body.dataset.linea;
const productosDeLinea = PRODUCTOS.filter((p) => p.linea === linea);
const grupos = [...new Set(productosDeLinea.map((p) => p.grupo))];
const filtros = $("#filtros");
const lista = $("#lista");

filtros.innerHTML = ["Todos", ...grupos].map((g) => `<button type="button" data-grupo="${g}">${g}</button>`).join("");

function filtrar(grupo) {
  const visibles = productosDeLinea.filter((p) => grupo === "Todos" || p.grupo === grupo);
  $$("button", filtros).forEach((b) => b.setAttribute("aria-pressed", b.dataset.grupo === grupo));
  lista.innerHTML = visibles.map((p) => tarjeta(p)).join("");
}

filtros.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-grupo]");
  if (boton) filtrar(boton.dataset.grupo);
});
filtrar("Todos");

/* ---------- Solo en Mármol: trabajos a medida, con botón para cotizar ---------- */
const trabajos = $("#trabajos");
if (trabajos && typeof TRABAJOS !== "undefined") {
  trabajos.innerHTML = TRABAJOS.map((t) => `
    <article class="tarjeta">
      <div class="tarjeta-foto" style="--fondo:var(--piedra)">
        <img src="${t.imagen}" alt="${t.nombre}" loading="lazy" width="900" height="900">
      </div>
      <div class="tarjeta-datos">
        <h3>${t.nombre}</h3>
        <p class="nota">${t.descripcion}</p>
        <a class="boton boton-linea" href="${enlaceWhatsApp(`Hola, quiero cotizar este trabajo en mármol: ${t.nombre}.`)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a>
      </div>
    </article>`).join("");
}

/* ---------- Solo en Mármol: la piedra elegida cubre toda la cabecera ---------- */
const muestrario = $("#muestrario");
if (muestrario) {
  const piedras = productosDeLinea.filter((p) => p.textura);
  const fondo = $("#piedra-fondo");

  muestrario.innerHTML = piedras.map((p) => `
    <button type="button" data-piedra="${p.id}" style="background-image:url('${p.textura}')">
      <span class="solo-lector">${p.nombre}</span>
    </button>`).join("");

  function elegirPiedra(p) {
    fondo.style.backgroundImage = `url('${p.textura}')`;
    $("#piedra-nombre").textContent = p.nombre;
    $("#piedra-precio").textContent = sinPrecio(p) ? (p.lema || "Precio a consultar") : `${dinero(p.precio)} ${unidadHtml(p)}`;
    $("#piedra-enlace").href = `producto.html?p=${p.id}`;
    $$("button", muestrario).forEach((b) => b.setAttribute("aria-pressed", b.dataset.piedra === p.id));
  }
  muestrario.addEventListener("click", (e) => {
    const boton = e.target.closest("[data-piedra]");
    if (boton) elegirPiedra(buscarProducto(boton.dataset.piedra));
  });
  if (piedras.length) elegirPiedra(piedras[0]);
}
