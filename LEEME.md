# Tu tienda web

Seis páginas hechas con HTML, CSS y JavaScript. No hay que instalar nada para usarla.

## Abrirla en Visual Studio Code

1. Descomprime el archivo .zip.
2. En Visual Studio Code: **Archivo > Abrir carpeta** y elige `mi-tienda-web`.
3. Instala la extensión **Live Server** (icono de extensiones, a la izquierda).
4. Haz clic derecho en `index.html` y elige **Open with Live Server**.

También puedes abrir `index.html` con doble clic en Chrome o Edge.
En Firefox usa Live Server, para que el pedido se conserve al cambiar de página.

## Qué es cada archivo

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Portada: presentación, diálogo, las dos líneas, destacados y entregas |
| `computo.html` | Contómetros, tóner, tintas, cintas, mouse y teclados |
| `marmol.html` | Planchas de mármol por m² y trabajos a medida |
| `producto.html` | La página de cada producto, por ejemplo `producto.html?p=toner-negro` |
| `pedidos.html` | Pedido, mapa de la tienda, forma de entrega y datos del cliente |
| `pago.html` | Código de pedido, total y pago con QR o contra entrega |
| `css/estilos.css` | Colores, letras y diseño |
| `js/config.js` | **Datos de tu empresa, tarifas de entrega y QR** |
| `js/productos.js` | **Tus productos y precios, y los trabajos de mármol (`TRABAJOS`)** |
| `js/inicio.js` | Preguntas y respuestas del diálogo de la portada |

## Datos de Grupo Acces que ya están cargados

- Nombre, dirección (Jr. Ayacucho 652, Huancayo), horario, teléfono y WhatsApp 954 002 901, y correo.
- Mapa con la ubicación exacta de la tienda.
- Entregas: recojo gratis, envío local S/ 8 y envío regional S/ 15.
- 51 productos de cómputo y 6 mármoles con sus precios, más 11 trabajos a medida con botón para cotizar.

## Lo que debes cambiar antes de publicar

1. **Datos de la empresa.** En `js/config.js`: nombre, dirección, horario, correo y WhatsApp.
   El WhatsApp va con código de país y sin espacios, por ejemplo `"51987654321"`.
2. **Mapa.** En `js/config.js`, escribe tu dirección completa en `mapa`.
3. **Tarifas de entrega.** En `js/config.js`, sección `ENTREGAS`. Cada zona tiene un precio
   para paquetes y otro para mármol.
4. **QR.** Guarda la imagen de tu QR en la carpeta `img` y escribe su nombre en `PAGO_QR`.
   Cambia también el nombre del titular.
5. **Productos y precios.** En `js/productos.js`. Todos los precios que ves son de ejemplo.
6. **Fotos.** Los productos de cómputo usan tus fotos y fotos de los fabricantes. Las planchas de
   mármol usan ilustraciones en 3D: para usar fotos de tus planchas, guárdalas en `img` y cambia
   las líneas `imagen` y `textura` de cada mármol.

Cuando tengas tu dominio, cambia `img/compartir.jpg` en cada `.html` por la dirección completa
(`https://tudominio.com/img/compartir.jpg`) para que la imagen salga al compartir el enlace.

El nombre "Grupo Acces E.I.R.L." también está escrito en los `.html` como respaldo.
Para cambiarlo en todos a la vez: **Ctrl + Shift + H** en Visual Studio Code.

## Cómo te llegan los pedidos

Al confirmar, se abre WhatsApp con el pedido ya escrito: código, productos, entrega y total.
El pedido te llega cuando el cliente presiona enviar.

La página no comprueba los pagos. Con QR, el cliente escribe su número de operación
y tú lo verificas en tu app antes de despachar.
