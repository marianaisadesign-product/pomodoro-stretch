# Pausa

**A focus timer that makes you get up.** Work in blocks; when a block ends, a small window opens with a short, guided routine of stretches — one movement at a time, each with its own countdown. Free, open source, no account, no tracking.

![The twelve exercises, animated](docs/exercises.gif)

## The premise

A Pomodoro timer tells you to take a break and then leaves you alone with it, and alone with it most people check their phone. A break only helps if you actually move. Some companies put stretch prompts on warehouse and office screens for this reason: people get up when something tells them *what* to do, not just *that* they should stop.

Pausa does the second part. The break is not a countdown, it is a routine: look far away, roll your shoulders, stand up, stretch the front of your thighs. It is different every break, and every four blocks the long break adds a walk.

## How it works

- **Three rhythms:** 25 · 5, 50 · 10 or 90 · 15. Every fourth break is a long one (15, 20 or 25 minutes).
- **The break window** opens on its own and walks through four exercises, each shown as a small animated line figure inside the countdown ring, (seven on a long break), always starting with the eyes. A soft chime marks each new exercise, and the halfway point on the ones done on both sides.
- **Sound** is synthesised with Web Audio in an offscreen document: two bell tones, falling when it is time to stop and rising when the break ends. No audio files ship with the extension, and it can be switched off.
- **The next focus block starts when you press it**, not automatically. Coming back to work is a decision.

## The figures

Each movement is drawn as a line figure animated between key poses (`figures.js`): plain SVG updated on every frame, no video or image files. With *reduce motion* turned on in the system, the figure holds still on the key pose.

## Architecture

Same rules as [Awake](https://github.com/marianaisadesign-product/awake):

1. **State lives in `chrome.storage.local`, not in a variable.** The MV3 service worker is suspended when idle; the popup and the break window are pure views.
2. **One `when` alarm ends each phase on time**, and a one-minute heartbeat keeps the toolbar badge current.
3. **`chrome.runtime.onStartup` resets the timer.** A focus block from a browser session days ago is not one anybody still wants running.
4. **The routine is derived from the cycle number**, so it never has to be stored and the views always agree.

## Privacy

Permissions: `alarms`, `storage`, `notifications`, `offscreen` — and **no host permissions**, so Pausa cannot read or touch any page you visit. Nothing is collected or sent anywhere. Full policy: [PRIVACY.md](PRIVACY.md).

## Safety

The movements are gentle desk stretches, not a workout. Move within comfort and stop if anything hurts. Pausa is not medical advice.

## Languages

English and Spanish, taken from Chrome's language via `chrome.i18n`.

## Running it

`chrome://extensions` → turn on Developer mode → **Load unpacked** → pick the `extension/` folder.

## Licence

MIT. Built by [Mariana Isa](https://www.linkedin.com/in/marianaisa).
