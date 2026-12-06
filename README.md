# cuaderno personal y regalos — Ilianis Thais

Esta página la hice a mano con HTML, CSS y JavaScript vanilla. Es mi pequeño cuaderno personal donde comparto mi historia y dejo algunos regalos gratuitos para que cualquiera pueda personalizarlos y regalarlos.

## Estructura de archivos

- `index.html`: estructura principal de la página.
- `styles.css`: paleta clara/oscura, tipografías (`Fraunces`, `Inter`, `Caveat`) y maquetación.
- `script.js`: carga de `datos.json`, buscador en vivo, filtro por categoría, botón sorpresa, modo oscuro y control de descargas.
- `datos.json`: catálogo con los regalos disponibles (`id`, `nombre`, `emoji`, `descripcion`, `tipo`, `archivo`, `formato`).
- `regalos/`: carpeta donde se guardan los archivos descargables.

## Cómo añadir un regalo nuevo

1. Sube el archivo (`.zip`, `.pdf` o `.html`) a la carpeta `regalos/`.
2. Añade una entrada nueva en `datos.json` siguiendo el mismo formato.

## Cómo publicarlo en GitHub Pages

1. Sube todos los archivos a un repositorio en GitHub.
2. Ve a **Settings → Pages**, selecciona la rama `main` y la carpeta `/ (root)` y guarda.
3. Si alguien intenta descargar un archivo que todavía no está subido en `regalos/`, la página muestra un aviso amable con el correo `ilianisp011@gmail.com`.
