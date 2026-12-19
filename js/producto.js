/* =====================================================================
   PÁGINA DE CADA PRODUCTO
   producto.html?p=toner-negro muestra el producto con id "toner-negro".
   ===================================================================== */

const producto = buscarProducto(new URLSearchParams(location.search).get("p"));
const ficha = $("#producto");

if (!producto) {
  ficha.innerHTML = `
    <div class="vacio">
      <h1>No encontramos ese producto</h1>
      <p>Puede que el enlace esté incompleto o que el producto ya no esté en el catálogo.</p>
      <p><a class="boton" href="computo.html">Ver cómputo</a> <a class="boton" href="marmol.html">Ver mármol</a></p>
    </div>`;
} else {
  const porMetro = producto.unidad === "m²";
  const esMarmol = producto.linea === "marmol";
  const tope = (!porMetro && typeof producto.stock === "number") ? Math.max(1, Math.min(999, producto.stock)) : 999;
  const tarifas = ENTREGAS.filter((e) => e.precio > 0).map((e) => (esMarmol ? e.precioPesado : e.precio));
  document.title = `${producto.nombre} | ${EMPRESA.nombre}`;

  ficha.innerHTML = `
    <div class="producto-foto" style="--fondo:${producto.fondo}">
      <img id="foto" src="${producto.imagen}" alt="${producto.nombre}" width="900" height="900">
      ${producto.textura ? `
        <div class="vistas">
          <button type="button" data-vista="pieza" aria-pressed="true">Pieza</button>
          <button type="button" data-vista="veta" aria-pressed="false">Ver la veta</button>
        </div>` : ""}
    </div>

    <div class="producto-datos">
      <p class="migas"><a href="${producto.linea}.html">${esMarmol ? "Mármol" : "Cómputo"}</a> / ${producto.grupo}</p>
      <h1>${producto.nombre}</h1>
      <p class="producto-precio">${precioHtml(producto)} <span>${porMetro ? "por m²" : producto.unidad}</span></p>
      ${estadoHtml(producto)}
      <p>${producto.descripcion}</p>

      <form id="compra" novalidate>
        ${producto.pideModelo ? `
          <label class="campo">Marca y modelo de tu impresora
            <input name="modelo" autocomplete="off" aria-describedby="error-modelo">
            <span class="error" id="error-modelo"></span>
          </label>` : ""}
        ${porMetro ? `
          <div class="medidas">
            <label class="campo">Largo (m)<input name="largo" type="number" inputmode="decimal" min="0.1" max="30" step="0.01" value="1.20"></label>
            <label class="campo">Ancho (m)<input name="ancho" type="number" inputmode="decimal" min="0.1" max="30" step="0.01" value="0.60"></label>
            <label class="campo">Piezas<input name="cantidad" type="number" inputmode="numeric" min="1" max="999" step="1" value="1"></label>
          </div>
          <span class="error" id="error-medidas"></span>` : `
          <label class="campo campo-corto">Cantidad<input name="cantidad" type="number" inputmode="numeric" min="1" max="999" step="1" value="1"></label>
          <span class="error" id="error-medidas"></span>`}
        <div class="compra-pie">
          <p class="compra-total" aria-live="polite"><span id="cuenta"></span><strong id="total"></strong></p>
          ${producto.agotado ? `<span class="boton boton-agotado" aria-disabled="true">Agotado por ahora</span>` : `<button class="boton boton-fuerte" type="submit">Agregar al pedido</button>`}
        </div>
      </form>

      <dl class="ficha">${Object.entries(producto.ficha).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <p class="nota">Recojo en tienda gratis. Entrega desde ${dinero(Math.min(...tarifas))}, según la distancia. <a href="pedidos.html#entrega">Ver tarifas</a></p>
    </div>`;

  /* ---------- Cuenta en vivo ---------- */
  const form = $("#compra");
  const numero = (campo) => Number(String(form[campo].value).replace(",", "."));

  function calcular() {
    const piezas = numero("cantidad");
    const entero = Number.isInteger(piezas) && piezas >= 1 && piezas <= tope;
    if (!porMetro) return { valido: entero, cantidad: piezas, nota: "" };
    const largo = numero("largo"), ancho = numero("ancho");
    const valido = entero && largo >= 0.1 && largo <= 30 && ancho >= 0.1 && ancho <= 30;
    return {
      valido,
      cantidad: Math.max(0.01, redondear(largo * ancho * piezas)),
      nota: `${piezas} ${piezas === 1 ? "pieza" : "piezas"} de ${largo.toFixed(2)} × ${ancho.toFixed(2)} m`
    };
  }

  function pintarCuenta() {
    const c = calcular();
    $("#cuenta").textContent = !c.valido ? "Total" : porMetro ? `${c.cantidad.toFixed(2)} m² en total` : "Total";
    $("#total").textContent = c.valido ? dinero(redondear(c.cantidad * producto.precio)) : "Revisa los datos";
    if (c.valido) $("#error-medidas").textContent = "";
  }

  form.addEventListener("input", pintarCuenta);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (producto.agotado) return;
    const c = calcular();
    if (!c.valido) {
      $("#error-medidas").textContent = porMetro
        ? "Escribe el largo y el ancho en metros (de 0.10 a 30) y un número entero de piezas."
        : `Escribe una cantidad entera, de 1 a ${tope}.`;
      return;
    }
    let nota = c.nota;
    if (producto.pideModelo) {
      const modelo = form.modelo.value.trim();
      $("#error-modelo").textContent = modelo ? "" : "Escribe el modelo para enviarte el que corresponde.";
      if (!modelo) { form.modelo.focus(); return; }
      nota = `Impresora: ${modelo}`;
    }
    carrito.agregar(producto.id, c.cantidad, nota);
    avisar(`${producto.nombre}: agregado`);
  });
  pintarCuenta();

  /* ---------- Pieza o veta de cerca ---------- */
  $$("[data-vista]").forEach((boton) => boton.addEventListener("click", () => {
    const veta = boton.dataset.vista === "veta";
    $("#foto").src = veta ? producto.textura : producto.imagen;
    $(".producto-foto").classList.toggle("con-veta", veta);
    $$("[data-vista]").forEach((b) => b.setAttribute("aria-pressed", b === boton));
  }));

  /* ---------- Otros productos de la misma línea ---------- */
  const otros = PRODUCTOS.filter((p) => p.linea === producto.linea && p.id !== producto.id);
  otros.sort((a, b) => (b.grupo === producto.grupo) - (a.grupo === producto.grupo));
  $("#relacionados").innerHTML = otros.slice(0, 4).map((p) => tarjeta(p)).join("");
  $("#otros").hidden = false;
}
