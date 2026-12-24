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

### Azúcar & Amor (`azucar-y-amor/`)
- Pastelería artesanal, Zona Oeste. Estilo: chocolate + crema + caramelo, lluvia de granas, carrito que arma el pedido para WhatsApp.
- Publicado: https://mis-paginas.christiangomez081976.workers.dev (Worker `mis-paginas`, Root directory `/`, usa `wrangler.jsonc` de la raíz).
- Vista previa en Claude: https://claude.ai/artifact/74LWuB4syUZBWeKdWN4kiv
- FALTA: número de WhatsApp (variable `WA` en el script, hoy vacía), menú real con precios (los productos actuales son de ejemplo), fotos de productos, dominio propio.
- La versión vieja de ChatGPT pide login: los clientes no la pueden ver.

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
