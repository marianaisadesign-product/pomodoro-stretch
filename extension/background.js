// Pomodoro Stretch — service worker.
// Truth lives in chrome.storage.local, never in a variable: the MV3 worker is
// suspended whenever it is idle. The popup and the break window are pure views.

const PRESETS = {
  '25': { focus: 25, brk: 5, long: 15 },
  '50': { focus: 50, brk: 10, long: 20 },
  '90': { focus: 90, brk: 15, long: 25 },
};
const LONG_EVERY = 4;
const MIN = 60000;

const DEFAULT = {
  phase: 'idle',        // 'idle' | 'focus' | 'break'
  long: false,          // current break is the long one
  paused: false,
  endsAt: null,         // ms timestamp while running
  remainMs: null,       // ms left while paused
  totalMs: null,        // length of the current phase
  setDone: 0,           // focus blocks finished in this set (0..3)
  cycle: 0,             // focus blocks finished since start (picks the routine)
  afterBreak: false,    // idle because a break just ended
  preset: '25',
  sound: true,
  openBreak: true,
  breakWin: null,
};

const get = async () => ({ ...DEFAULT, ...(await chrome.storage.local.get('s')).s });
const put = (s) => chrome.storage.local.set({ s });
const t = (k, sub) => chrome.i18n.getMessage(k, sub) || k;

// ---------- sound (an offscreen document is the only place a worker can play audio)
async function chime(kind) {
  const s = await get();
  if (!s.sound) return;
  try {
    const has = await chrome.offscreen.hasDocument();
    if (!has) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html', reasons: ['AUDIO_PLAYBACK'], justification: 'Play the timer chime',
      });
    }
    await chrome.runtime.sendMessage({ target: 'offscreen', kind });
  } catch (e) { /* a missing chime must never break the timer */ }
}

// ---------- toolbar
async function paint(s) {
  s = s || await get();
  const running = s.phase !== 'idle';
  const v = running ? 'on' : 'off';
  await chrome.action.setIcon({ path: { 16: `icons/${v}-16.png`, 32: `icons/${v}-32.png`, 48: `icons/${v}-48.png`, 128: `icons/${v}-128.png` } });
  let text = '';
  if (running) {
    const left = s.paused ? s.remainMs : Math.max(0, s.endsAt - Date.now());
    text = s.paused ? '||' : String(Math.ceil(left / MIN));
  }
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: s.phase === 'break' ? '#8e8e8e' : '#000000' });
  if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#ffffff' });
}

function schedule(s) {
  chrome.alarms.clear('end');
  chrome.alarms.clear('beat');
  if (s.phase !== 'idle' && !s.paused) {
    chrome.alarms.create('end', { when: s.endsAt });
    chrome.alarms.create('beat', { periodInMinutes: 1 });
  }
}

async function commit(s) { await put(s); schedule(s); await paint(s); return s; }

// ---------- phases
async function startFocus() {
  const s = await get();
  const ms = PRESETS[s.preset].focus * MIN;
  return commit({ ...s, phase: 'focus', long: false, paused: false, afterBreak: false,
                  totalMs: ms, endsAt: Date.now() + ms, remainMs: null });
}

async function startBreak(s) {
  const p = PRESETS[s.preset];
  const long = s.setDone === 0 && s.cycle > 0; // setDone wrapped to 0 → fourth block just ended
  const ms = (long ? p.long : p.brk) * MIN;
  s = await commit({ ...s, phase: 'break', long, paused: false, totalMs: ms, endsAt: Date.now() + ms, remainMs: null });
  notify('break', t(long ? 'nLongBreakTitle' : 'nBreakTitle'), t('nBreakBody'));
  chime('break');
  if (s.openBreak) openBreakWindow();
  return s;
}

async function endFocus() {
  const s = await get();
  return startBreak({ ...s, setDone: (s.setDone + 1) % LONG_EVERY, cycle: s.cycle + 1 });
}

async function endBreak() {
  const s = await get();
  notify('focus', t('nFocusTitle'), t('nFocusBody'));
  chime('end');
  return commit({ ...s, phase: 'idle', paused: false, endsAt: null, remainMs: null, totalMs: null, afterBreak: true });
}

async function onEnd() {
  const s = await get();
  if (s.phase === 'idle' || s.paused) return;
  if (Date.now() < s.endsAt - 1000) return schedule(s); // woke early; re-arm
  return s.phase === 'focus' ? endFocus() : endBreak();
}

function notify(id, title, message) {
  chrome.notifications.create(id, {
    type: 'basic', iconUrl: 'icons/on-128.png', title, message, priority: 2, silent: true,
  });
}

async function openBreakWindow() {
  const s = await get();
  if (s.breakWin != null) {
    try { await chrome.windows.update(s.breakWin, { focused: true }); return; } catch (e) { /* closed */ }
  }
  const w = await chrome.windows.create({ url: 'break.html', type: 'popup', width: 440, height: 720, focused: true });
  await put({ ...(await get()), breakWin: w.id });
}

chrome.windows.onRemoved.addListener(async (id) => {
  const s = await get();
  if (s.breakWin === id) await put({ ...s, breakWin: null });
});

chrome.notifications.onClicked.addListener(async (id) => {
  chrome.notifications.clear(id);
  if (id === 'break') openBreakWindow();
});

// ---------- commands from the views
const COMMANDS = {
  get: get,
  start: startFocus,
  async pause() {
    const s = await get();
    if (s.phase === 'idle' || s.paused) return s;
    return commit({ ...s, paused: true, remainMs: Math.max(0, s.endsAt - Date.now()), endsAt: null });
  },
  async resume() {
    const s = await get();
    if (!s.paused) return s;
    return commit({ ...s, paused: false, endsAt: Date.now() + s.remainMs, remainMs: null });
  },
  async skip() {
    const s = await get();
    if (s.phase === 'focus') return endFocus();
    if (s.phase === 'break') return endBreak();
    return s;
  },
  async reset() {
    const s = await get();
    return commit({ ...DEFAULT, preset: s.preset, sound: s.sound, openBreak: s.openBreak, breakWin: s.breakWin });
  },
  async set(msg) {
    const s = await get();
    const next = { ...s };
    if (msg.preset && PRESETS[msg.preset] && s.phase === 'idle') next.preset = msg.preset;
    if (typeof msg.sound === 'boolean') next.sound = msg.sound;
    if (typeof msg.openBreak === 'boolean') next.openBreak = msg.openBreak;
    await put(next); return next;
  },
  async chime(msg) { await chime(msg.kind); return get(); },
  async openBreak() { await openBreakWindow(); return get(); },
};

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.target === 'offscreen') return false;
  const fn = COMMANDS[msg.cmd];
  if (!fn) return false;
  fn(msg).then((s) => reply({ ...s, presets: PRESETS, longEvery: LONG_EVERY }));
  return true;
});

chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === 'end') onEnd();
  if (a.name === 'beat') get().then((s) => (s.phase !== 'idle' && !s.paused && Date.now() >= s.endsAt) ? onEnd() : paint(s));
});

// A timer from a browser session days ago is not one anybody still wants running.
chrome.runtime.onStartup.addListener(async () => {
  const s = await get();
  await commit({ ...DEFAULT, preset: s.preset, sound: s.sound, openBreak: s.openBreak });
});
chrome.runtime.onInstalled.addListener(async () => paint());
