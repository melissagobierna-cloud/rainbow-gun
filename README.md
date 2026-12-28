# Meowl & Rainbow P88

Página web interactiva en 3D (lista para GitHub Pages) con **Meowl** en el centro y la **Walther P88** a su lado bajo un cielo celeste claro. Al pulsar el botón **START**, Meowl da giros de **360°** y baila al ritmo mientras la pistola dispara brillos multicolores arcoíris que alteran el cielo de forma aleatoria.

## Archivos
- `index.html` — Estructura de la página e importación de Three.js
- `style.css` — Estilos modernos tipo glassmorphism y botón arcoíris
- `app.js` — Escena 3D, carga de ambos modelos `.glb`, giro/baile de Meowl, partículas arcoíris, cielo celeste reactivo y audio opcional
- `meowl.glb` — Modelo 3D de Meowl
- `walther_p88_gun.glb` — Modelo 3D de la Walther P88

## Cómo publicarlo en GitHub Pages
1. Crea un repositorio nuevo y público en GitHub (por ejemplo `meowl-rainbow-p88`).
2. Sube los 5 archivos (`index.html`, `style.css`, `app.js`, `meowl.glb`, `walther_p88_gun.glb`) a la rama `main`.
3. Ve a **Settings → Pages**.
4. En **Source**, selecciona `Deploy from a branch`, elige la rama `main` y carpeta `/ (root)`, y pulsa **Save**.
5. En unos minutos tu página estará disponible en `https://<tu-usuario>.github.io/meowl-rainbow-p88/`.
