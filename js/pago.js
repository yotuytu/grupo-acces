/* =====================================================================
   PAGO: código del pedido, total y método (QR o contra entrega)
   ===================================================================== */

const lineas = carrito.lineas();
const datos = memoria.leer("entrega", null);
const entrega = datos && ENTREGAS.find((e) => e.id === datos.zona);
const formPago = $("#pago");

/* El código se crea una vez y se mantiene hasta confirmar el pedido */
function codigoDePedido() {
  let codigo = memoria.leer("codigo", "");
  if (!codigo) {
    const hoy = new Date();
    const fecha = String(hoy.getMonth() + 1).padStart(2, "0") + String(hoy.getDate()).padStart(2, "0");
    codigo = `P${fecha}-${Math.floor(1000 + Math.random() * 9000)}`;
    memoria.guardar("codigo", codigo);
  }
  return codigo;
}

if (!lineas.length || !entrega || !datos.nombre) {
  $("#falta").hidden = false;
  $("#falta-texto").textContent = lineas.length
    ? "Elige la entrega y escribe tus datos para calcular el total."
    : "Agrega al menos un producto para poder pagar.";
} else {
  const codigo = codigoDePedido();
  const total = redondear(subtotal(lineas) + costoEntrega(entrega, lineas));

  $("#caja").hidden = false;
  $$("[data-total]").forEach((el) => { el.textContent = dinero(total); });
  $$("[data-codigo]").forEach((el) => { el.textContent = codigo; });
  $("#qr").src = PAGO_QR.imagen;
  $("#qr-apps").textContent = PAGO_QR.apps;
  $("#qr-titular").textContent = PAGO_QR.titular;
  $("#momento").textContent = entrega.id === "tienda" ? "cuando recojas tu pedido" : "cuando recibas tu pedido";
  $("#resumen-entrega").innerHTML = `
    <div><dt>Entrega</dt><dd>${entrega.nombre}</dd></div>
    <div><dt>${entrega.id === "tienda" ? "Recoges en" : "Dirección"}</dt><dd>${limpiar(entrega.id === "tienda" ? EMPRESA.direccion : datos.direccion)}${entrega.id !== "tienda" && datos.referencia ? `<br>${limpiar(datos.referencia)}` : ""}</dd></div>
    <div><dt>Recibe</dt><dd>${limpiar(datos.nombre)}, ${limpiar(datos.telefono)}</dd></div>`;

  const metodo = () => formPago.metodo.value;
  const textoPago = () => {
    if (metodo() === "qr") return "QR";
    return formPago.forma.value === "tarjeta" ? "Contra entrega, tarjeta" : "Contra entrega, efectivo";
  };

  function pintar() {
    $("#panel-qr").hidden = metodo() !== "qr";
    $("#panel-entrega").hidden = metodo() !== "entrega";
    $("#campo-billete").hidden = formPago.forma.value !== "efectivo";
    const billete = Number(formPago.billete.value);
    $("#vuelto").textContent = !formPago.billete.value ? "Es opcional: sirve para llevarte el vuelto exacto."
      : billete < total ? `No alcanza: el total es ${dinero(total)}.`
      : `Te llevamos ${dinero(redondear(billete - total))} de vuelto.`;
    $("#ticket").innerHTML = ticket({ lineas, entrega, codigo, pago: textoPago() });
  }
  formPago.addEventListener("input", pintar);
  pintar();

  /* ---------- Mensaje que recibe la empresa ---------- */
  function mensaje() {
    const filas = lineas.map((l) => {
      const p = buscarProducto(l.id);
      const cantidad = p.unidad === "m²" ? `${l.cantidad.toFixed(2)} m²` : l.cantidad;
      return `- ${cantidad} × ${p.nombre}: ${dinero(importe(l))}${l.nota ? ` (${l.nota})` : ""}`;
    });
    const pago = [`Pago: ${textoPago()}`];
    if (metodo() === "qr") pago.push(`Número de operación: ${formPago.operacion.value.trim()}`);
    else if (formPago.forma.value === "efectivo" && formPago.billete.value) pago.push(`Paga con: ${dinero(Number(formPago.billete.value))}`);
    return [
      `*Pedido ${codigo}*`, "", ...filas, "",
      `Entrega: ${entrega.nombre} (${textoPrecioEntrega(costoEntrega(entrega, lineas))})`,
      entrega.id === "tienda" ? null : `Dirección: ${datos.direccion}${datos.referencia ? `. ${datos.referencia}` : ""}`,
      `Nombre: ${datos.nombre}`, `Celular: ${datos.telefono}`, "",
      `*Total: ${dinero(total)}*`, ...pago
    ].filter((x) => x !== null).join("\n");
  }

  formPago.addEventListener("submit", (e) => {
    e.preventDefault();
    let error = "";
    if (metodo() === "qr" && !/^\d{4,}$/.test(formPago.operacion.value.trim())) {
      error = "Escribe el número de operación que aparece en tu comprobante (solo números).";
      $("#error-operacion").textContent = error;
      formPago.operacion.focus();
      return;
    }
    if (metodo() === "entrega" && formPago.forma.value === "efectivo" && formPago.billete.value && Number(formPago.billete.value) < total) {
      formPago.billete.focus();
      return;
    }
    const enlace = enlaceWhatsApp(mensaje());
    window.open(enlace, "_blank", "noopener");

    $("#abrir-whatsapp").href = enlace;
    $("#ticket-final").innerHTML = ticket({ lineas, entrega, codigo, pago: textoPago() });
    $("#caja").hidden = true;
    $("#listo").hidden = false;
    $("#listo h1").focus();
    window.scrollTo(0, 0);
    memoria.borrar("codigo");
    carrito.vaciar();
  });
  formPago.operacion.addEventListener("input", () => { $("#error-operacion").textContent = ""; });
  $("#imprimir").addEventListener("click", () => window.print());
}
