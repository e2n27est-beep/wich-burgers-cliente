# Wich Burgers · sitio del cliente (demo)

Demo de cómo va a pedir el cliente desde el celular en Wich Burgers (Ituzaingó). Es una maqueta que funciona para mostrarle al local el flujo completo. El sistema real se va a hacer en WordPress + WooCommerce.

**Todos los datos son de ejemplo:** precios, pedidos, clientes y teléfonos son ficticios. El alias de transferencia figura como `[ALIAS DEL LOCAL]`.

## Cómo se usa la demo

- Abrí el sitio en el celular (o en la compu con la ventana angosta).
- El local atiende de **martes a domingo, de 20 a 23 h** (hora de Argentina). Fuera de ese horario se ve el aviso "cerrado" y no deja pedir.
- Para mostrar la demo a cualquier hora, agregá **`?abierto=1`** al final de la dirección. Ejemplo: `.../wich-burgers-cliente/?abierto=1`
- Recorrido: menú → ficha de la burger (tamaño, adicionales, aclaración, cantidad) → **Ver mi pedido** → **Datos y pago** → pedido recibido con su número y el seguimiento.
- El WhatsApp se pide con código de área, sin 0 ni 15 (por ejemplo `11 2345 6789`).

## Conexión con la caja

Este sitio y el panel de la caja (`wich-burgers-caja`) comparten los datos del navegador (`localStorage`) porque están publicados en el mismo dominio de GitHub Pages:

- Un pedido confirmado acá aparece como **Nuevo** en la caja, con sonido.
- Los cambios del Menú de la caja (precios, ofertas, sin stock, promos, productos nuevos) se ven acá sin recargar.
- La pantalla de "pedido recibido" se actualiza sola cuando la caja mueve el pedido.

Para verlo, abrí los dos sitios **en el mismo navegador** (por ejemplo, dos pestañas o dos ventanas). En dos dispositivos distintos no se comunican: eso lo hace el sistema real con su base de datos.

## Detalles técnicos

- HTML, CSS y JavaScript sin frameworks ni compilación. GitHub Pages lo sirve tal cual.
- `js/data.js` tiene el menú, las promos y los pedidos de ejemplo. Es idéntico en los dos sitios y se carga en `localStorage` la primera vez. El botón **Reiniciar demo** del panel vuelve a esos datos.
- Fuentes (Fredoka, Montserrat y Anton, licencia OFL) e imágenes incluidas en el sitio. No usa CDNs ni Google Fonts.
- Para probarlo en la compu: `python -m http.server` dentro de la carpeta que contiene los dos sitios, y abrir `http://localhost:8000/wich-burgers-cliente/?abierto=1`.
