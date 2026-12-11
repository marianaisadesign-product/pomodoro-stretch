// The break window. The break itself is timed by the worker; this page only
// walks through the routine, one exercise at a time, and shows what comes next.
const $ = (id) => document.getElementById(id);
const t = (k, sub) => chrome.i18n.getMessage(k, sub) || k;
const LANG = chrome.i18n.getUILanguage().toLowerCase().startsWith('es') ? 'es' : 'en';
const C = 948.8;

document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
document.documentElement.lang = LANG;

let S = null, routine = [], forCycle = null;
let idx = 0, stepEnds = 0, frozen = null, sideChimed = false;
let fig = null, figFor = null, figStart = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)');

function showFigure(id) {
  if (figFor === id) return;
  figFor = id; figStart = performance.now();
  fig = FIGURES[id] ? figureSVG(id) : null;
  $('fig').replaceChildren(...(fig ? [fig.svg] : []));
  if (fig) fig.draw(fig.at(0));
}
(function animate(now) {
  if (fig && !still.matches && !(S && S.paused)) fig.draw(fig.at(now - figStart));
  if (fig && still.matches) fig.still();
  requestAnimationFrame(animate);
})(performance.now());

const send = (cmd, extra = {}) => new Promise((ok) => chrome.runtime.sendMessage({ cmd, ...extra }, (s) => { S = s; ok(s); }));
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const copy = (e) => e[LANG];

function beginStep(i) {
  idx = i; sideChimed = false; frozen = null;
  if (idx < routine.length) stepEnds = Date.now() + routine[idx].secs * 1000;
}

function nextStep() {
  if (idx < routine.length) send('chime', { kind: 'tick' });
  beginStep(idx + 1);
}

function syncRoutine() {
  if (S.phase === 'break' && forCycle !== `${S.cycle}-${S.long}`) {
    forCycle = `${S.cycle}-${S.long}`;
    routine = routineFor(S.cycle, S.long);
    $('bar').innerHTML = routine.map(() => '<i></i>').join('');
    beginStep(0);
  }
}

function showDone(label, title, body, focusBtn) {
  $('routine').classList.add('hidden'); $('nextRow').classList.add('hidden');
  $('doneView').classList.remove('hidden');
  $('doneLabel').textContent = label; $('doneTitle').textContent = title; $('doneBody').textContent = body;
  $('focusBtn').classList.toggle('hidden', !focusBtn);
  $('focusBtn').textContent = t('startFocus');
  $('skipBreak').classList.toggle('hidden', S.phase !== 'break');
}

function frame() {
  if (!S) return;
  syncRoutine();

  if (S.phase === 'break') {
    const left = S.paused ? S.remainMs : S.endsAt - Date.now();
    $('breakLeft').textContent = t('breakLeft', [fmt(left)]);
  } else {
    $('breakLeft').textContent = '';
  }

  if (S.phase === 'idle') return showDone(t('breakOver'), t('backTitle'), t('backBody'), true);
  if (S.phase === 'focus') return showDone(t('focus'), t('focusTitle'), t('focusBody'), false);
  if (idx >= routine.length) return showDone(t(S.long ? 'longBreak' : 'break'), t('restTitle'), t('restBody'), false);

  $('routine').classList.remove('hidden'); $('nextRow').classList.remove('hidden');
  $('doneView').classList.add('hidden'); $('skipBreak').classList.remove('hidden');

  // the step clock stops while the break is paused
  if (S.paused && frozen == null) frozen = Math.max(0, stepEnds - Date.now());
  if (!S.paused && frozen != null) { stepEnds = Date.now() + frozen; frozen = null; }

  const ex = routine[idx];
  const leftMs = frozen != null ? frozen : stepEnds - Date.now();
  const frac = Math.max(0, Math.min(1, leftMs / (ex.secs * 1000)));
  if (ex.sides && !sideChimed && frac <= 0.5) { sideChimed = true; send('chime', { kind: 'side' }); }
  if (leftMs <= 0 && frozen == null) return nextStep();

  showFigure(ex.id);
  const [name, how] = copy(ex);
  $('stepLabel').textContent = t('stepOf', [String(idx + 1), String(routine.length)]);
  $('area').textContent = t('area_' + ex.area);
  $('secs').textContent = fmt(leftMs);
  $('ringCap').textContent = S.paused ? t('paused') : '';
  $('arc').style.strokeDashoffset = String(C * (1 - frac));
  $('name').textContent = name;
  $('how').textContent = how;
  $('side').textContent = ex.sides ? t(frac > 0.5 ? 'sideOne' : 'sideTwo') : '';
  [...$('bar').children].forEach((b, i) => {
    b.className = i < idx ? 'done' : (i === idx ? 'now' : '');
    if (i === idx) b.style.setProperty('--p', `${(1 - frac) * 100}%`);
  });
  const nx = routine[idx + 1];
  $('nextName').textContent = nx ? copy(nx)[0] : t('restTitle');
  $('act').textContent = t(nx ? 'nextShort' : 'finish');
}

$('act').addEventListener('click', nextStep);
$('focusBtn').addEventListener('click', async () => { await send('start'); window.close(); });
$('skipBreak').addEventListener('click', () => send('skip'));
$('close').addEventListener('click', () => window.close());
document.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && S?.phase === 'break') nextStep(); });

chrome.storage.onChanged.addListener(() => send('get'));
send('get').then(frame);
setInterval(frame, 200);
