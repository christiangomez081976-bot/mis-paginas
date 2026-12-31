# Notas del proyecto

Estado y decisiones, para retomar en cualquier conversación sin repetir nada.

## Preferencias de Christian
- Habla en español rioplatense (voseo). Explicaciones simples, paso a paso, sin tecnicismos.
- Le gustan las animaciones llamativas y un look moderno. Pidió mejorar el diseño y arreglar errores.
- No inventar datos del negocio (precios, zonas, horarios, opiniones): pedírselos.

## Sitios

### Taller Móvil (`taller-movil/`)
- Mecánica a domicilio. WhatsApp 11 4915-6110 (5491149156110).
- Estilo: negro + rojo, tacómetro animado en el hero, servicios desplegables, marcas en marquesina.
- Lleva Google Ads `AW-18397959685` con conversión en cada clic a wa.me. No sacarlo.
- Publicado: https://tallermovilchristian.com.ar (también taller-movil.christiangomez081976.workers.dev; Worker `taller-movil`, Root directory `taller-movil`).
- Vista previa en Claude: https://claude.ai/artifact/5g5sBDmcKrBbMHvfp2BTWM
- Ficha de Google: https://share.google/uNMfP7MrU2tkia90Y (enlazada en contacto y en sameAs).
- Horarios (de la ficha de Google): lunes a sábado 8 a 20 h, domingo cerrado. En la tarjeta de contacto, con aviso "Abierto/Cerrado ahora" según la hora de Argentina, y en el JSON-LD.
- Galería "Trabajos" (entre Cómo trabajo y Marcas): 9 fotos de la ficha de Google en `taller-movil/fotos/` (achicadas a 1200 px), con visor al tocar.
- Zonas (23/12/2026): CABA y toda la provincia; sobre todo zona oeste (Moreno, Merlo, Morón) y zona norte (Vicente López, Munro, San Isidro, San Fernando, Tigre, Nordelta, Pilar). En título, descripción, hero, preguntas, contacto y JSON-LD.
- Christian pidió: en toda lista de zonas o servicios, cerrar con "y más" o "consultá por tu zona", para que nadie crea que no llega.
- Botón Llamar (tel:) en la tarjeta de contacto.
- Pendiente (Christian lo pasa después): opiniones, redes.

### Azúcar & Amor (`azucar-y-amor/` + API en `azucar-api/`)
- Pastelería artesanal, Buenos Aires, Zona Oeste. Estilo: chocolate + crema + caramelo, lluvia de granas.
- Publicado: https://mis-paginas.christiangomez081976.workers.dev (Worker `mis-paginas`, Root directory `/`, usa `wrangler.jsonc` de la raíz).
- WhatsApp 11 2869-9007 (5491128699007). Mail mia.ayeagostino@gmail.com. Tienen que estar siempre a la vista.
- **`datos.js`**: contacto, menú (con `precio:` opcional por producto) y envíos por zona. Es lo que se toca para cambiar productos o precios.
- Personalizados: torta (1 a 5 pisos; 20/18/16/14/12 cm, cada piso más chico que el de abajo; bizcochuelo por piso), cupcakes y galletitas royal icing. Piden foto o texto de referencia. El precio se manda por WhatsApp o mail.
- Pedidos, cuentas y sesiones en D1 `azucar-y-amor` (esquema en `azucar-api/esquema.sql`); fotos en KV `azucar-y-amor-fotos`. No manda mails sola: el cliente envía el mensaje ya escrito.
- Panel: `/panel` (pedidos, clientes y mails). La dueña elige la contraseña con un link de activación de un solo uso. No guardar códigos en este repo, es público.
- Foto de portada: Unsplash (Summer Time, licencia libre), enlazada; si falla se ve `hero.jpg`.
- Envíos: estimados. El 31/12/2026 Christian pidió subirlos: Oeste 9.000, CABA 12.000, cerca 14.000, resto 18.000.
- No venden alfajores.
- FALTA: precios, fotos propias, confirmar envíos, confirmar si van Doble chocolate / Red velvet / Pistacho y los boxes (venían del menú de ejemplo), dominio propio.

### CheColchón
- Todavía no rehecho. Original: https://colchones-mayorista.christiangomez197608.chatgpt.site (catálogo Arcoíris, 178 variantes con precios, carrito, envíos desde CABA con mapa).

## Dominio tallermovilchristian.com.ar
- Registrado en DonWeb (solo dominio, sin hosting). Vence 21/08/2027.
- Antes apuntaba a la página de ChatGPT.
- 04/12/2026: pasado a Cloudflare (nameservers kimora/nolan.ns.cloudflare.com en DonWeb). Registros viejos de ChatGPT borrados, dominio desconectado en ChatGPT Sites.
- Conectado como Custom Domain al Worker `taller-movil`: `tallermovilchristian.com.ar` y `www.tallermovilchristian.com.ar`. Funcionando con la página nueva.
- No tocar la "Zona DNS" de DonWeb: ya no se usa (manda Cloudflare).

## Cómo se publica
- Cada cambio en `main` se publica solo en Cloudflare (ver README.md).
