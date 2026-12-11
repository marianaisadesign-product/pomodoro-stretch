// Pictogram figures, one per exercise, animated between key poses.
// Poses are joint ANGLES on a skeleton with fixed bone lengths (forward
// kinematics), so limbs never stretch or shrink mid-movement and every joint
// swings on an arc. Style after the 1972 Munich pictograms: solid detached
// head, heavy torso, round-capped limbs, far-side limbs in grey.
// Box: 200×200, floor at y=184.

const FLOOR = 184;
const BONE = { torso: 50, head: 19, upper: 26, fore: 24, thigh: 38, shin: 37, foot: 11 };
const rad = (d) => (d * Math.PI) / 180;
// world angle: 0 = pointing down, 90 = forward (right), 180 = up, -90 = back
const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
const go = (p, a, len) => { const [dx, dy] = dir(a); return [p[0] + dx * len, p[1] + dy * len]; };

// ---- side view, facing right. Angles are world angles.
// { x, y: pelvis · T: torso lean from upright (+ forward) · H: head tilt from torso
//   sh: [dx, dy] shoulder offset · face: gaze angle (default 90)
//   an/af: near/far arm [upper, fore, (fingers)] · ln/lf: near/far leg [thigh, shin, foot] }
function sidePoints(q) {
  const p = [q.x, q.y];
  const up = 180 - (q.T || 0);
  const neck = go(p, up, BONE.torso);
  const sh = go(p, up, BONE.torso - 5);
  const s = [sh[0] + (q.sh ? q.sh[0] : 0), sh[1] + (q.sh ? q.sh[1] : 0)];
  const head = go(neck, up - (q.H || 0), BONE.head);
  const arm = (a) => { const e = go(s, a[0], BONE.upper); const h = go(e, a[1], BONE.fore); return { s, e, h, g: a[2] != null ? go(h, a[2], 11) : null }; };
  const leg = (l) => { const k = go(p, l[0], BONE.thigh); const f = go(k, l[1], BONE.shin); return { p, k, f, t: go(f, l[2] != null ? l[2] : 90, BONE.foot) }; };
  return { side: true, p, neck, head, face: q.face != null ? q.face : 90, an: arm(q.an), af: arm(q.af), ln: leg(q.ln), lf: leg(q.lf) };
}

// ---- front view. Arm and leg angles are relative to the torso, + = outward.
function frontPoints(q) {
  const p = [q.x, q.y];
  const T = q.T || 0, up = 180 - T;
  const neck = go(p, up, BONE.torso);
  const sc = go(p, up, BONE.torso - 5);
  const sL = go(sc, -90 - T, 14), sR = go(sc, 90 - T, 14);
  const head = go(neck, up - (q.H || 0), BONE.head);
  const arm = (sp, a, side) => { const e = go(sp, side * a[0] - T, BONE.upper); return { s: sp, e, h: go(e, side * a[1] - T, BONE.fore) }; };
  const hipL = go(p, -90, 8), hipR = go(p, 90, 8);
  const leg = (hp, l, side) => { const k = go(hp, side * l[0], BONE.thigh); const f = go(k, side * l[1], BONE.shin); return { p: hp, k, f, t: go(f, side * 90, 7) }; };
  return { side: false, p, neck, head, sL, sR, aL: arm(sL, q.aL, -1), aR: arm(sR, q.aR, 1), lL: leg(hipL, q.lL, -1), lR: leg(hipR, q.lR, 1) };
}

const STAND = { x: 100, y: 108, T: 0, H: 0, face: 90, an: [4, 2], af: [-2, -4], ln: [2, 0, 90], lf: [-2, 0, 90] };
const SIT = { x: 88, y: 142, T: -2, H: 0, face: 90, an: [18, 75], af: [14, 72], ln: [88, 2, 90], lf: [84, -2, 90] };
const FRONT = { x: 100, y: 108, T: 0, H: 0, aL: [8, 4], aR: [8, 4], lL: [3, 0], lR: [3, 0] };
const st = (over) => ({ ...STAND, ...over });
const sit = (over) => ({ ...SIT, ...over });
const fr = (over) => ({ ...FRONT, ...over });

const CHAIR = [[64, 146, 104, 146], [66, 146, 66, 96], [68, 146, 68, FLOOR], [102, 146, 102, FLOOR]];
const DESK = [[134, 98, 196, 98], [188, 98, 188, FLOOR]];
const UP = [168, 176];

