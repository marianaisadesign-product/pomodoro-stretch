# Pomodoro Stretch

**Stay focused on your tasks. Then take care of your body.** A Pomodoro timer for Chrome where every break opens a short, guided routine of stretches — one movement at a time, each with an animated figure and its own countdown. Free, open source, no account, no tracking.

![The twelve exercises, animated](docs/exercises.gif)

## The premise

Focus and rest are not opposites; one pays for the other. The Pomodoro technique has always known half of this: work in short, undivided blocks, then stop. But a timer that only says *stop* leaves you alone with the break, and alone with it most people pick up their phone. Their eyes, neck and back get no break at all.

The places that take this seriously don't just stop work, they say what to do with the pause:

- **In Japan, *rajio taisō*** — a few minutes of calisthenics set to music on the radio — has been part of daily life since 1928. Every morning at 6:30, people do it together in parks, schools and workplaces; in a 2023 survey more than 20 million people said they practise it at least once a week. ([AP, via The Star](https://www.thestar.com.my/lifestyle/health/2026/05/09/waking-up-to-radio-guided-exercise))
- **Amazon's *WorkingWell* programme** (2021) added dedicated spaces for voluntary stretching to its operations sites, and short on-screen prompts with stretching recommendations and breathing exercises. ([GeekWire](https://www.geekwire.com/2021/amazon-rolling-workingwell-program-reduce-injuries-among-operations-employees/))

Pomodoro Stretch brings that idea to a desk: the break is not a countdown, it is a routine. Look far away, roll your shoulders, stand up, stretch the front of your thighs. It is different every break, and every fourth break is a long one that ends with a walk.

## How it works

- **Three rhythms:** 25 · 5, 50 · 10 or 90 · 15. Every fourth break is a long one (15, 20 or 25 minutes).
- **The break window** opens on its own and walks through four exercises (seven on a long break), always starting with the eyes. Each one is shown as an animated figure inside the countdown ring.
- **Sound** is a soft two-tone bell synthesised with Web Audio: falling when it is time to stop, rising when the break ends, and a gentle tick between exercises and at the halfway point of the ones done on both sides. No audio files; it can be switched off.
- **The next focus block starts when you press it**, not automatically. Coming back to work is a decision.

## The figures

Each figure is a small skeleton with fixed bone lengths, posed with joint angles and animated between key poses (`figures.js`). Limbs never stretch mid-movement and every joint swings on an arc. The drawing style follows the 1972 Munich pictograms: a solid detached head, a heavy torso, round-capped limbs, the far side in grey. Plain SVG, no video or image files; with *reduce motion* on, the figure holds still on the key pose.

## Architecture

1. **State lives in `chrome.storage.local`, not in a variable.** The MV3 service worker is suspended when idle; the popup and the break window are pure views.
2. **One `when` alarm ends each phase on time**, and a one-minute heartbeat keeps the toolbar badge current.
3. **`chrome.runtime.onStartup` resets the timer.** A focus block from a browser session days ago is not one anybody still wants running.
4. **The routine is derived from the cycle number**, so it never has to be stored and every view agrees.

## Privacy

Permissions: `alarms`, `storage`, `notifications`, `offscreen` (only to play the chime) — and **no host permissions**, so the extension cannot read or touch any page you visit. Nothing is collected or sent anywhere. Full policy: [PRIVACY.md](PRIVACY.md).

## Safety

The movements are gentle desk stretches, not a workout. Move within comfort and stop if anything hurts. This is not medical advice.

## Languages

English and Spanish, taken from Chrome's language via `chrome.i18n`.

## Running it

`chrome://extensions` → turn on Developer mode → **Load unpacked** → pick the `extension/` folder.

## Licence

MIT. Built by Mariana Isa. Sibling project: [Awake](https://github.com/marianaisadesign-product/awake).
