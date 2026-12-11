// Chimes are synthesised, not recorded: a soft bell is two sine partials with
// a fast attack and a long exponential decay. No audio files ship with Pomodoro Stretch.
let ctx;
function bell(freq, at, dur = 1.6, gain = 0.22) {
  ctx = ctx || new AudioContext();
  const t0 = ctx.currentTime + at;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, t0);
  out.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  out.connect(ctx.destination);
  for (const [mul, g] of [[1, 1], [2.76, 0.18], [5.4, 0.05]]) {
    const o = ctx.createOscillator(); const og = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq * mul; og.gain.value = g;
    o.connect(og).connect(out); o.start(t0); o.stop(t0 + dur + 0.05);
  }
}
const SOUNDS = {
  break: () => { bell(880, 0); bell(659.25, 0.28); },          // A5 → E5: time to stop
  end:   () => { bell(659.25, 0); bell(880, 0.28); },          // E5 → A5: back to work
  tick:  () => bell(987.77, 0, 0.9, 0.16),                       // next exercise
  side:  () => bell(783.99, 0, 0.6, 0.10),                       // switch sides
};
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.target !== 'offscreen') return;
  (SOUNDS[msg.kind] || SOUNDS.tick)();
});
