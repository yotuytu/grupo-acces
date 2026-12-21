/* =====================================================================
   PORTADA: diálogo del ticket, las dos líneas, destacados y entregas
   ===================================================================== */

const deComputo = PRODUCTOS.filter((p) => p.linea === "computo");
const deMarmol = PRODUCTOS.filter((p) => p.linea === "marmol");
const marmolConPrecio = conPrecio(deMarmol);
const envioMinimo = Math.min(...ENTREGAS.filter((e) => e.precio > 0).map((e) => e.precio));

/* ---------- Diálogo: cambia aquí las preguntas y respuestas ---------- */
const DIALOGO = [
  {
    pregunta: "Tóner y contómetros",
    respuesta: `Tenemos contómetros, tóner, tintas Epson, HP y Canon, mouse y teclados desde ${dinero(precioDesde(deComputo))}. Si es tinta o tóner, ten a la mano el modelo de tu impresora.`,
    enlace: "computo.html", texto: "Ver productos de cómputo"
  },
  {
    pregunta: "Mármol",
    respuesta: `Tenemos piedra de mármol blanca y gris, pulida o sin pulir, en piezas de 1 a 2 cm de grosor. También hacemos trabajos a medida, como cocinas, mesas, lápidas y placas. Eliges la piedra, nos cuentas tu pedido y te respondemos por WhatsApp.`,
    enlace: "marmol.html", texto: "Ver mármol"
  },
  {
    pregunta: "¿Hacen entregas?",
    respuesta: `Sí. Puedes recoger gratis en la tienda o pedir entrega desde ${dinero(envioMinimo)}, según la distancia.`,
    enlace: "pedidos.html#entrega", texto: "Ver mapa y tarifas"
  }
];

const opciones = $("#dialogo-opciones");
const respuesta = $("#dialogo-respuesta");

opciones.innerHTML = DIALOGO.map((d, i) => `<button type="button" data-tema="${i}" aria-pressed="false">${d.pregunta}</button>`).join("");
opciones.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-tema]");
  if (!boton) return;
  const tema = DIALOGO[boton.dataset.tema];
  $$("button", opciones).forEach((b) => b.setAttribute("aria-pressed", b === boton));
  respuesta.innerHTML = `<div><p>${tema.respuesta}</p><a class="boton" href="${tema.enlace}">${tema.texto}</a></div>`;
  respuesta.classList.add("abierta");
});

/* ---------- Las dos líneas ---------- */
$("#desde-computo").textContent = `Desde ${dinero(precioDesde(deComputo))}`;
$("#desde-marmol").textContent = marmolConPrecio.length ? `Desde ${dinero(precioDesde(marmolConPrecio))}` : "Precio a consultar";

/* ---------- Productos destacados ----------
   El primero de cada línea se muestra grande. */
const destacados = (lista) => lista.filter((p) => p.destacado).map((p, i) => tarjeta(p, i === 0 ? "grande" : "")).join("");
$("#destacados-computo").innerHTML = destacados(deComputo);
$("#destacados-marmol").innerHTML = destacados(deMarmol);

/* ---------- Entregas ---------- */
$("#tramos").innerHTML = ENTREGAS.map((e) => `
  <li style="--tramo:${e.tramo}">
    <h3>${e.nombre}</h3>
    <p>${e.alcance}</p>
    <p class="tramo-precio">${textoPrecioEntrega(e.precio)}</p>
    ${e.precioPesado !== e.precio ? `<p>Con mármol: ${dinero(e.precioPesado)}</p>` : ""}
  </li>`).join("");
