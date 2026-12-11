// Pure view: reads state from the worker, sends commands, keeps no truth of its own.
const $ = (id) => document.getElementById(id);
const t = (k) => chrome.i18n.getMessage(k) || k;
const C = 948.8;
let S = null;

document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
document.documentElement.lang = chrome.i18n.getUILanguage();

const send = (cmd, extra = {}) => new Promise((ok) => chrome.runtime.sendMessage({ cmd, ...extra }, (s) => { S = s; render(); ok(s); }));

const fmt = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
};

function render() {
  if (!S) return;
  const idle = S.phase === 'idle';
  const p = S.presets[S.preset];
  const left = idle ? p.focus * 60000 : (S.paused ? S.remainMs : S.endsAt - Date.now());
  const frac = idle ? 1 : Math.max(0, Math.min(1, left / S.totalMs));

  $('big').textContent = fmt(left);
  $('arc').style.strokeDashoffset = String(C * (1 - frac));
  $('arc').setAttribute('stroke', S.phase === 'break' ? '#8e8e8e' : '#000');

  let cap = 'ready';
  if (S.phase === 'focus') cap = 'focus';
  if (S.phase === 'break') cap = S.long ? 'longBreak' : 'break';
  if (idle && S.afterBreak) cap = 'breakOver';
  $('cap').textContent = t(S.paused ? 'paused' : cap);

  [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i < S.setDone));

  document.querySelectorAll('[data-preset]').forEach((b) => {
    b.setAttribute('aria-checked', String(b.dataset.preset === S.preset));
    b.setAttribute('aria-disabled', String(!idle));
  });
  document.querySelectorAll('[data-sound]').forEach((b) => b.setAttribute('aria-checked', String((b.dataset.sound === '1') === S.sound)));
  document.querySelectorAll('[data-win]').forEach((b) => b.setAttribute('aria-checked', String((b.dataset.win === '1') === S.openBreak)));

  $('go').textContent = t(idle ? 'start' : (S.paused ? 'resume' : 'pause'));
  $('skip').classList.toggle('hidden', idle);
  $('reset').classList.toggle('hidden', idle && S.setDone === 0 && !S.afterBreak);
  $('stretches').classList.toggle('hidden', S.phase !== 'break');
}

$('go').addEventListener('click', () => {
  if (!S) return;
  send(S.phase === 'idle' ? 'start' : (S.paused ? 'resume' : 'pause'));
});
$('skip').addEventListener('click', () => send('skip'));
$('reset').addEventListener('click', () => send('reset'));
$('stretches').addEventListener('click', () => send('openBreak'));
document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => send('set', { preset: b.dataset.preset })));
document.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => send('set', { sound: b.dataset.sound === '1' })));
document.querySelectorAll('[data-win]').forEach((b) => b.addEventListener('click', () => send('set', { openBreak: b.dataset.win === '1' })));

chrome.storage.onChanged.addListener(() => send('get'));
send('get');
setInterval(render, 500);
