# Panel de control de la tienda

Es una app que se instala en tu celular. Desde ahí controlas la tienda sin tocar código.

Abre `admin.html` en el navegador y ya la puedes probar en **modo demo** (los cambios quedan solo en ese navegador). Para usarla de verdad, sigue los pasos de abajo. Es todo gratis.

## Qué puedes hacer desde el panel

**Inicio**
- Interruptor **Abierto / Cerrado**: si cierras, la página muestra un aviso arriba.
- Ventas de hoy y del mes, productos activos, agotados y con poco stock.

**Productos** (los 57 que ya tienes más los que agregues)
- Cambiar **precio**, **precio de oferta** (sale tachado el precio anterior), nombre, descripción, detalles y **foto**.
- **Stock**: pon el número que quieras o usa − y +. Con 0 la página muestra "Agotado" y no deja pedirlo. Si lo dejas vacío, no se controla.
- **Activo / oculto**: oculta un producto sin borrarlo.
- **Destacado** en la portada.
- **Agregar** productos nuevos con foto, y **eliminar** (los tuyos de siempre se pueden restaurar).

**Ventas**
- Registra ventas (varios productos, forma de pago, fecha). El stock baja solo.
- Edita o elimina una venta (el stock vuelve a sumarse).
- Totales por día, semana, mes y por forma de pago (Efectivo, Yape, Plin…).

**Ajustes**
- Datos de la empresa (nombre, dirección, horario, teléfono, WhatsApp, correo).
- **Logo** de la página, **color** de la página, **aviso** arriba (promos, feriados).
- Tarifas de entrega, cuántos productos quedan se muestran o no.
- Subir o bajar **todos los precios en %**, trabajos a medida de mármol.
- Descargar productos y ventas en Excel (CSV) y **copia de seguridad**.

## Paso 1. Crear la base de datos gratis (Firebase), 10 minutos

1. Entra a https://console.firebase.google.com con tu cuenta de Google y toca **Agregar proyecto**. Ponle un nombre (por ejemplo `acces-tienda`). Puedes desactivar Google Analytics.
2. En el menú: **Compilación > Authentication > Comenzar > Correo electrónico/contraseña > Habilitar**. Luego en la pestaña **Users** toca **Agregar usuario** y crea **tu correo y tu clave**. Esa será tu entrada al panel.
3. En el menú: **Compilación > Firestore Database > Crear base de datos**. Elige modo de producción y la ubicación más cercana (por ejemplo `southamerica-east1`).
4. En Firestore, pestaña **Reglas**, borra todo y pega esto. Cambia `TU_CORREO@gmail.com` por el correo del paso 2. Toca **Publicar**.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // La tienda lee los datos; solo tú puedes cambiarlos
    match /tienda/{doc} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.email == 'TU_CORREO@gmail.com';
    }
    // Las ventas son privadas
    match /ventas/{id} {
      allow read, write: if request.auth != null && request.auth.token.email == 'TU_CORREO@gmail.com';
    }
  }
}
```

5. En **Configuración del proyecto** (el engranaje) > **General** > **Tus apps** toca el ícono web `</>`, ponle un nombre y registra la app. Te muestra un bloque `firebaseConfig` con `apiKey`, `authDomain`, `projectId` y `appId`.
6. Abre `js/nube-config.js` y copia esos 4 datos en su lugar. Guarda.

Esos datos no son secretos. Lo que te protege son las reglas del paso 4.

## Paso 2. Subir todo a GitHub Pages

Sube la carpeta `mi-tienda-web` completa a tu repositorio de GitHub (incluye `admin.html`, `manifest.webmanifest`, `sw.js` y las carpetas `js`, `css`, `img`). Activa **Settings > Pages** y elige la rama principal.

- Tu tienda: `https://TU-USUARIO.github.io/TU-REPO/`
- Tu panel: `https://TU-USUARIO.github.io/TU-REPO/admin.html`

Con HTTPS funcionan el ingreso y la instalación como app.

## Paso 3. Instalar la app en el celular

- **Android (Chrome):** abre el enlace del panel, toca ⋮ y **Instalar aplicación**. También hay un botón "Instalar en mi celular" dentro de Inicio y Ajustes.
- **iPhone (Safari):** toca Compartir y **Añadir a pantalla de inicio**.

Entra con el correo y la clave del paso 1.

### Si quieres un .apk de verdad
Ve a https://www.pwabuilder.com, pega el enlace del panel y descarga el paquete para Android (te da un `.apk` para instalar o un `.aab` para Play Store). También es gratis. Subir a Play Store cuesta 25 dólares una sola vez; instalar el `.apk` directo no cuesta nada.

## Fotos de productos nuevos (opcional)

Sin configurar nada, las fotos nuevas se guardan comprimidas dentro de la base de datos. Alcanzan para unas 15 a 20 fotos (Ajustes te muestra cuánto espacio queda).

Para usar muchas fotos, crea una cuenta gratis en https://cloudinary.com, ve a **Settings > Upload > Add upload preset**, ponle modo **Unsigned**, y escribe en `js/nube-config.js`:
```
cloudinary: { cloud: "tu-cloud-name", preset: "el-nombre-del-preset" }
```

## Cómo funciona

- La tienda carga tus productos de `js/productos.js` como siempre. Después `js/nube.js` aplica encima lo que cambiaste en el panel (precios, stock, ocultos, nuevos, aviso, logo, color).
- La primera vez que alguien abre la tienda después de un cambio, la página se recarga una vez para mostrar lo nuevo. Después queda guardado en su navegador y abre rápido.
- Si no hay internet o Firebase no responde, la tienda se ve con lo último que guardó o con `productos.js`.
- Los archivos que se modificaron para esto tienen copia original en la carpeta `_respaldo-antes-del-panel`.

## Archivos nuevos y cambiados

Nuevos: `admin.html`, `css/admin.css`, `js/admin.js`, `js/nube.js`, `js/nube-config.js`, `manifest.webmanifest`, `sw.js`, `img/panel-192.png`, `img/panel-512.png`, `img/panel-maskable-512.png`.

Cambiados (con copia en `_respaldo-antes-del-panel`): los 6 `.html` (solo se agregan 2 líneas de `<script>`), `js/app.js` (mostrar agotado, oferta y cuántos quedan), `js/producto.js` (bloquear pedido de agotados) y `css/estilos.css` (estilos al final).

## Límites del plan gratis

Firebase gratis permite 50.000 lecturas y 20.000 escrituras al día, de sobra para una tienda pequeña. La base de datos guarda hasta 1 GB, pero el catálogo se guarda en un solo documento de 1 MB (por eso conviene Cloudinary si agregas muchas fotos).

Para precios y stock, lo que ve el cliente es lo de tu panel. Los pagos con QR y los pedidos por WhatsApp siguen funcionando igual que antes; el panel no recibe los pedidos de la página, las ventas las registras tú.
