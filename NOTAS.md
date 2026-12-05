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
- Publicado: https://taller-movil.christiangomez081976.workers.dev (Worker `taller-movil`, Root directory `taller-movil`).
- Vista previa en Claude: https://claude.ai/artifact/5g5sBDmcKrBbMHvfp2BTWM
- Ficha de Google: https://share.google/uNMfP7MrU2tkia90Y (enlazada en contacto y en sameAs).
- Pendiente (Christian lo pasa después): zonas de atención, horarios, fotos de trabajos, opiniones, redes.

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
- 04/12/2026: se agregó a Cloudflare (plan Free). Nameservers `kimora.ns.cloudflare.com` y `nolan.ns.cloudflare.com` cargados en DonWeb. Esperando que Cloudflare lo marque como Active.
- Paso final cuando esté Active: en la zona, borrar los 2 registros A (172.66.3.26 y 162.159.143.30) y el CNAME `www` que apuntan a ChatGPT. Después, en el Worker `taller-movil` → Domains → agregar `tallermovilchristian.com.ar` y `www.tallermovilchristian.com.ar`. El TXT `_cf-custom-host...` de ChatGPT se puede borrar.

## Cómo se publica
- Cada cambio en `main` se publica solo en Cloudflare (ver README.md).
