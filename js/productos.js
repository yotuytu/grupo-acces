/* =====================================================================
   CATÁLOGO
   Cada bloque { ... } es un producto. Para agregar uno, copia un bloque,
   pégalo debajo y cambia sus datos. El "id" no se puede repetir.

   linea:      "computo" o "marmol" (decide en qué página aparece)
   grupo:      el filtro donde aparece
   precio:     número, sin el símbolo de la moneda
   unidad:     "m²" activa la calculadora de medidas en la página del producto
   pideModelo: true pide el modelo de la impresora antes de agregar
   fondo:      color que se ve detrás de la foto
   destacado:  true lo muestra en la portada
   precio: null  muestra "Precio a consultar" y el cliente pide por WhatsApp
   lema:       frase corta debajo del nombre
   medidas:    [["Grosor", "1 cm"], ...] se muestran como etiquetas
   opciones:   lo que elige el cliente (acabado, color) con sus fotos
   ===================================================================== */

const PRODUCTOS = [
  /* ---------- SISTEMA DE CÓMPUTO ---------- */
  {
    id: "contometro-80x80", linea: "computo", grupo: "Contómetros",
    nombre: "Contómetro térmico Gallo 80x80x13", precio: 110, unidad: "caja de 20 rollos",
    imagen: "img/contometro-80x80.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Rollo de papel térmico marca Gallo para imprimir boletas, facturas y tickets. Imprime con calor, así que no gasta tinta ni cinta. Es el papel más grueso de los dos (55 g).",
    ficha: { "Marca": "Gallo", "Medida": "80 mm de ancho × 80 m de largo (80x80x13)", "Gramaje": "55 g", "Contenido": "20 rollos por caja", "Para": "Ticketeras térmicas de caja y facturación electrónica" }
  },
  {
    id: "contometro-80x83", linea: "computo", grupo: "Contómetros",
    nombre: "Contómetro térmico Gallo 80x83x14", precio: 100, unidad: "caja de 20 rollos",
    imagen: "img/contometro-80x83.webp", fondo: "#ffffff", destacado: true,
    descripcion: "El más pedido. Rollo térmico marca Gallo con más metros por rollo y un papel más ligero (48 g), así cambias el rollo menos veces.",
    ficha: { "Marca": "Gallo", "Medida": "80 mm de ancho × 83 m de largo (80x83x14)", "Gramaje": "48 g", "Contenido": "20 rollos por caja", "Para": "Ticketeras térmicas de caja y facturación electrónica" }
  },
  {
    id: "toner-topjet-85a", linea: "computo", grupo: "Tóner",
    nombre: "Tóner compatible Topjet HP 85A (CE285A)", precio: 50, unidad: "cartucho",
    imagen: "img/toner-topjet-85a.webp", fondo: "#9e897c", destacado: true,
    descripcion: "Tóner láser compatible marca Topjet para la impresora HP LaserJet P1102W y otras que usan el cartucho 85A.",
    ficha: { "Marca": "Topjet (compatible)", "Reemplaza a": "HP 85A / CE285A", "Color": "Negro", "Para": "HP LaserJet Pro P1102, P1102w, M1132, M1212nf y M1217nfw" }
  },
  {
    id: "toner-hp-105a", linea: "computo", grupo: "Tóner",
    nombre: "Tóner original HP 105A (W1105A)", precio: 239, unidad: "cartucho",
    imagen: "img/hp-105a.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Tóner original HP para la impresora HP Laser 107a y su familia. Rinde hasta 1,000 páginas.",
    ficha: { "Marca": "HP (original)", "Código": "W1105A", "Rendimiento": "Hasta 1,000 páginas", "Para": "HP Laser 107a, 107w, MFP 135a, MFP 135w y MFP 137fnw" }
  },
  {
    id: "toner-hp-85a", linea: "computo", grupo: "Tóner",
    nombre: "Tóner original HP 85A (CE285A)", precio: 360, unidad: "cartucho",
    imagen: "img/hp-85a.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Tóner original HP para la impresora láser HP LaserJet P1102W. Rinde hasta 1,600 páginas.",
    ficha: { "Marca": "HP (original)", "Código": "CE285A", "Rendimiento": "Hasta 1,600 páginas", "Para": "HP LaserJet Pro P1102, P1102w, M1132, M1212nf y M1217nfw" }
  },
  {
    id: "tinta-topjet-negro", linea: "computo", grupo: "Tinta Epson", pideModelo: true,
    nombre: "Tinta compatible Topjet para Epson - Negro", precio: 15, unidad: "botella de 70 ml",
    imagen: "img/topjet-negro.webp", fondo: "#725931", destacado: false,
    descripcion: "Tinta compatible marca Topjet para impresoras Epson de tanque. Escribe el modelo de tu impresora y te confirmamos que sea la que le corresponde.",
    ficha: { "Marca": "Topjet (compatible)", "Código": "TJ-10054B", "Color": "Negro", "Contenido": "70 ml" }
  },
  {
    id: "tinta-topjet-amarillo", linea: "computo", grupo: "Tinta Epson", pideModelo: true,
    nombre: "Tinta compatible Topjet para Epson - Amarillo", precio: 15, unidad: "botella de 70 ml",
    imagen: "img/topjet-amarillo.webp", fondo: "#545365", destacado: false,
    descripcion: "Tinta compatible marca Topjet para impresoras Epson de tanque. Escribe el modelo de tu impresora y te confirmamos que sea la que le corresponde.",
    ficha: { "Marca": "Topjet (compatible)", "Código": "TJ-10054Y", "Color": "Amarillo", "Contenido": "70 ml" }
  },
  {
    id: "tinta-topjet-azul", linea: "computo", grupo: "Tinta Epson", pideModelo: true,
    nombre: "Tinta compatible Topjet para Epson - Azul", precio: 15, unidad: "botella de 70 ml",
    imagen: "img/topjet-azul.webp", fondo: "#946a4b", destacado: false,
    descripcion: "Tinta compatible marca Topjet para impresoras Epson de tanque. Escribe el modelo de tu impresora y te confirmamos que sea la que le corresponde.",
    ficha: { "Marca": "Topjet (compatible)", "Código": "TJ-10054C", "Color": "Azul (cian)", "Contenido": "70 ml" }
  },
  {
    id: "tinta-topjet-rosa", linea: "computo", grupo: "Tinta Epson", pideModelo: true,
    nombre: "Tinta compatible Topjet para Epson - Rosa", precio: 15, unidad: "botella de 70 ml",
    imagen: "img/topjet-rosa.webp", fondo: "#41456a", destacado: false,
    descripcion: "Tinta compatible marca Topjet para impresoras Epson de tanque. Escribe el modelo de tu impresora y te confirmamos que sea la que le corresponde.",
    ficha: { "Marca": "Topjet (compatible)", "Código": "TJ-10054M", "Color": "Rosa (magenta)", "Contenido": "70 ml" }
  },
  {
    id: "tinta-epson-664-negro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 664 - Negro", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson664-negro.webp", fondo: "#dbe3ea", destacado: false,
    descripcion: "Botella de tinta original Epson 664 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T664120-AL", "Color": "Negro", "Contenido": "70 ml", "Rendimiento": "Hasta 4,000 páginas", "Para": "Epson L110, L120, L200, L210, L220, L310, L350, L355, L365, L375, L380, L395, L455, L555, L565, L575 y L1300" }
  },
  {
    id: "tinta-epson-664-amarillo", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 664 - Amarillo", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson664-amarillo.webp", fondo: "#f0f8fd", destacado: false,
    descripcion: "Botella de tinta original Epson 664 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T664420-AL", "Color": "Amarillo", "Contenido": "70 ml", "Rendimiento": "Hasta 6,500 páginas", "Para": "Epson L110, L120, L200, L210, L220, L310, L350, L355, L365, L375, L380, L395, L455, L555, L565, L575 y L1300" }
  },
  {
    id: "tinta-epson-664-azul", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 664 - Azul", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson664-azul.webp", fondo: "#dbebf1", destacado: false,
    descripcion: "Botella de tinta original Epson 664 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T664220-AL", "Color": "Azul (cian)", "Contenido": "70 ml", "Rendimiento": "Hasta 6,500 páginas", "Para": "Epson L110, L120, L200, L210, L220, L310, L350, L355, L365, L375, L380, L395, L455, L555, L565, L575 y L1300" }
  },
  {
    id: "tinta-epson-664-rosa", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 664 - Rosa", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson664-rosa.webp", fondo: "#e2cad7", destacado: false,
    descripcion: "Botella de tinta original Epson 664 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T664320-AL", "Color": "Rosa (magenta)", "Contenido": "70 ml", "Rendimiento": "Hasta 6,500 páginas", "Para": "Epson L110, L120, L200, L210, L220, L310, L350, L355, L365, L375, L380, L395, L455, L555, L565, L575 y L1300" }
  },
  {
    id: "tinta-epson-544-negro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 544 - Negro", precio: 38, unidad: "botella de 65 ml",
    imagen: "img/epson544-negro.webp", fondo: "#bdceea", destacado: true,
    descripcion: "Botella de tinta original Epson 544 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T544120-AL", "Color": "Negro", "Contenido": "65 ml", "Rendimiento": "Hasta 4,500 páginas", "Para": "Epson L1110, L1210, L1250, L3110, L3150, L3160, L3210, L3250, L5190, L5290 y L5590" }
  },
  {
    id: "tinta-epson-544-amarillo", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 544 - Amarillo", precio: 38, unidad: "botella de 65 ml",
    imagen: "img/epson544-amarillo.webp", fondo: "#e5e2c2", destacado: false,
    descripcion: "Botella de tinta original Epson 544 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T544420-AL", "Color": "Amarillo", "Contenido": "65 ml", "Rendimiento": "Hasta 7,500 páginas", "Para": "Epson L1110, L1210, L1250, L3110, L3150, L3160, L3210, L3250, L5190, L5290 y L5590" }
  },
  {
    id: "tinta-epson-544-azul", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 544 - Azul", precio: 38, unidad: "botella de 65 ml",
    imagen: "img/epson544-azul.webp", fondo: "#c7e0e6", destacado: false,
    descripcion: "Botella de tinta original Epson 544 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T544220-AL", "Color": "Azul (cian)", "Contenido": "65 ml", "Rendimiento": "Hasta 7,500 páginas", "Para": "Epson L1110, L1210, L1250, L3110, L3150, L3160, L3210, L3250, L5190, L5290 y L5590" }
  },
  {
    id: "tinta-epson-544-rosa", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 544 - Rosa", precio: 38, unidad: "botella de 65 ml",
    imagen: "img/epson544-rosa.webp", fondo: "#d9d1d7", destacado: false,
    descripcion: "Botella de tinta original Epson 544 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T544320-AL", "Color": "Rosa (magenta)", "Contenido": "65 ml", "Rendimiento": "Hasta 7,500 páginas", "Para": "Epson L1110, L1210, L1250, L3110, L3150, L3160, L3210, L3250, L5190, L5290 y L5590" }
  },
  {
    id: "tinta-epson-673-negro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 673 - Negro", precio: 50, unidad: "botella de 70 ml",
    imagen: "img/epson673-negro.webp", fondo: "#cbd1db", destacado: false,
    descripcion: "Botella de tinta original Epson 673 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T673120-AL", "Color": "Negro", "Contenido": "70 ml", "Para": "Epson L800, L805, L810, L850 y L1800 (impresoras fotográficas de 6 colores)" }
  },
  {
    id: "tinta-epson-673-amarillo", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 673 - Amarillo", precio: 50, unidad: "botella de 70 ml",
    imagen: "img/epson673-amarillo.webp", fondo: "#f8f1ce", destacado: false,
    descripcion: "Botella de tinta original Epson 673 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T673420-AL", "Color": "Amarillo", "Contenido": "70 ml", "Para": "Epson L800, L805, L810, L850 y L1800 (impresoras fotográficas de 6 colores)" }
  },
  {
    id: "tinta-epson-673-azul", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 673 - Azul", precio: 50, unidad: "botella de 70 ml",
    imagen: "img/epson673-azul.webp", fondo: "#e7fdfd", destacado: false,
    descripcion: "Botella de tinta original Epson 673 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T673220-AL", "Color": "Azul (cian)", "Contenido": "70 ml", "Para": "Epson L800, L805, L810, L850 y L1800 (impresoras fotográficas de 6 colores)" }
  },
  {
    id: "tinta-epson-673-rosa", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 673 - Rosa", precio: 50, unidad: "botella de 70 ml",
    imagen: "img/epson673-rosa.webp", fondo: "#e8e4d3", destacado: false,
    descripcion: "Botella de tinta original Epson 673 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T673320-AL", "Color": "Rosa (magenta)", "Contenido": "70 ml", "Para": "Epson L800, L805, L810, L850 y L1800 (impresoras fotográficas de 6 colores)" }
  },
  {
    id: "tinta-epson-673-azul-claro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 673 - Azul claro", precio: 50, unidad: "botella de 70 ml",
    imagen: "img/epson673-azul-claro.webp", fondo: "#e8eff1", destacado: false,
    descripcion: "Botella de tinta original Epson 673 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T673520-AL", "Color": "Azul claro (cian claro)", "Contenido": "70 ml", "Para": "Epson L800, L805, L810, L850 y L1800 (impresoras fotográficas de 6 colores)" }
  },
  {
    id: "tinta-epson-673-rosa-claro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 673 - Rosa claro", precio: 50, unidad: "botella de 70 ml",
    imagen: "img/epson673-rosa-claro.webp", fondo: "#e7e0e3", destacado: false,
    descripcion: "Botella de tinta original Epson 673 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T673620-AL", "Color": "Rosa claro (magenta claro)", "Contenido": "70 ml", "Para": "Epson L800, L805, L810, L850 y L1800 (impresoras fotográficas de 6 colores)" }
  },
  {
    id: "tinta-epson-504-negro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 504 - Negro", precio: 40, unidad: "botella de 127 ml",
    imagen: "img/epson504-negro.webp", fondo: "#e3e6e4", destacado: false,
    descripcion: "Botella de tinta original Epson 504 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T504120-AL", "Color": "Negro", "Contenido": "127 ml", "Rendimiento": "Hasta 7,500 páginas", "Para": "Epson L4150, L4160, L6161, L6171, L6191 y L14150" }
  },
  {
    id: "tinta-epson-504-amarillo", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 504 - Amarillo", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson504-amarillo.webp", fondo: "#efebda", destacado: false,
    descripcion: "Botella de tinta original Epson 504 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T504420-AL", "Color": "Amarillo", "Contenido": "70 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Epson L4150, L4160, L6161, L6171, L6191 y L14150" }
  },
  {
    id: "tinta-epson-504-azul", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 504 - Azul", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson504-azul.webp", fondo: "#daf0f5", destacado: false,
    descripcion: "Botella de tinta original Epson 504 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T504220-AL", "Color": "Azul (cian)", "Contenido": "70 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Epson L4150, L4160, L6161, L6171, L6191 y L14150" }
  },
  {
    id: "tinta-epson-504-rosa", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 504 - Rosa", precio: 37, unidad: "botella de 70 ml",
    imagen: "img/epson504-rosa.webp", fondo: "#d8d6dd", destacado: false,
    descripcion: "Botella de tinta original Epson 504 para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T504320-AL", "Color": "Rosa (magenta)", "Contenido": "70 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Epson L4150, L4160, L6161, L6171, L6191 y L14150" }
  },
  {
    id: "tinta-epson-524-negro", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 524 - Negro", precio: 79, unidad: "botella de 127 ml",
    imagen: "img/epson524-negro.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Epson 524 pigmentada (resiste el agua) para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T524120-AL", "Color": "Negro", "Contenido": "127 ml", "Rendimiento": "Hasta 7,500 páginas", "Para": "Epson L6490, L6580, L15150 y L15160" }
  },
  {
    id: "tinta-epson-524-amarillo", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 524 - Amarillo", precio: 67, unidad: "botella de 70 ml",
    imagen: "img/epson524-amarillo.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Epson 524 pigmentada (resiste el agua) para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T524420-AL", "Color": "Amarillo", "Contenido": "70 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Epson L6490, L6580, L15150 y L15160" }
  },
  {
    id: "tinta-epson-524-azul", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 524 - Azul", precio: 67, unidad: "botella de 70 ml",
    imagen: "img/epson524-azul.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Epson 524 pigmentada (resiste el agua) para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T524220-AL", "Color": "Azul (cian)", "Contenido": "70 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Epson L6490, L6580, L15150 y L15160" }
  },
  {
    id: "tinta-epson-524-rosa", linea: "computo", grupo: "Tinta Epson",
    nombre: "Tinta original Epson 524 - Rosa", precio: 67, unidad: "botella de 70 ml",
    imagen: "img/epson524-rosa.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Epson 524 pigmentada (resiste el agua) para impresoras EcoTank. Trae una punta que solo encaja en el tanque de su color, para que no se mezclen.",
    ficha: { "Marca": "Epson (original)", "Código": "T524320-AL", "Color": "Rosa (magenta)", "Contenido": "70 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Epson L6490, L6580, L15150 y L15160" }
  },
  {
    id: "tinta-hp-712-negro", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP 712 para plotter - Negro", precio: 143, unidad: "cartucho de 38 ml",
    imagen: "img/hp712-negro.webp", fondo: "#011121", destacado: false,
    descripcion: "Cartucho de tinta original HP 712 de 38 ml para plotters HP DesignJet de la serie T200 y T600.",
    ficha: { "Marca": "HP (original)", "Código": "3ED70A", "Color": "Negro", "Contenido": "38 ml", "Para": "HP DesignJet T210, T230, T250, T630, T650 y Studio" }
  },
  {
    id: "tinta-hp-712-amarillo", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP 712 para plotter - Amarillo", precio: 119, unidad: "cartucho de 29 ml",
    imagen: "img/hp712-amarillo.webp", fondo: "#e0e6e1", destacado: false,
    descripcion: "Cartucho de tinta original HP 712 de 29 ml para plotters HP DesignJet de la serie T200 y T600.",
    ficha: { "Marca": "HP (original)", "Código": "3ED69A", "Color": "Amarillo", "Contenido": "29 ml", "Para": "HP DesignJet T210, T230, T250, T630, T650 y Studio" }
  },
  {
    id: "tinta-hp-712-azul", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP 712 para plotter - Azul", precio: 119, unidad: "cartucho de 29 ml",
    imagen: "img/hp712-azul.webp", fondo: "#ceecee", destacado: false,
    descripcion: "Cartucho de tinta original HP 712 de 29 ml para plotters HP DesignJet de la serie T200 y T600.",
    ficha: { "Marca": "HP (original)", "Código": "3ED67A", "Color": "Azul (cian)", "Contenido": "29 ml", "Para": "HP DesignJet T210, T230, T250, T630, T650 y Studio" }
  },
  {
    id: "tinta-hp-712-rosa", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP 712 para plotter - Rosa", precio: 119, unidad: "cartucho de 29 ml",
    imagen: "img/hp712-rosa.webp", fondo: "#012144", destacado: false,
    descripcion: "Cartucho de tinta original HP 712 de 29 ml para plotters HP DesignJet de la serie T200 y T600.",
    ficha: { "Marca": "HP (original)", "Código": "3ED68A", "Color": "Rosa (magenta)", "Contenido": "29 ml", "Para": "HP DesignJet T210, T230, T250, T630, T650 y Studio" }
  },
  {
    id: "tinta-hp-gt52-amarillo", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP GT52 - Amarillo", precio: 35, unidad: "botella de 70 ml",
    imagen: "img/gt52-amarillo.webp", fondo: "#396172", destacado: false,
    descripcion: "Botella de tinta original HP GT52 para impresoras HP de tanque: DeskJet GT 5800 e Ink Tank 300/400.",
    ficha: { "Marca": "HP (original)", "Código": "M0H56AL", "Color": "Amarillo", "Contenido": "70 ml", "Rendimiento": "Hasta 8,000 páginas", "Para": "HP DeskJet GT 5810 y 5820, Ink Tank 315 y 415, Smart Tank 500, 515 y 530" }
  },
  {
    id: "tinta-hp-gt52-azul", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP GT52 - Azul", precio: 35, unidad: "botella de 70 ml",
    imagen: "img/gt52-azul.webp", fondo: "#a0c9d1", destacado: false,
    descripcion: "Botella de tinta original HP GT52 para impresoras HP de tanque: DeskJet GT 5800 e Ink Tank 300/400.",
    ficha: { "Marca": "HP (original)", "Código": "M0H54AL", "Color": "Azul (cian)", "Contenido": "70 ml", "Rendimiento": "Hasta 8,000 páginas", "Para": "HP DeskJet GT 5810 y 5820, Ink Tank 315 y 415, Smart Tank 500, 515 y 530" }
  },
  {
    id: "tinta-hp-gt52-rosa", linea: "computo", grupo: "Tinta HP",
    nombre: "Tinta original HP GT52 - Rosa", precio: 35, unidad: "botella de 70 ml",
    imagen: "img/gt52-rosa.webp", fondo: "#b5c2cd", destacado: false,
    descripcion: "Botella de tinta original HP GT52 para impresoras HP de tanque: DeskJet GT 5800 e Ink Tank 300/400.",
    ficha: { "Marca": "HP (original)", "Código": "M0H55AL", "Color": "Rosa (magenta)", "Contenido": "70 ml", "Rendimiento": "Hasta 8,000 páginas", "Para": "HP DeskJet GT 5810 y 5820, Ink Tank 315 y 415, Smart Tank 500, 515 y 530" }
  },
  {
    id: "tinta-canon-gi190-negro", linea: "computo", grupo: "Tinta Canon",
    nombre: "Tinta original Canon Pixma GI-190 - Negro", precio: 135, unidad: "botella de 135 ml",
    imagen: "img/canon-gi190-negro.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Canon de 135 ml para las impresoras Pixma G1100, G2100, G3100 y G4100.",
    ficha: { "Marca": "Canon (original)", "Código": "GI-190 BK (0667C001)", "Color": "Negro", "Contenido": "135 ml", "Rendimiento": "Hasta 6,000 páginas", "Para": "Canon Pixma G1100, G2100, G3100, G4100 y sus versiones G1110, G2110, G3110 y G4110" }
  },
  {
    id: "tinta-canon-gi190-amarillo", linea: "computo", grupo: "Tinta Canon",
    nombre: "Tinta original Canon Pixma GI-190 - Amarillo", precio: 135, unidad: "botella de 70 ml",
    imagen: "img/canon-gi190-amarillo.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Canon de 70 ml para las impresoras Pixma G1100, G2100, G3100 y G4100.",
    ficha: { "Marca": "Canon (original)", "Código": "GI-190 Y (0670C001)", "Color": "Amarillo", "Contenido": "70 ml", "Rendimiento": "Hasta 7,000 páginas", "Para": "Canon Pixma G1100, G2100, G3100, G4100 y sus versiones G1110, G2110, G3110 y G4110" }
  },
  {
    id: "tinta-canon-gi190-azul", linea: "computo", grupo: "Tinta Canon",
    nombre: "Tinta original Canon Pixma GI-190 - Azul", precio: 135, unidad: "botella de 70 ml",
    imagen: "img/canon-gi190-azul.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Canon de 70 ml para las impresoras Pixma G1100, G2100, G3100 y G4100.",
    ficha: { "Marca": "Canon (original)", "Código": "GI-190 C (0668C001)", "Color": "Azul (cian)", "Contenido": "70 ml", "Rendimiento": "Hasta 7,000 páginas", "Para": "Canon Pixma G1100, G2100, G3100, G4100 y sus versiones G1110, G2110, G3110 y G4110" }
  },
  {
    id: "tinta-canon-gi190-rosa", linea: "computo", grupo: "Tinta Canon",
    nombre: "Tinta original Canon Pixma GI-190 - Rosa", precio: 135, unidad: "botella de 70 ml",
    imagen: "img/canon-gi190-rosa.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Botella de tinta original Canon de 70 ml para las impresoras Pixma G1100, G2100, G3100 y G4100.",
    ficha: { "Marca": "Canon (original)", "Código": "GI-190 M (0669C001)", "Color": "Rosa (magenta)", "Contenido": "70 ml", "Rendimiento": "Hasta 7,000 páginas", "Para": "Canon Pixma G1100, G2100, G3100, G4100 y sus versiones G1110, G2110, G3110 y G4110" }
  },
  {
    id: "cinta-epson-erc38", linea: "computo", grupo: "Cintas",
    nombre: "Cinta original Epson TM-U200 / U220 / U370 - Negro", precio: 16, unidad: "unidad",
    imagen: "img/epson-erc38.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Cinta de tinta original Epson ERC-38 para ticketeras matriciales TM-U200, TM-U220 y TM-U370.",
    ficha: { "Marca": "Epson (original)", "Código": "ERC-38B", "Color": "Negro", "Para": "Epson TM-U200, TM-U210, TM-U220, TM-U230, TM-U300, TM-U370 y TM-U375" }
  },
  {
    id: "cinta-epson-s015631", linea: "computo", grupo: "Cintas",
    nombre: "Cinta original Epson S015631 - Negro", precio: 22, unidad: "unidad",
    imagen: "img/epson-s015631.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Cinta de tinta original Epson para impresoras matriciales LX-350, LX-300+II y LX-300+. Precio por unidad.",
    ficha: { "Marca": "Epson (original)", "Código": "S015631", "Color": "Negro", "Para": "Epson LX-350, LX-300+II, LX-300+ y LX-300" }
  },
  {
    id: "mouse-genius-xg200", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Mouse Genius X-G200 USB - Negro", precio: 30, unidad: "unidad",
    imagen: "img/genius-xg200.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Mouse óptico Genius con conexión USB en color negro, con diseño para juegos y luz roja.",
    ficha: { "Marca": "Genius", "Conexión": "USB, cable de 1.5 m", "Sensor": "Óptico, 1000 dpi", "Botones": "3, con rueda", "Detalle": "Luz LED roja" }
  },
  {
    id: "mouse-iblue-xmk326", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Mouse inalámbrico ergonómico iBlue XMK-326 V2 - Azul", precio: 26, unidad: "unidad",
    imagen: "img/iblue-xmk326.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Mouse inalámbrico azul con diseño ergonómico para uso diario. Se conecta con un receptor USB pequeño.",
    ficha: { "Marca": "iBlue", "Modelo": "XMK-326-BL V2", "Conexión": "Inalámbrica 2.4 GHz, receptor USB", "Sensor": "Óptico, hasta 1600 dpi", "Energía": "1 pila AA" }
  },
  {
    id: "mouse-genius-dx110", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Mouse óptico Genius DX-110 USB - Negro", precio: 15, unidad: "unidad",
    imagen: "img/genius-dx110.webp", fondo: "#cccccc", destacado: false,
    descripcion: "Mouse óptico Genius DX-110 color negro con conexión USB. Sirve para mano derecha o izquierda.",
    ficha: { "Marca": "Genius", "Conexión": "USB, cable de 1.5 m", "Sensor": "Óptico", "Botones": "3, con rueda", "Uso": "Para ambas manos" }
  },
  {
    id: "mouse-iblue-xmk180", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Mouse óptico USB iBlue XMK-180 V2 - Negro con azul", precio: 12, unidad: "unidad",
    imagen: "img/iblue-xmk180.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Mouse óptico USB con diseño clásico, en negro con detalles azules.",
    ficha: { "Marca": "iBlue", "Modelo": "XMK-180-BL V2", "Conexión": "USB, con cable", "Sensor": "Óptico", "Botones": "3, con rueda" }
  },
  {
    id: "teclado-genius-kb100", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Teclado Genius Smart KB-100 USB - Negro", precio: 30, unidad: "unidad",
    imagen: "img/genius-kb100.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Teclado Genius USB en color negro, de tamaño completo y con teclas de función que puedes personalizar.",
    ficha: { "Marca": "Genius", "Conexión": "USB", "Teclas": "Tamaño completo, con teclado numérico", "Extras": "Teclas de función personalizables y resistente a derrames" }
  },
  {
    id: "kit-logitech-mk120", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Kit Logitech MK120 teclado + mouse USB - Negro", precio: 50, unidad: "kit",
    imagen: "img/logitech-mk120.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Combo Logitech con teclado y mouse USB color negro. Lo conectas y funciona, sin instalar nada.",
    ficha: { "Marca": "Logitech", "Teclado": "Tamaño completo, 105 teclas con teclado numérico", "Mouse": "Óptico, 1000 dpi, para ambas manos", "Conexión": "USB, con cable", "Duración": "10 millones de pulsaciones" }
  },
  {
    id: "pad-mouse-silicona", linea: "computo", grupo: "Mouse y teclados",
    nombre: "Pad mouse de silicona con apoyo para muñeca", precio: 15, unidad: "unidad",
    imagen: "img/pad-gel.webp", fondo: "#ffffff", destacado: false,
    descripcion: "Pad mouse cómodo con un cojín suave que apoya la muñeca y reduce el cansancio al usar el mouse muchas horas.",
    ficha: { "Material": "Silicona (gel)", "Apoyo": "Cojín para la muñeca", "Base": "Antideslizante" }
  },

  /* ---------- MÁRMOL ---------- */
  {
    id: "piedra-marmol-blanca", linea: "marmol", grupo: "Blanca",
    nombre: "Piedra de mármol blanca", lema: "Blanco natural con vetas suaves, pulida o sin pulir",
    precio: null, unidad: "pieza",
    imagen: "img/piedra-blanca.webp", textura: "img/textura-piedra-blanca.webp", fondo: "#e6e9ec", destacado: true,
    medidas: [["Grosor", "1 cm"], ["Largo", "de 70 a 90 cm aprox."]],
    opciones: [{ nombre: "Acabado", valores: [
      { valor: "Pulido", nota: "Con brillo, resalta la veta", fotos: ["img/piedra-blanca-pulida-1.webp", "img/piedra-blanca-pulida-2.webp"] },
      { valor: "Sin pulir", nota: "Mate y natural, sin brillo", fotos: ["img/piedra-blanca-sin-pulir-1.webp", "img/piedra-blanca-sin-pulir-2.webp"] }
    ] }],
    descripcion: "Piezas de mármol blanco de 1 cm de grosor, con vetas grises suaves. Las tenemos pulidas, con brillo, y sin pulir, con un acabado mate y natural. Cada piedra es única: la veta y el largo exacto cambian de una pieza a otra.",
    ficha: { "Color": "Blanco con vetas grises", "Grosor": "1 cm", "Largo": "De 70 a 90 cm aproximadamente", "Acabado": "Pulido o sin pulir", "Se vende": "Por pieza" }
  },
  {
    id: "piedra-marmol-gris", linea: "marmol", grupo: "Gris",
    nombre: "Piedra de mármol gris", lema: "Gris claro con vetas, en piezas largas",
    precio: null, unidad: "pieza",
    imagen: "img/piedra-gris.webp", textura: "img/textura-piedra-gris.webp", fondo: "#e6e9ec", destacado: true,
    medidas: [["Grosor", "1 cm"], ["Largo", "de 1 m a 1.30 m aprox."]],
    opciones: [{ nombre: "Acabado", valores: [
      { valor: "Pulido", nota: "Con brillo, resalta la veta", fotos: ["img/piedra-gris-pulida-1.webp", "img/piedra-gris-pulida-2.webp"] },
      { valor: "Sin pulir", nota: "Mate y natural, sin brillo", fotos: ["img/piedra-gris-sin-pulir.webp"] }
    ] }],
    descripcion: "Mármol de tono gris claro con vetas, en piezas largas de 1 cm de grosor: desde 1 m hasta 1.30 m de largo aproximadamente. Lo tenemos pulido y sin pulir. Cada pieza tiene su propia veta, así que la tuya será parecida a la foto, pero no idéntica.",
    ficha: { "Color": "Gris claro con vetas", "Grosor": "1 cm", "Largo": "De 1 m a 1.30 m aproximadamente", "Acabado": "Pulido o sin pulir", "Se vende": "Por pieza" }
  },
  {
    id: "piedra-marmol-gruesa", linea: "marmol", grupo: "Gruesa",
    nombre: "Piedra de mármol gruesa", lema: "Nuestra piedra más gruesa, en gris o blanco",
    precio: null, unidad: "pieza",
    imagen: "img/piedra-gruesa.webp", textura: "img/textura-piedra-gruesa.webp", fondo: "#e6e9ec", destacado: true,
    medidas: [["Grosor", "de 1 a 2 cm"], ["Largo", "de 65 a 86 cm aprox."]],
    opciones: [{ nombre: "Color", valores: [
      { valor: "Gris", nota: "Fondo claro con vetas grises", fotos: ["img/piedra-gruesa-1.webp", "img/piedra-gruesa-2.webp"] },
      { valor: "Blanco", nota: "Fondo blanco más limpio", fotos: ["img/piedra-gruesa-3.webp"] }
    ] }],
    descripcion: "La piedra con más cuerpo de nuestro catálogo: de 1 a 2 cm de grosor y de 65 a 86 cm de largo aproximadamente. La tenemos en color gris y en color blanco. Cuéntanos qué color y cuántas piezas necesitas.",
    ficha: { "Color": "Gris o blanco", "Grosor": "De 1 a 2 cm", "Largo": "De 65 a 86 cm aproximadamente", "Se vende": "Por pieza" }
  }
];

