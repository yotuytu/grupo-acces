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
} else if (producto.opciones || sinPrecio(producto)) {
  paginaPiedra(producto);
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


/* =====================================================================
   PIEDRA DE MÁRMOL (y todo producto con opciones o sin precio)
   El cliente elige el acabado o el color, ve las fotos de esa opción,
   escribe su pedido y lo envía por WhatsApp. Si el producto ya tiene
   precio, también puede agregarlo al pedido.
   ===================================================================== */
function paginaPiedra(p) {
  const opciones = p.opciones || [];
  const elegido = Object.fromEntries(opciones.map((o) => [o.nombre, o.valores[0].valor]));
  const tienePrecio = !sinPrecio(p);
  const esMarmol = p.linea === "marmol";
  const tarifas = ENTREGAS.filter((e) => e.precio > 0).map((e) => (esMarmol ? e.precioPesado : e.precio));
  document.title = `${p.nombre} | ${EMPRESA.nombre}`;

  // Fotos según lo elegido (la primera opción con fotos manda)
  const fotosActuales = () => {
    for (const o of opciones) {
      const v = o.valores.find((x) => x.valor === elegido[o.nombre]);
      if (v && v.fotos && v.fotos.length) return v.fotos;
    }
    return [p.imagen];
  };
  const todasLasFotos = [...new Set(opciones.flatMap((o) => o.valores.flatMap((v) => v.fotos || [])))];

  ficha.innerHTML = `
    <div class="producto-foto galeria" style="--fondo:${p.fondo}">
      <img id="foto" src="${fotosActuales()[0]}" alt="${p.nombre}" width="1200" height="900">
      <p class="foto-etiqueta" id="foto-etiqueta"></p>
      <div class="miniaturas" id="miniaturas" role="group" aria-label="Fotos"></div>
    </div>

    <div class="producto-datos">
      <p class="migas"><a href="${p.linea}.html">${esMarmol ? "Mármol" : "Cómputo"}</a> / ${p.grupo}</p>
      <div class="titulo-producto">
        <h1>${p.nombre}</h1>
        ${p.lema ? `<p class="lema">${p.lema}</p>` : ""}
      </div>
      <p class="producto-precio">${precioHtml(p)} <span>${unidadHtml(p)}</span></p>
      ${estadoHtml(p)}
      ${p.medidas ? `<ul class="medidas-chips">${p.medidas.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join("")}</ul>` : ""}
      <p>${p.descripcion}</p>

      <form id="pedido-piedra" novalidate>
        ${opciones.map((o) => `
          <fieldset class="opcion">
            <legend>${o.nombre}: <b data-elegido="${o.nombre}">${elegido[o.nombre]}</b></legend>
            <div class="opcion-valores">
              ${o.valores.map((v, i) => `
                <label class="opcion-valor">
                  <input type="radio" name="op-${o.nombre}" value="${v.valor}" ${i === 0 ? "checked" : ""}>
                  ${v.fotos && v.fotos.length ? `<img src="${v.fotos[0]}" alt="" loading="lazy" width="160" height="120">` : ""}
                  <span><b>${v.valor}</b>${v.nota ? `<small>${v.nota}</small>` : ""}</span>
                </label>`).join("")}
            </div>
          </fieldset>`).join("")}

        <label class="campo campo-corto">Cantidad de piezas<input name="cantidad" type="number" inputmode="numeric" min="1" max="999" step="1" value="1"></label>
        <label class="campo">Cuéntanos tu pedido
          <textarea name="comentario" rows="4" maxlength="600" placeholder="Por ejemplo: necesito 10 piezas de unos 80 cm para un muro de la sala. ¿Tienen para entregar esta semana?"></textarea>
          <span class="ayuda">Medidas que buscas, para qué la usarás o cualquier duda. Te respondemos por WhatsApp.</span>
        </label>
        <span class="error" id="error-pedido"></span>

        <div class="compra-pie">
          <p class="compra-total" aria-live="polite"><span id="resumen-pedido"></span><strong id="total">${tienePrecio ? "" : "Precio a consultar"}</strong></p>
          <div class="botones">
            ${tienePrecio && !p.agotado ? `<button class="boton boton-fuerte" type="submit" data-accion="carrito">Agregar al pedido</button>` : ""}
            <a class="boton ${tienePrecio ? "boton-linea" : "boton-fuerte"} boton-whatsapp" id="pedir-whatsapp" href="#" target="_blank" rel="noopener">${tienePrecio ? "Consultar por WhatsApp" : "Pedir por WhatsApp"}</a>
          </div>
        </div>
      </form>

      <dl class="ficha">${Object.entries(p.ficha || {}).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <p class="nota">Recojo en tienda gratis. Entrega desde ${dinero(Math.min(...tarifas))}, según la distancia. <a href="pedidos.html#entrega">Ver tarifas</a></p>
    </div>`;

  const form = $("#pedido-piedra");
  const foto = $("#foto");
  let fotoActual = 0;

  function pintarFotos() {
    const lista = fotosActuales();
    const otras = todasLasFotos.filter((f) => !lista.includes(f));
    const todas = [...lista, ...otras];
    $("#miniaturas").innerHTML = todas.map((f, i) => `
      <button type="button" data-foto="${f}" aria-pressed="${f === foto.getAttribute("src")}" aria-label="Ver foto ${i + 1}">
        <img src="${f}" alt="" width="96" height="72" loading="lazy">
      </button>`).join("");
    const etiqueta = opciones.map((o) => o.valores.find((v) => (v.fotos || []).includes(foto.getAttribute("src")))?.valor).find(Boolean);
    $("#foto-etiqueta").textContent = etiqueta || "";
    $("#foto-etiqueta").hidden = !etiqueta;
  }
  function verFoto(src) { foto.src = src; pintarFotos(); }

  function cantidad() { return Number(String(form.cantidad.value).replace(",", ".")); }
  function seleccion() { return opciones.map((o) => `${o.nombre}: ${elegido[o.nombre]}`).join(", "); }
  function mensaje() {
    const c = cantidad();
    const lineas = [
      `Hola, quiero pedir: ${p.nombre}`,
      ...opciones.map((o) => `${o.nombre}: ${elegido[o.nombre]}`),
      `Cantidad: ${Number.isInteger(c) && c > 0 ? c : 1} ${c === 1 ? "pieza" : "piezas"}`,
      form.comentario.value.trim() ? `Detalle: ${form.comentario.value.trim()}` : "",
      `Lo vi en: ${location.href.split("#")[0]}`
    ];
    return lineas.filter(Boolean).join("\n");
  }
  function pintarResumen() {
    const c = cantidad();
    const ok = Number.isInteger(c) && c >= 1 && c <= 999;
    $("#resumen-pedido").textContent = `${ok ? c : "?"} ${c === 1 ? "pieza" : "piezas"}${opciones.length ? ` · ${seleccion()}` : ""}`;
    if (tienePrecio) $("#total").textContent = ok ? dinero(redondear(c * p.precio)) : "Revisa la cantidad";
    $("#pedir-whatsapp").href = enlaceWhatsApp(mensaje());
    if (ok) $("#error-pedido").textContent = "";
    return ok;
  }

  form.addEventListener("change", (e) => {
    const r = e.target;
    if (r.type !== "radio") return;
    const nombre = r.name.slice(3);
    elegido[nombre] = r.value;
    $(`[data-elegido="${nombre}"]`).textContent = r.value;
    const v = opciones.find((o) => o.nombre === nombre).valores.find((x) => x.valor === r.value);
    if (v.fotos && v.fotos.length) verFoto(v.fotos[0]);
    pintarResumen();
  });
  form.addEventListener("input", pintarResumen);
  $("#pedir-whatsapp").addEventListener("click", (e) => {
    if (!pintarResumen()) { e.preventDefault(); $("#error-pedido").textContent = "Escribe una cantidad entera de piezas, de 1 a 999."; }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!tienePrecio || p.agotado) return;
    if (!pintarResumen()) { $("#error-pedido").textContent = "Escribe una cantidad entera de piezas, de 1 a 999."; return; }
    const detalle = [seleccion(), form.comentario.value.trim()].filter(Boolean).join(". ");
    carrito.agregar(p.id, cantidad(), detalle);
    avisar(`${p.nombre}: agregado`);
  });
  $("#miniaturas").addEventListener("click", (e) => {
    const b = e.target.closest("[data-foto]");
    if (b) verFoto(b.dataset.foto);
  });

  pintarFotos();
  pintarResumen();

  /* Otros productos de la misma línea */
  const otros = PRODUCTOS.filter((x) => x.linea === p.linea && x.id !== p.id);
  $("#relacionados").innerHTML = otros.slice(0, 4).map((x) => tarjeta(x)).join("");
  $("#otros").hidden = !otros.length;
}