const FIGURES = {
  eyes:      { view: 'side', props: CHAIR, period: 4200, sight: true, frames: [sit(), sit({ H: -10 })] },
  neck:      { view: 'front', period: 5200, frames: [fr(), fr({ H: 30, aL: [4, 2] })] },
  shoulders: { view: 'side', period: 3200, loop: true,
               frames: [st({ sh: [0, -7] }), st({ sh: [-5, -3] }), st({ sh: [0, 3] }), st({ sh: [5, -2] })] },
  chest:     { view: 'side', period: 4600, frames: [st(), st({ T: -7, H: -12, an: [-38, -48], af: [-34, -44] })] },
  wrists:    { view: 'side', period: 4000,
               frames: [st({ an: [90, 90, 90], af: [58, 102] }), st({ an: [90, 90, 165], af: [64, 128] })] },
  twist:     { view: 'side', props: CHAIR, period: 5600, frames: [sit(), sit({ face: -70, an: [-58, -12], af: [48, 100] })] },
  reach:     { view: 'front', period: 6400, loop: true,
               frames: [fr({ aL: UP, aR: UP }), fr({ T: 16, H: 6, aL: UP, aR: UP }), fr({ aL: UP, aR: UP }), fr({ T: -16, H: -6, aL: UP, aR: UP })] },
  quad:      { view: 'side', props: DESK, period: 4800,
               frames: [st({ an: [42, 72] }), st({ an: [42, 72], af: [-32, -6], lf: [-4, -168, -100] })] },
  calves:    { view: 'side', props: DESK, period: 2600,
               frames: [st({ an: [42, 72] }), st({ y: 100, an: [36, 66], ln: [2, 0, 40], lf: [-2, 0, 40] })] },
  squat:     { view: 'side', props: CHAIR, period: 4600,
               frames: [sit({ x: 84, T: 24, H: -6, an: [94, 90], af: [90, 88], ln: [90, 0, 90], lf: [88, -2, 90] }),
                        st({ x: 120, an: [90, 90], af: [86, 88] })] },
  fold:      { view: 'side', period: 5600,
               frames: [st(), st({ x: 94, y: 110, T: 122, H: 22, an: [6, 0], af: [2, -4], ln: [12, -6, 90], lf: [8, -8, 90] })] },
  walk:      { view: 'side', period: 1500,
               frames: [st({ y: 109, an: [-22, -8], af: [24, 40], ln: [24, 4, 92], lf: [-24, -34, 70] }),
                        st({ y: 109, an: [24, 40], af: [-22, -8], ln: [-24, -34, 70], lf: [24, 4, 92] })] },
};

// ---------- rendering
const NS = 'http://www.w3.org/2000/svg';
const INK = '#000', FAR = '#b4b4b4', PROP = '#d9d9d9';

function figureSVG(id) {
  const f = FIGURES[id];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('aria-hidden', 'true');
  const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };

  el('line', { x1: 36, y1: FLOOR + 2, x2: 164, y2: FLOOR + 2, stroke: '#ececec', 'stroke-width': 2 });
  (f.props || []).forEach(([x1, y1, x2, y2]) => el('line', { x1, y1, x2, y2, stroke: PROP, 'stroke-width': 4, 'stroke-linecap': 'round' }));
  const sight = f.sight ? el('line', { stroke: '#9a9a9a', 'stroke-width': 1.5, 'stroke-dasharray': '1 6', 'stroke-linecap': 'round' }) : null;
  const layer = el('g', {});
  const head = el('circle', { r: 11, fill: INK });
  const nose = el('line', { stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round' });

  const pool = []; let used = 0;
  const seg = (a, b, color, w) => {
    if (!pool[used]) pool[used] = el('line', { 'stroke-linecap': 'round' }, layer);
    const n = pool[used++];
    n.setAttribute('x1', a[0]); n.setAttribute('y1', a[1]); n.setAttribute('x2', b[0]); n.setAttribute('y2', b[1]);
    n.setAttribute('stroke', color); n.setAttribute('stroke-width', w); n.style.display = '';
  };
  const limb = (L, color, w) => {
    if (L.e) { seg(L.s, L.e, color, w); seg(L.e, L.h, color, w); if (L.g) seg(L.h, L.g, color, w - 1); }
    else { seg(L.p, L.k, color, w + 1); seg(L.k, L.f, color, w); seg(L.f, L.t, color, w - 1); }
  };

  function render(P) {
    used = 0;
    if (P.side) {
      limb(P.af, FAR, 7); limb(P.lf, FAR, 7);
      seg(P.p, P.neck, INK, 13);
      limb(P.ln, INK, 7); limb(P.an, INK, 7);
    } else {
      limb(P.lL, INK, 7); limb(P.lR, INK, 7);
      seg(P.p, P.neck, INK, 15); seg(P.sL, P.sR, INK, 8);
      limb(P.aL, INK, 7); limb(P.aR, INK, 7);
    }
    for (let i = used; i < pool.length; i++) pool[i].style.display = 'none';
    head.setAttribute('cx', P.head[0]); head.setAttribute('cy', P.head[1]);
    if (P.side) {
      const [dx, dy] = dir(P.face);
      nose.style.display = '';
      nose.setAttribute('x1', P.head[0] + dx * 9); nose.setAttribute('y1', P.head[1] + dy * 9 - 1);
      nose.setAttribute('x2', P.head[0] + dx * 13); nose.setAttribute('y2', P.head[1] + dy * 13 - 1);
    } else nose.style.display = 'none';
    if (sight) { sight.setAttribute('x1', P.head[0] + 16); sight.setAttribute('y1', P.head[1] - 1); sight.setAttribute('x2', 168); sight.setAttribute('y2', P.head[1] - 7); }
  }

  const mixQ = (A, B, u) => {
    const o = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const a = A[k] != null ? A[k] : B[k], b = B[k] != null ? B[k] : a;
      o[k] = Array.isArray(a) ? a.map((v, i) => (b[i] == null ? v : v + (b[i] - v) * u)).concat(b.slice(a.length)) : a + (b - a) * u;
    }
    return o;
  };
  const ease = (u) => (1 - Math.cos(Math.PI * u)) / 2;
  const toPoints = (q) => (f.view === 'front' ? frontPoints(q) : sidePoints(q));
  function at(ms) {
    const F = f.frames;
    if (!f.loop) return toPoints(mixQ(F[0], F[1], (1 - Math.cos((2 * Math.PI * ms) / f.period)) / 2));
    const len = f.period / F.length, i = Math.floor(ms / len) % F.length;
    return toPoints(mixQ(F[i], F[(i + 1) % F.length], ease((ms % len) / len)));
  }

  return { svg, draw: render, at, still: () => render(toPoints(f.frames[1])) };
}
