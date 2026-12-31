# Mis páginas

Cada carpeta es un sitio independiente, listo para publicar tal cual (HTML estático, sin compilar).

| Carpeta | Sitio | Dominio |
|---|---|---|
| `taller-movil/` | Taller Móvil, mecánica a domicilio | tallermovilchristian.com.ar |
| `azucar-y-amor/` | Azúcar & Amor, pastelería artesanal | (a definir) |

## Publicación

Cloudflare Workers, uno por sitio, conectados a este repositorio (cada cambio en `main` se publica solo):

| Worker | Root directory | Configuración |
|---|---|---|
| `mis-paginas` | `/` | `wrangler.jsonc` → publica `azucar-y-amor/` y la API `azucar-api/` |
| `taller-movil` | `taller-movil` | `taller-movil/wrangler.jsonc` |