/* =====================================================================
   TRABAJOS A MEDIDA EN MÁRMOL
   Se muestran en la página de Mármol con un botón para cotizar por
   WhatsApp. No tienen precio fijo porque cada pieza se hace a pedido.
   ===================================================================== */

const TRABAJOS = [
  { nombre: "Lobo de mármol", imagen: "img/trabajo-lobo.webp", descripcion: "Tallado a mano con amoladora, en mármol crema o gris. Se hace en varios tamaños, desde 50 cm." },
  { nombre: "Acabados de cocina", imagen: "img/trabajo-cocina.webp", descripcion: "Tablero de cocina con planchas de mármol gris de 2 cm de grosor y 60 cm de ancho. El largo y la forma se hacen a tu medida." },
  { nombre: "Mesa de comedor", imagen: "img/trabajo-mesa-comedor.webp", descripcion: "Con planchas de mármol crema. Modelos caballito, doble 7, pecho paloma, copa y más. Medida de 1.20 m × 80 cm." },
  { nombre: "Mesita de centro", imagen: "img/trabajo-mesita-centro.webp", descripcion: "En mármol crema o gris, modelos doble 7, pecho paloma y caballito. Medida de 80 × 40 cm." },
  { nombre: "Elefante de mármol", imagen: "img/trabajo-elefante.webp", descripcion: "Tallado a mano con amoladora, en mármol crema o gris. Se hace en varios tamaños, desde 50 cm." },
  { nombre: "Placa con nombre", imagen: "img/trabajo-placa-nombre.webp", descripcion: "Placas en mármol gris o crema, con el nombre y el diseño que elijas." },
  { nombre: "Trofeos", imagen: "img/trabajo-trofeos.webp", descripcion: "En mármol crema o gris, de 15 a 30 cm, con el diseño que pidas." },
  { nombre: "Porta lapiceros", imagen: "img/trabajo-porta-lapiceros.webp", descripcion: "En mármol crema o gris, de 10 a 15 cm de alto." },
  { nombre: "Lápida", imagen: "img/trabajo-lapida.webp", descripcion: "Con el nombre y la forma que elijas. La medida más común es 60 × 50 cm, y también se hace a pedido." },
  { nombre: "Altar para imágenes", imagen: "img/trabajo-altar.webp", descripcion: "Para iglesias e instituciones educativas, en mármol gris o crema y en diferentes tamaños." },
  { nombre: "Placa recordatoria de obra", imagen: "img/trabajo-placa-obra.webp", descripcion: "Placas de 1.5 o 2 cm de grosor, de 60 × 80 cm u 80 cm × 1 m, con grabado arenado en alto relieve y el diseño que pidas." }
];
