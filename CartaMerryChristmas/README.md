# Carta de Navidad para Maritza (Mi mona hermosa)

Proyecto web estático listo para desplegar en **GitHub Pages**.

## Estructura

- `index.html` — Página principal con sobre interactivo, carta de agradecimiento, galería de fotos y sorpresa de regalo ("abajo del televisor").
- `styles.css` — Estilos responsivos (optimizados para celular y escritorio).
- `script.js` — Animaciones del sobre, nieve sutil, lightbox de fotos y confeti dorado.
- `assets/img/` — Las 5 fotos ya enderezadas (EXIF corregido) y optimizadas para carga rápida (~1.3 MB total).
- `assets/audio/` — Canción de fondo (*High On Life — Martin Garrix feat. Bonn*, ~3.5 MB), que inicia suavemente al abrir el sobre.
- `.gitignore` — Excluye los archivos originales pesados (`.MP4` y `.jpg` sin comprimir) para que el repositorio sea liviano y se suba sin errores a GitHub.

## Personalizar tu firma

Si quieres poner tu nombre en la firma, edita la línea en `index.html`:
```html
<p class="sig-name">Quien te ama inmensamente</p>
```

## Cómo desplegar en GitHub Pages

```powershell
git init
git add .
git commit -m "Carta de Navidad para Maritza"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

Luego en GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)` → Save**.
