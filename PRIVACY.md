# Privacy policy — Pomodoro Stretch

*Last updated: 11 December 2026*

Pomodoro Stretch is a free, open-source Chrome extension: a focus timer whose breaks open a short, guided routine of stretches.

## What Pomodoro Stretch collects

**Nothing.** Pomodoro Stretch does not collect, transmit, sell or share any personal data or usage data. It has no account, no analytics, no advertising, no tracking and no server.

## What Pomodoro Stretch stores on your device

The timer state and your settings (rhythm, sound on or off, stretch window on or off, how many focus blocks you have finished in the current set) are saved with `chrome.storage.local`. This data stays on your device, is never sent anywhere, and is only used to run the timer. Removing the extension deletes it.

## Permissions

| Permission | Why |
|---|---|
| `alarms` | To end each focus block and break on time, and refresh the countdown on the toolbar icon. |
| `storage` | To remember the timer and your settings on your device. |
| `notifications` | To tell you when a break starts and when it ends. |
| `offscreen` | To play the chime. Chrome extensions can only play sound from an offscreen document. The chime is generated on the spot; no audio is recorded or sent. |

Pomodoro Stretch requests **no host permissions**: it cannot read, see or change any web page you visit. You can check this in [`extension/manifest.json`](extension/manifest.json).

## Health

The stretches are gentle desk movements, not medical advice. Move within comfort and stop if anything hurts.

## Changes and contact

Any change to this policy will be published in this file, with its history visible in the repository. Questions: [open an issue](https://github.com/marianaisadesign-product/pomodoro-stretch/issues).

---

# Política de privacidad — Pomodoro Stretch

*Última actualización: 11 de diciembre de 2026*

**Pomodoro Stretch no recopila nada.** No recoge, envía, vende ni comparte datos personales ni de uso. No tiene cuentas, analytics, publicidad, rastreo ni servidor.

Lo único que guarda es el estado del temporizador y tus ajustes, en `chrome.storage.local`, dentro de tu equipo. Nada de eso sale de tu dispositivo, y se borra al quitar la extensión.

Usa cuatro permisos —`alarms`, `storage`, `notifications` y `offscreen` (este último solo para reproducir el sonido)— y **ningún permiso de host**: no puede leer ni modificar las páginas que visitás.

Los estiramientos son movimientos suaves, no consejo médico. Movete sin forzar y, si algo duele, pará.

Consultas: [abrí un issue](https://github.com/marianaisadesign-product/pomodoro-stretch/issues).
