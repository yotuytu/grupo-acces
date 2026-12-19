/* =====================================================================
   CONEXIÓN CON EL PANEL (se llena una sola vez, ver PANEL-LEEME.md)

   Mientras "apiKey" esté vacío, el panel funciona en MODO DEMO:
   los cambios se guardan solo en este navegador. Sirve para probarlo.
   Estos datos de Firebase NO son secretos: la seguridad la dan las
   reglas de Firestore (ver PANEL-LEEME.md).
   ===================================================================== */
const NUBE = {
  firebase: {
    apiKey: "AIzaSyAKX1ZOaZcYywOpGBOKj4b5cBKrnaXySU4",
    authDomain: "grupo-acces-tienda.firebaseapp.com",
    projectId: "grupo-acces-tienda",
    appId: "1:869081182665:web:e4cba6fa76bc2cc3877818"
  },
  // Opcional: para subir fotos de productos nuevos sin llenar la base de datos.
  // Cuenta gratis en cloudinary.com. "preset" es un "upload preset" sin firma.
  cloudinary: { cloud: "", preset: "" }
};
