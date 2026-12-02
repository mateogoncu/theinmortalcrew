# The Inmortal Crew · mockup del catálogo

Mockup navegable del sitio del club: catálogo de tandas para socios + panel admin para publicarlas.
Es un sitio estático (HTML/CSS/JS sin build), listo para **GitHub Pages**.

## Qué se puede probar

Arriba a la derecha está el selector **Ver como: Socio / Admin**.

**Socio**
- Catálogo con filtros (tipo, momento del día, efectos, sabores, THC mínimo, ocultar agotadas), búsqueda y orden.
- Botón `+ 1 g` y atajos `+5 / +10 / +25` en cada variedad (las agotadas no se pueden pedir); el pedido avisa del límite mensual.
- Ficha de cada variedad: galería, THC, sabores, efectos, terpenos, ficha de cultivo (fechas, sala, luz, CO₂…) y la bitácora/blog con texto, fotos y videos.
- "Copiar pedido": copia la lista al portapapeles para pegarla en WhatsApp (o la abre directo en WhatsApp).
- "Modo volado": más humo con bocanadas, distorsión ondulada en las imágenes, colores que rotan.

**Admin**
- Panel para marcar cada variedad como disponible/agotada, publicar/ocultar y borrar.
- "Nueva tanda" con editor por secciones y vista previa en vivo de la tarjeta.
- "＋ Nueva tanda" en una variedad existente copia su perfil: solo hay que cargar las fechas y lo nuevo de la tanda.
- Subida de fotos (portada y bitácora), bloques de texto/imagen/video (links de YouTube).
- Ajustes: nombre del club, número de WhatsApp, límite mensual, saludo del mensaje.

> Los cambios del admin se guardan en el `localStorage` del navegador (es un mockup, no hay servidor).
> "Restablecer los datos de ejemplo" al pie del panel vuelve todo a cero.

## Publicar en GitHub Pages

```bash
git remote add origin git@github.com:<usuario>/theinmortalcrew.git
git push -u origin main
```
En GitHub: *Settings → Pages → Deploy from a branch → `main` / root*. Queda en
`https://<usuario>.github.io/theinmortalcrew/`.

## Para la versión real
- Base de datos + login para admins (p. ej. Supabase o Firebase) en lugar de `localStorage`.
- Almacenamiento de fotos y videos (el mismo Supabase Storage / Cloudinary).
- El catálogo y el flujo de pedido por WhatsApp quedan iguales.

## Archivos
- `index.html` — estructura y barra superior
- `assets/styles.css` — estilos
- `assets/app.js` — catálogo, ficha, carrito, panel admin y editor
- `assets/fx.js` — humo, chalas flotando y explosiones de hojas
- `assets/data.js` — variedades de ejemplo (las de las fichas originales)
