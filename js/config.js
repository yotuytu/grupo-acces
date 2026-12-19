/* =====================================================================
   DATOS DE TU EMPRESA
   Este es el primer archivo que debes editar. Lo que cambies aquí
   se actualiza solo en todas las páginas.
   ===================================================================== */

const EMPRESA = {
  nombre: "Grupo Acces E.I.R.L.",
  direccion: "Jr. Ayacucho 652, Huancayo, Junín",  // se muestra en Pedidos y al pie
  mapa: "-12.0674334,-75.2138293",                // ubicación exacta de la tienda en Google Maps (Jr. Ayacucho 652, Huancayo)
  horario: "Lunes a sábado, de 9:00 a 18:00",
  telefono: "954 002 901",
  correo: "armascerronraymundo@gmail.com",
  whatsapp: "51954002901",                        // con código de país y sin espacios
  moneda: "S/",
  digitosTelefono: 9                              // cuántos dígitos tiene un celular en tu país
};

/* ---------------------------------------------------------------------
   ENTREGAS
   precio:       tarifa para paquetes (tóner, contómetros, papel)
   precioPesado: tarifa cuando el pedido lleva mármol (hoy es la misma;
                 si quieres cobrar más por la carga pesada, cámbiala aquí)
   tramo:        solo dibuja el largo de la línea en la portada
   --------------------------------------------------------------------- */
const ENTREGAS = [
  { id: "tienda",   nombre: "Recojo en tienda", alcance: "Vienes a nuestro local en Jr. Ayacucho 652",     precio: 0,  precioPesado: 0,  tramo: 1 },
  { id: "local",    nombre: "Envío local",      alcance: "Huancayo y alrededores, de 1 a 2 días hábiles",  precio: 8,  precioPesado: 8,  tramo: 1.5 },
  { id: "regional", nombre: "Envío regional",   alcance: "Todo Junín y regiones cercanas, de 4 a 6 días",  precio: 15, precioPesado: 15, tramo: 2.6 }
];

/* ---------------------------------------------------------------------
   PAGO CON QR
   Guarda la imagen de tu QR en la carpeta img y escribe aquí su nombre.
   --------------------------------------------------------------------- */
const PAGO_QR = {
  imagen: "img/qr-de-ejemplo.svg",                // por ejemplo "img/mi-qr.png"
  apps: "Yape, Plin o la app de tu banco",
  titular: "Nombre del titular"
};
