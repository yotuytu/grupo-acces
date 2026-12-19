/* =====================================================================
   HACER PEDIDO: productos, ubicación, entrega y datos del cliente
   ===================================================================== */

const form = $("#pedido");
const guardado = memoria.leer("entrega", {});

/* ---------- 1. Productos del pedido ---------- */
function pintarLineas() {
  const lineas = carrito.lineas();
  const vacio = lineas.length === 0;
  $("#con-productos").hidden = vacio;
  $("#sin-productos").hidden = !vacio;
  $("#continuar").disabled = vacio;

  $("#lineas").innerHTML = lineas.map((l, i) => {
    const p = buscarProducto(l.id);
    const cantidad = p.unidad === "m²"
      ? `<p class="linea-m2">${l.cantidad.toFixed(2)} m²</p>`
      : `<div class="contador">
           <button type="button" data-resta="${i}" aria-label="Quitar una unidad de ${p.nombre}">−</button>
           <output>${l.cantidad}</output>
           <button type="button" data-suma="${i}" aria-label="Agregar una unidad de ${p.nombre}">+</button>
         </div>`;
    return `
      <li class="linea">
        <a class="linea-foto" href="producto.html?p=${p.id}" style="--fondo:${p.fondo}" tabindex="-1" aria-hidden="true"><img src="${p.imagen}" alt="" width="900" height="900"></a>
        <div>
          <h3><a href="producto.html?p=${p.id}">${p.nombre}</a></h3>
          <p>${limpiar(l.nota) || `${dinero(p.precio)}, ${p.unidad}`}</p>
          <button class="enlace" type="button" data-quitar="${i}" aria-label="Quitar ${p.nombre} del pedido">Quitar</button>
        </div>
        ${cantidad}
        <p class="linea-importe">${dinero(importe(l))}</p>
      </li>`;
  }).join("");
}

$("#lineas").addEventListener("click", (e) => {
  const { resta, suma, quitar } = e.target.dataset;
  const lineas = carrito.lineas();
  if (resta !== undefined) carrito.cambiar(Number(resta), lineas[resta].cantidad - 1);
  if (suma !== undefined) carrito.cambiar(Number(suma), lineas[suma].cantidad + 1);
  if (quitar !== undefined) carrito.cambiar(Number(quitar), 0);
});

/* ---------- 2. Ubicación ---------- */
const lugar = encodeURIComponent(EMPRESA.mapa);
$("#mapa").src = `https://www.google.com/maps?q=${lugar}&z=15&output=embed`;
$("#como-llegar").href = `https://www.google.com/maps/dir/?api=1&destination=${lugar}`;

/* ---------- 3. Forma de entrega ---------- */
function pintarEntregas() {
  const lineas = carrito.lineas();
  const anterior = form.zona?.value || guardado.zona;
  const elegida = ENTREGAS.some((e) => e.id === anterior) ? anterior : "tienda";
  $("#zonas").innerHTML = ENTREGAS.map((e) => `
    <label class="zona">
      <input type="radio" name="zona" value="${e.id}" ${e.id === elegida ? "checked" : ""}>
      <span><b>${e.nombre}</b>${e.alcance}</span>
      <strong>${textoPrecioEntrega(costoEntrega(e, lineas))}</strong>
    </label>`).join("");
  // El aviso solo sale si el mármol tiene una tarifa distinta
  const hayRecargo = ENTREGAS.some((e) => e.precioPesado !== e.precio);
  $("#aviso-peso").hidden = !(llevaMarmol(lineas) && hayRecargo);
}

const entregaElegida = () => ENTREGAS.find((e) => e.id === form.zona.value);

function pintarResumen() {
  const entrega = entregaElegida();
  $("#datos-direccion").hidden = entrega.id === "tienda";
  $("#ticket").innerHTML = ticket({ lineas: carrito.lineas(), entrega });
}

/* ---------- 4. Datos del cliente ---------- */
["nombre", "telefono", "direccion", "referencia"].forEach((c) => { form[c].value = guardado[c] || ""; });

function leerDatos() {
  const dato = (c) => form[c].value.trim();
  return { zona: form.zona.value, nombre: dato("nombre"), telefono: dato("telefono"), direccion: dato("direccion"), referencia: dato("referencia") };
}

function revisar(d) {
  const digitos = d.telefono.replace(/\D/g, "").length;
  return {
    nombre: d.nombre ? "" : "Escribe tu nombre.",
    telefono: digitos >= EMPRESA.digitosTelefono ? "" : `Escribe un celular de ${EMPRESA.digitosTelefono} dígitos.`,
    direccion: d.zona === "tienda" || d.direccion ? "" : "Escribe la dirección de entrega."
  };
}

form.addEventListener("input", (e) => {
  const error = $(`#error-${e.target.name}`);
  if (error) { error.textContent = ""; e.target.removeAttribute("aria-invalid"); }
  pintarResumen();
  memoria.guardar("entrega", leerDatos());
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const datos = leerDatos();
  const errores = revisar(datos);
  Object.entries(errores).forEach(([campo, texto]) => {
    $(`#error-${campo}`).textContent = texto;
    form[campo].setAttribute("aria-invalid", Boolean(texto));
  });
  const primero = Object.keys(errores).find((c) => errores[c]);
  if (primero) { form[primero].focus(); return; }
  memoria.guardar("entrega", datos);
  location.href = "pago.html";
});

function pintarTodo() { pintarLineas(); pintarEntregas(); pintarResumen(); }
document.addEventListener("carrito", pintarTodo);
pintarTodo();
