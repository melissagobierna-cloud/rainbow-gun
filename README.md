# MEOWL AURA (Rainbow Gun) — Ecosistema Fullscreen (FSC)

Experiencia 3D interactiva con **Meowl**, accesorios intercambiables (**Walther P88**, **Violín**, **Cerveza**), fuegos artificiales arcoíris y sistema completo de cuentas y **Regalos de Fin de Año 2027**.

## Reglas de MEOWL AURA
1. **Cualquier usuario puede dejar un regalo sin necesidad de cuenta** (visitando `?code=<usuario>` o ingresando el usuario destinatario en el panel de regalos).
2. **No puedes dejarte autoregalos** (validado en interfaz y bloqueado en servidor tanto por sesión JWT como por navegador/dispositivo).
3. **Si quieres recibir regalos debes tener una cuenta** (registro/login persistente en MongoDB, paralelo a `jpconnect`, con cielo persistente, bandeja de regalos, progreso de Aura, accesorios y foto con marco dorado).

## Estructura del proyecto (estándar FSC)
```text
rainbow-gun/
├── server.js               # Backend Express (Puerto 3265, BASE_PATH=/rainbowgun)
├── models/                 # Modelos Mongoose (User, Gift)
├── middleware/             # Autenticación JWT y control de dispositivo anti-autoregalo
├── routes/                 # API auth, gifts/sky y contrato /api/fsc/assets
├── public/                 # Todo el frontend (HTML/CSS/JS separados + Three.js + modelos 3D)
│   ├── index.html
│   ├── css/style.css
│   ├── js/
│   │   ├── config.js       # window.CONFIG (auto-detecta local vs VPS/producción)
│   │   ├── auth.js         # Cliente del sistema de usuarios y regalos
│   │   ├── app.js          # Escena 3D Three.js + lógica interactiva
│   │   └── vendor/         # Three.js 0.145.0 local (sin importmap inline)
│   ├── meowls-gif/
│   └── *.glb / *.png
├── tests/                  # Pruebas automatizadas de API y cumplimiento FSC
├── install.bat             # Instalación de dependencias + creación de .env
├── run.bat                 # Libera SOLO el puerto 3265 y levanta npm run dev
├── .env.example            # Plantilla de variables de entorno
└── deploy_scripts/         # Scripts de deploy dual-hosting VPS + FTP (gitignored)
```

## Ejecución en local
```bat
install.bat
run.bat
```
- App local: `http://localhost:3265/rainbowgun/`
- Healthcheck: `http://localhost:3265/rainbowgun/health`

## Pruebas automatizadas
```bash
npm run test:compliance
npm test
```

## Producción
- Sitio público: `https://fullscreencode.com/rainbowgun/`
