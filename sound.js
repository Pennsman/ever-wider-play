// Every sound in the game, made in code. Nothing here reads or changes the game.
// SFX.play(name, {age, pan, gain, delay, pitch, ...}), SFX.stop(name), SFX.scene({...}) or SFX.watch(() => ({...})), SFX.vol, SFX.ambVol, SFX.mute.
// Everything is in one scale (D E F# A B, which is also B minor), so sounds that overlap agree. n(0) is D4, n(5) is D5, n(-5) is D3.
// The tune of the game steps ever wider from home: D E, D F#, D A, D D.
const SFX = (() => {
  const AC = window.AudioContext || window.webkitAudioContext, KEY = 'everwider-sound', calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let R = Math.random; const rr = (a, b) => a + R() * (b - a), one = l => l[R() * l.length | 0], lim = (x, a, b) => Math.max(a, Math.min(b, x)), SR = 44100;
  const n = i => 293.665 * 2 ** (([0, 2, 4, 7, 9][(i % 5 + 5) % 5] + 12 * Math.floor(i / 5)) / 12);

  // ---- Raw material, made once and kept ----
  const kept = {}, buf = (rate, ch, len) => new AudioBuffer({ length: len, numberOfChannels: ch, sampleRate: rate });
  const hiss = () => kept.hiss = kept.hiss || (() => { const b = buf(SR, 1, SR * 3), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  function bed(id, sec, tilt) { // soft noise that loops without a seam; tilt 0 is pink, 1 is brown
    return kept[id] = kept[id] || (() => {
      const sr = 22050, L = sec * sr | 0, X = sr * 1.5 | 0, b = buf(sr, 2, L);
      for (let c = 0; c < 2; c++) {
        const s = new Float32Array(L + X); let p = 0, q = 0, r = 0, w = 0, m = 0; for (let i = 0; i < s.length; i++) { const x = Math.random() * 2 - 1; p = .997 * p + x * .03; q = .96 * q + x * .09; r = .57 * r + x * .3; w = .995 * w + x * .05; s[i] = tilt ? w : p + q + r; }
        const d = b.getChannelData(c); for (let i = 0; i < L; i++) { const u = i / X; d[i] = i < X ? s[i] * Math.sqrt(u) + s[L + i] * Math.sqrt(1 - u) : s[i]; m += d[i]; } m /= L; let e = 0; for (let i = 0; i < L; i++) { d[i] -= m; e += d[i] * d[i]; } e = .2 / Math.sqrt(e / L); for (let i = 0; i < L; i++) d[i] *= e;
      } return b;
    })();
  }
  const STR = { gut: [1.5, .62, .42, .24], lute: [2.1, .8, .62, .13], harp: [2.6, .72, .5, .3], low: [2.4, .55, .3, .3] }; // ring, loop brightness, pick brightness, where it is plucked
  function string(f, kind) { // a plucked string: a burst of noise going round and round a loop
    const id = kind + Math.round(f * 10) + (R() * 3 | 0); if (kept[id]) return kept[id];
    const [T, br, ex, at] = STR[kind], ring = T * lim((300 / f) ** .4, .6, 1.4), L = SR * ring * .85 | 0, b = buf(SR, 1, L), y = b.getChannelData(0), P = SR / f - (1 - br), Ni = Math.floor(P - .2), fr = P - Ni, c = (1 - fr) / (1 + fr), g = 10 ** (-3 / (f * ring)), N = Math.ceil(P), e = new Float32Array(N * 2);
    let z = 0, m = 0; for (let i = 0; i < N; i++) { z += ex * (Math.random() * 2 - 1 - z); e[i] = z; m += z / N; } for (let i = 0; i < N; i++) e[i] -= m; const pk = Math.max(1, at * N | 0), e2 = e.map((v, i) => v - (i >= pk ? e[i - pk] : 0));
    let l0 = 0, x0 = 0, o0 = 0, hi = 0, en = 0, dx = 0, dy = 0; for (let i = 0; i < L; i++) { const s = i >= Ni ? y[i - Ni] : 0, lp = br * s + (1 - br) * l0; l0 = s; const o = c * lp + x0 - c * o0; x0 = lp; o0 = o; y[i] = o * g + (i < e2.length ? e2[i] : 0); }
    for (let i = 0; i < L; i++) { const x = y[i]; dy = x - dx + .998 * dy; dx = x; y[i] = dy; hi = Math.max(hi, Math.abs(dy)); if (i < 9000) en += dy * dy; } const F = SR * .15 | 0, amp = Math.min(.95 / hi, .2 / Math.sqrt(en / 9000)); for (let i = 0; i < L; i++) y[i] *= amp * Math.min(1, i / 40) * Math.min(1, (L - 1 - i) / F); return kept[id] = b;
  }
  const valley = SR => kept['valley' + SR] = kept['valley' + SR] || (() => { // the shared space: a few near echoes, then a soft dark tail. Its rate must be the context's own
    const L = SR * 1.9 | 0, b = buf(SR, 2, L); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let z = 0, z2 = 0, e = 0; for (let i = 0; i < L; i++) { const t = i / SR, k = .5 * Math.exp(-t * 2.2) + .035; z += k * (Math.random() * 2 - 1 - z); z2 += .02 * (z - z2); d[i] = (z - z2) * Math.min(1, t / .025) * 10 ** (-3 * t / 1.75) / Math.sqrt(k); } for (let j = 0; j < 7; j++) { const at = SR * (.013 + .011 * j * (1 + .4 * Math.random())) | 0; for (let i = 0; i < 24; i++) d[at + i] += (Math.random() < .5 ? -1 : 1) * .5 * .8 ** j * Math.sin(Math.PI * i / 24); } for (let i = 0; i < L; i++) e += d[i] * d[i]; e = .75 / Math.sqrt(e); for (let i = 0; i < L; i++) d[i] *= e * Math.min(1, (L - i) / 2000); } return b;
  })();

  // ---- The desk: voices go to a bus, a shared space, then a compressor and a soft ceiling that nothing passes ----
  const loud = v => 1.8 * v * v, CEIL = .69;
  function desk(ac) {
    const G = g => { const x = ac.createGain(); x.gain.value = g; return x; }, sfx = G(1), amb = G(1), duck = G(1), sum = G(.8), rev = ac.createConvolver(), low = ac.createBiquadFilter(), top = ac.createBiquadFilter(), cp = ac.createDynamicsCompressor(), clip = ac.createWaveShaper(), pre = G(.5);
    rev.normalize = false; rev.buffer = valley(ac.sampleRate); low.type = 'highpass'; low.frequency.value = 32; low.Q.value = .6; top.type = 'highshelf'; top.frequency.value = 6500; top.gain.value = -5;
    cp.threshold.value = -15; cp.knee.value = 10; cp.ratio.value = 8; cp.attack.value = .003; cp.release.value = .18;
    const cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .45 ? a : .45 + (CEIL - .45) * Math.tanh((a - .45) / (CEIL - .45))); } clip.curve = cv;
    const wetS = G(1), wetA = G(1), thin = ac.createBiquadFilter(); thin.type = 'highpass'; thin.frequency.value = 210; thin.Q.value = .5; wetS.connect(thin); wetA.connect(thin); thin.connect(rev); rev.connect(sum); sfx.connect(sum); amb.connect(duck); duck.connect(sum); sum.connect(low); low.connect(top); top.connect(cp); cp.connect(pre); pre.connect(clip); clip.connect(ac.destination);
    return { ac, sfx, amb, duck, wetS, wetA, sum, live: [] };
  }
  function voice(D, bus, wet, { g = 1, pan = 0, send = .25, lp = 0, pitch = 1 } = {}) {
    const ac = D.ac, v = { ac, D, p: pitch, end: 0, in: ac.createGain(), out: ac.createGain(), dead: [] }; v.root = v; v.in.gain.value = g; let l = v.in;
    if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .3; l.connect(f); l = f; } l.connect(v.out);
    const s = ac.createGain(); s.gain.value = send; let o = v.out; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = lim(pan, -1, 1); o.connect(p); o = p; } o.connect(bus); o.connect(s); s.connect(wet); v.dead.push(o, s, v.out); return v;
  }
  const side = (v, pan, g = 1) => { const s = Object.create(v), a = v.ac; s.in = a.createGain(); s.in.gain.value = g; if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; s.in.connect(p); p.connect(v.in); } else s.in.connect(v.in); return s; };
  const run = (v, s, t, end, off) => { if (off === undefined) s.start(t); else s.start(t, off); s.stop(end); const r = v.root; if (end > r.end) { r.end = end; r.last = s; } };
  const env = (p, t, a, d, g, h = 0) => { p.setValueAtTime(0, t); p.linearRampToValueAtTime(g, t + a); if (h) p.setValueAtTime(g, t + a + h); p.exponentialRampToValueAtTime(Math.max(1e-6, g * .001), t + a + h + d); p.linearRampToValueAtTime(0, t + a + h + d + .012); return t + a + h + d + .02; };
  const filt = (v, type, f, q) => { const b = v.ac.createBiquadFilter(); b.type = type; b.frequency.value = Math.min(f, v.ac.sampleRate * .45); b.Q.value = q; return b; };

  // ---- Ways of making a sound ----
  function tone(v, t, f, { g = .2, a = .004, d = .3, h = 0, type = 'sine', to, ts = .06, vib = 0, det = 0, scoop = 0, into } = {}) { // one oscillator
    const o = v.ac.createOscillator(), e = v.ac.createGain(); f *= v.p; o.type = type; o.detune.value = det; o.frequency.setValueAtTime(to ? f : scoop ? f * (1 - scoop) : f, t); if (to) o.frequency.exponentialRampToValueAtTime(to * v.p, t + ts); else if (scoop) o.frequency.exponentialRampToValueAtTime(f, t + .09);
    const end = env(e.gain, t, a, d, g, h); if (vib) { const l = v.ac.createOscillator(), m = v.ac.createGain(); l.frequency.value = rr(4.6, 5.4); m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(f * vib, t + Math.min(.5, a + h * .7 + .1)); l.connect(m); m.connect(o.frequency); run(v, l, t, end); }
    o.connect(e); e.connect(into || v.in); run(v, o, t, end);
  }
  function hit(v, t, { f = 1000, q = .8, g = .2, a = .002, d = .05, h = 0, type = 'bandpass', to, ts, into } = {}) { // shaped noise. g is roughly what you hear, whatever the filter
    const s = v.ac.createBufferSource(), b = filt(v, type, f, q), e = v.ac.createGain(), bw = type === 'bandpass' ? f / q : type === 'lowpass' ? f : 12000; s.buffer = hiss(); s.loop = true;
    if (to) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + (ts || a + h + d * .7)); } const end = env(e.gain, t, a, d, g * Math.min(6, .5 / Math.sqrt(Math.max(bw, 60) / 22050)), h); s.connect(b); b.connect(e); e.connect(into || v.in); run(v, s, t, end, R() * 2);
  }
  const MAT = { wood: [[1, 1, 1], [2.76, .3, .45], [5.4, .1, .25]], bar: [[1, 1, 1], [3.95, .2, .3], [9.1, .04, .12]], bone: [[1, 1, 1], [1.53, .55, .8], [2.41, .25, .5]], clay: [[1, 1, 1], [1.51, .4, .6], [2.27, .2, .4]], bowl: [[.998, .6, 1], [1.002, .6, .95], [2.71, .32, .6], [5.15, .12, .34], [8.3, .03, .18]], iron: [[1, 1, 1], [1.5, .5, .75], [2.24, .3, .5], [3.36, .14, .3]], ship: [[1, 1, 1], [1.003, .5, .9], [2, .4, .6], [3, .2, .42], [4.24, .1, .28]], coin: [[1, 1, 1], [1.5, .5, .7], [2.13, .2, .45]] };
  function strike(v, t, f, mat, { g = .2, d = .3, a = .0015 } = {}) { for (const [r, x, k] of mat.map ? mat : MAT[mat]) if (f * r < 11000) tone(v, t, f * r, { g: g * x * rr(.88, 1.1), a, d: Math.max(.02, d * k), det: rr(-4, 4) }); }
  const bell = (v, t, i, g = .2, d = 2.6) => { const k = (i % 5 + 5) % 5, m = k === 0 || k === 3 ? 1.26 : 1.189; strike(v, t, n(i), [[.5, .5, 1.1], [1, .8, .9], [1.002, .3, .8], [m, .42, .7], [1.5, .2, .5], [2, .5, .5], [3, .16, .3], [4.1, .07, .18]], { g, d, a: .002 }); hit(v, t, { f: 2600, q: 1.2, g: g * .2, d: .02 }); };
  function pluck(v, t, i, kind, g = .3) { const s = v.ac.createBufferSource(), e = v.ac.createGain(), b = string(n(i), kind), sp = v.p * 2 ** (rr(-4, 4) / 1200); s.buffer = b; s.playbackRate.value = sp; e.gain.value = g; s.connect(e); e.connect(v.in); run(v, s, t, t + b.duration / sp); }
  const flute = (v, t, f, h, g = .16, a = .07) => { tone(v, t, f, { g, a, h, d: .22, vib: .005, scoop: .018 }); tone(v, t, f * 2, { g: g * .2, a: a * 1.3, h: h * .8, d: .16, vib: .005 }); tone(v, t, f * 3, { g: g * .05, a, h: h * .6, d: .12 }); hit(v, t, { f: f * 2, q: 1.6, g: g * .3, a: .025, d: .1 }); hit(v, t, { f: f * 1.9, q: 3, g: g * .055, a, h, d: .2 }); };
  function blown(v, t, f, h, { g = .16, a = .05, d = .25, lo = 1.4, hi = 4, det = 5, vib = .004, type = 'sawtooth', q = .7 } = {}) { const b = filt(v, 'lowpass', f * lo, q), p = b.frequency, F = f * v.p; p.setValueAtTime(F * lo, t); p.linearRampToValueAtTime(F * hi, t + a * 1.6); p.setTargetAtTime(F * (lo + (hi - lo) * .55), t + a * 1.6, .25); p.setTargetAtTime(F * lo, t + a + h, .1); b.connect(v.in); for (const x of [-det, det]) tone(v, t, f, { type, g: g * .55, a, h, d, vib, det: x + rr(-1, 1), scoop: .008, into: b }); } // reed, fiddle, horn
  function choir(v, t, is, h, { g = .1, a = .9, d = 1.2, dark = 0 } = {}) { const m = v.ac.createGain(); m.gain.value = 1; for (const [f, q, x] of dark ? [[330, 2, 1], [760, 5, .3]] : [[560, 3, 1], [1050, 6, .5], [2500, 8, .09]]) { const b = filt(v, 'bandpass', f, q), y = v.ac.createGain(); y.gain.value = x * 1.7; m.connect(b); b.connect(y); y.connect(v.in); } for (const i of is) for (const s of [-7, 6]) tone(v, t + rr(0, .05), n(i), { type: 'sawtooth', g, a, h, d, vib: .004, det: s + rr(-2, 2), into: m }); }
  function bows(v, t, is, h, { g = .07, a = .5, d = 1, br = 1500 } = {}) { const b = filt(v, 'lowpass', br, .4); b.connect(v.in); b.frequency.setValueAtTime(br * .45, t); b.frequency.linearRampToValueAtTime(br, t + a * 1.5); b.frequency.setTargetAtTime(br * .5, t + a + h, d * .3); for (const i of is) for (const s of [-8, 1, 9]) tone(v, t + rr(0, .03), n(i), { type: 'sawtooth', g: g * .62, a, h, d, vib: .003, det: s, into: b }); }
  const skin = (v, t, f = 95, g = .5, d = .32) => { f *= rr(.97, 1.03); tone(v, t, f * 1.7, { to: f, ts: .045, g, a: .002, d }); tone(v, t, f * 1.59, { g: g * .42, a: .002, d: d * .5 }); tone(v, t, f * 2.9, { g: g * .26, a: .002, d: d * .35 }); tone(v, t, f * 4.4, { g: g * .15, a: .002, d: d * .22 }); hit(v, t, { f: 470, q: .9, g: g * .34, d: .07 }); hit(v, t, { type: 'lowpass', f: 900, q: .5, g: g * .4, d: .035 }); };
  const thud = (v, t, g = .4, f = 60) => { tone(v, t, f * 2, { to: f, ts: .06, g, a: .003, d: .2 }); tone(v, t, f * 4.6, { to: f * 3, ts: .05, g: g * .32, a: .002, d: .09 }); hit(v, t, { type: 'lowpass', f: 420, q: .5, g: g * .55, a: .003, d: .1 }); };
  const rustle = (v, t, g, f = 2200, s = .16, to) => hit(v, t, { f, q: .7, g, a: s * .4, d: s, to });
  const grit = (v, t, k, span, g, f0 = 500, f1 = 1800) => { for (let i = 0; i < k; i++) hit(v, t + span * (i + rr(0, .8)) / k, { f: rr(f0, f1), q: 1.6, g: g * rr(.4, 1), d: rr(.012, .035), a: .001 }); };

  // ---- Four sets of instruments, one for each age ----
  const note = (v, t, i, g, A) => { if (A === 0) { strike(v, t, n(i), 'bar', { g: g * .9, d: lim(.7 * (300 / n(i)) ** .5, .3, .9) }); hit(v, t, { f: 1500, q: 1.5, g: g * .16, d: .012 }); } else if (A === 3) { pluck(v, t, i, 'harp', g * .95); tone(v, t, n(i), { g: g * .2, a: .02, d: .7, type: 'triangle' }); } else pluck(v, t, i, A === 1 ? 'gut' : 'lute', g); };
  const sing = (v, t, i, h, g, A) => A === 0 ? flute(v, t, n(i), h, g) : A === 1 ? blown(v, t, n(i), h, { g: g * .8, type: 'square', lo: 1.2, hi: 2.6, a: .045, d: .2, det: 4 }) : A === 2 ? blown(v, t, n(i), h, { g: g * .95, lo: 2, hi: 4.4, a: .08, d: .28, det: 6, vib: .006 }) : blown(v, t, n(i), h, { g, lo: 1.1, hi: 4.6, a: .055, d: .3, det: 5, vib: .002, q: 1 });
  const hold = (v, t, is, h, g, A, a = .8, d = 1.4) => A === 0 ? choir(v, t, is, h, { g: g * 1.4, a, d, dark: 1 }) : A === 1 ? choir(v, t, is, h, { g: g * 1.1, a, d }) : A === 2 ? (choir(v, t, is, h, { g: g * .7, a, d }), bows(v, t, is, h, { g: g * .5, a, d, br: 1100 })) : bows(v, t, is, h, { g: g * .95, a, d, br: 1900 });
  const ring = (v, t, i, g, A, d = 1.8) => A === 0 ? (strike(v, t, n(i), 'bar', { g: g * .8, d: .8 }), strike(v, t + .004, n(i + 5), 'bone', { g: g * .16, d: .25 })) : A === 1 ? strike(v, t, n(i), 'bowl', { g: g * .75, d }) : A === 2 ? bell(v, t, i, g * .7, d * 1.2) : strike(v, t, n(i), 'ship', { g: g * .6, d });
  const drum = (v, t, g, A, f = 1) => { if (A === 1) { tone(v, t, 150 * f, { to: 98 * f, ts: .09, g: g * .5, d: .3 }); skin(v, t, 88 * f, g * .7, .3); } else skin(v, t, [96, 88, 76, 73.4][A] * f, g, [.3, .3, .42, .7][A]); };
  const tap = (v, t, g, A) => { // one blow of the work of the age: stone on wood, bronze, the anvil, a mallet on a hull
    const k = rr(.965, 1.035); if (A === 0) { strike(v, t, 520 * k, 'wood', { g: g * .8, d: .09 }); strike(v, t, 1150 * k, 'bone', { g: g * .2, d: .04 }); } else if (A === 1) { strike(v, t, 740 * k, 'bowl', { g: g * .4, d: .3 }); strike(v, t, 330 * k, 'clay', { g: g * .4, d: .08 }); } else if (A === 2) { strike(v, t, 880 * k, 'iron', { g: g * .4, d: .36 }); strike(v, t, 290 * k, 'wood', { g: g * .4, d: .07 }); } else { strike(v, t, 370 * k, 'wood', { g: g * .8, d: .11 }); strike(v, t, 1320 * k, 'ship', { g: g * .13, d: .2 }); } hit(v, t, { f: 1700, q: 1, g: g * .28, d: .014 }); };
  const wind = (v, t, len, g, f = 500, top = 1100) => { hit(v, t, { f, q: 1.1, g, a: len * .42, d: len * .55, to: top, ts: len * .45 }); hit(v, t + len * .12, { f: f * 1.8, q: 7, g: g * .22, a: len * .4, d: len * .4, to: top * 1.5, ts: len * .5 }); };
  const steps = (v, t, k, gap, g, snow) => { for (let i = 0; i < k; i++) { const s = side(v, i % 2 ? .12 : -.12), T = t + i * gap + rr(-.01, .01), x = g * rr(.75, 1.05); tone(s, T, rr(95, 115), { to: 62, g: x * .34, a: .003, d: .06 }); if (snow) { grit(s, T, 5, .1, x * .5, 900, 2600); hit(s, T, { f: 1300, q: .9, g: x * .3, a: .02, d: .09 }); } else { hit(s, T, { type: 'lowpass', f: 1100, q: .4, g: x * .5, d: .045 }); grit(s, T + .012, 3, .04, x * .5, 600, 1700); } } };
  const tune = (v, t, l, g, A, how = note) => l.forEach(([at, i, h, x = 1]) => how === note ? note(v, t + at + rr(0, .008), i, g * x, A) : sing(v, t + at, i, h || .2, g * x, A));
  const THEME = [ // the same rising idea, told by four different peoples: [when, note, how long, how loud]
    [[0, 0, .3], [.42, 1, .3], [.84, 0, .2], [1.12, 3, 1.5]],
    [[0, 0, .2], [.24, 2, .2], [.48, 0, .2], [.72, 3, .2], [.96, 4, .2], [1.2, 3, 1.4]],
    [[0, 0, .34], [.5, 3, .34], [.75, 2, .16], [1, 3, .34], [1.5, 5, 1.3]],
    [[0, 0, .18], [.2, 3, .18], [.4, 5, .5], [.95, 4, .18], [1.15, 5, .18], [1.35, 7, 1.4]]];

  // ---- The sounds. L is loudness trim (measured), k how many may overlap, w how much of the shared space, p who gives way (low first) ----
  let turnN = 0;
  const S = {
    click: { p: 0, k: 2, w: .06, f(v, t, o, A) { const f = [610, 520, 560, 640][A] * rr(.96, 1.04); strike(v, t, f, A === 1 ? 'clay' : 'wood', { g: .3, d: .05 }); hit(v, t, { f: 1500, q: 1, g: .1, d: .012 }); if (A > 1) strike(v, t + .006, 1760 * rr(.98, 1.02), 'iron', { g: .03, d: .06 }); } },
    hover: { p: 0, k: 1, w: .04, f(v, t) { hit(v, t, { f: 1500 * rr(.9, 1.1), q: 1.2, g: .12, a: .006, d: .03 }); tone(v, t, 440 * rr(.97, 1.03), { g: .06, d: .03 }); } },
    open: { p: 2, k: 2, w: .2, f(v, t, o, A) { hit(v, t, { f: 480, to: 1500, q: .8, g: .16, a: .07, d: .16 }); note(v, t + .05, 0, .2, A); note(v, t + .115, 3, .17, A); } },
    close: { p: 1, k: 2, w: .15, f(v, t, o, A) { hit(v, t, { f: 1300, to: 420, q: .8, g: .14, a: .03, d: .13 }); strike(v, t + .07, 300 * rr(.97, 1.03), 'wood', { g: .22, d: .07 }); note(v, t + .02, 0, .1, A); } },
    select: { p: 1, k: 2, w: .16, f(v, t, o, A) { note(v, t, o.note ?? one([0, 1, 2, 3]), .26, A); hit(v, t, { f: 1100, q: 1, g: .06, d: .02 }); } },
    step: { p: 1, k: 2, w: .08, f(v, t, o) { steps(v, t, lim(o.n || 3, 1, 8), o.gap || .115, .4); } },
    sail: { p: 1, k: 2, w: .16, f(v, t) { hit(v, t, { f: 420, to: 1100, q: .7, g: .26, a: .13, d: .4 }); hit(v, t + .16, { f: 1500, to: 600, q: .8, g: .12, a: .08, d: .34 }); for (let i = 0; i < 4; i++) { const f = rr(330, 620), T = t + .15 + i * rr(.05, .08); tone(v, T, f, { to: f * 1.5, ts: .04, g: .05, a: .006, d: .05 }); } tone(v, t + .05, 172, { type: 'triangle', to: 196, ts: .2, g: .05, a: .05, d: .2 }); } },
    settle: { p: 3, k: 2, w: .28, f(v, t, o, A) { for (const x of [0, .15]) { tap(v, t + x, .26, A ? 3 : 0); thud(v, t + x, .22, 70); } rustle(v, t + .22, .09, 1700, .2); tune(v, t + .28, [[0, -5, 0, .9], [.1, -2], [.2, 0], [.32, 3, 0, .8]], .26, A); } },
    build_g: { p: 2, k: 2, w: .16, f(v, t, o, A) { for (const x of [0, .16]) { hit(v, t + x, { f: 520, to: 1050, q: .9, g: .2, a: .03, d: .07 }); thud(v, t + x + .02, .14, 75); } grit(v, t + .3, 9, .22, .1, 1500, 3000); note(v, t + .3, 1, .2, A); note(v, t + .4, 3, .15, A); } },
    build_m: { p: 2, k: 2, w: .16, f(v, t, o, A) { [0, .15, .3].forEach((x, i) => tap(v, t + x + rr(0, .01), [.22, .2, .3][i], A)); note(v, t + .3, -2, .22, A); note(v, t + .4, 0, .16, A); } },
    build_t: { p: 2, k: 2, w: .16, f(v, t, o, A) { strike(v, t, 210, 'wood', { g: .3, d: .1 }); thud(v, t, .16, 80); strike(v, t + .13, 250, 'wood', { g: .22, d: .08 }); chink(v, t + .22, 3, .09, A); note(v, t + .28, 0, .2, A); note(v, t + .38, 4, .15, A); } },
    build_w: { p: 2, k: 2, w: .2, f(v, t, o, A) { thud(v, t, .4, 55); grit(v, t + .01, 4, .07, .16, 400, 1100); thud(v, t + .24, .45, 50); grit(v, t + .25, 5, .1, .14, 350, 1000); drum(v, t + .24, .24, A); note(v, t + .3, -5, .2, A); note(v, t + .34, -2, .18, A); } },
    build_l: { p: 2, k: 2, w: .34, f(v, t, o, A) { rustle(v, t, .08, 1900, .12); ring(v, t + .08, 3, .2, A, 1); ring(v, t + .22, 5, .16, A, 1.2); if (!A) flute(v, t + .2, n(3), .12, .05); } },
    upgrade: { p: 2, k: 2, w: .26, f(v, t, o, A) { tap(v, t, .22, A); tap(v, t + .13, .26, A); tune(v, t + .2, [[0, 0], [.09, 2], [.18, 3], [.3, 5, 0, .9]], .24, A); ring(v, t + .5, 5, .08, A, 1.2); } },
    clear: { p: 2, k: 2, w: .2, f(v, t) { for (let i = 0; i < 6; i++) { const T = t + i * .075 + rr(0, .03), g = .24 * .82 ** i; strike(v, T, rr(170, 420), i % 2 ? 'wood' : 'clay', { g, d: .07 }); thud(v, T, g * .7, rr(60, 90)); } hit(v, t + .05, { type: 'lowpass', f: 1500, to: 500, q: .4, g: .1, a: .08, d: .5 }); } },
    endturn: { p: 1, k: 1, w: .3, f(v, t, o, A) { drum(v, t, .2, A); hit(v, t, { f: 420, to: 950, q: .8, g: .1, a: .12, d: .26 }); const l = [0, 2, 1, 3, 2, 4, 3, 1], i = l[(o.turn ?? turnN++) % 8]; note(v, t + .05, i, .22, A); note(v, t + .16, i - 5, .12, A); if (o.winter ?? now.winter) tone(v, t + .08, n(i + 10), { g: .022, a: .05, d: .6 }); } },
    coin: { p: 1, k: 2, w: .14, f(v, t, o, A) { chink(v, t, lim(o.n || 3, 1, 6), .2, A); } },
    food: { p: 1, k: 2, w: .12, f(v, t, o, A) { for (const x of [0, .09, .17]) rustle(v, t + x, .13, 2100, .05); note(v, t + .03, -2, .16, A); note(v, t + .12, 0, .13, A); } },
    lore: { p: 1, k: 2, w: .4, f(v, t, o, A) { [5, 8, 7].forEach((i, j) => tone(v, t + j * .085, n(i), { g: .1 - j * .02, a: .008, d: .6 })); ring(v, t, 5, .07, A, .8); } },
    discovery: { p: 5, k: 1, w: .4, f(v, t, o, A) { tune(v, t, [[0, -5], [.11, 0], [.22, 1], [.33, 3], [.44, 5], [.62, 7, 0, .9]], .26, A); hold(v, t + .1, [-5, -2, 0], .7, .035, A, .4, 1.1); ring(v, t + .64, 8, .11, A, 1.8); for (let i = 0; i < 6; i++) tone(side(v, rr(-.6, .6)), t + .7 + i * .08, n(one([10, 11, 13, 14])), { g: .014, a: .01, d: .5 }); } },
    event: { p: 4, k: 1, w: .36, f(v, t, o, A) { drum(v, t, .26, A); sing(v, t + .06, -2, .2, .15, A); sing(v, t + .38, 1, .5, .16, A); note(v, t + .4, -5, .2, A); note(v, t + .56, -4, .14, A); } },
    meet: { p: 5, k: 1, w: .42, f(v, t, o, A) { const a = side(v, -.45), b = side(v, .5); sing(a, t, 0, .14, .16, A); sing(a, t + .25, 3, .4, .17, A); sing(b, t + .95, 4, .13, .13, (A + 3) % 4); sing(b, t + 1.17, 3, .16, .13, (A + 3) % 4); sing(b, t + 1.42, 1, .5, .13, (A + 3) % 4); drum(v, t, .2, A); drum(v, t + .95, .16, A, 1.2); hold(v, t + .6, [-5, -2], .7, .025, A, .5, .9); } },
    gift: { p: 3, k: 1, w: .32, f(v, t, o, A) { rustle(v, t, .1, 1600, .16); tune(v, t + .1, [[0, 3, 0, .8], [.13, 2, 0, .8], [.27, 5], [.27, 0, 0, .7]], .26, A); ring(v, t + .42, 5, .06, A, 1); } },
    route: { p: 4, k: 1, w: .3, f(v, t, o, A) { [0, .13, .36, .49, .72, .85].forEach((x, i) => { const s = side(v, -.5 + i * .18, 1 - i * .08); strike(s, t + x, i % 2 ? 390 : 330, 'clay', { g: .2, d: .06 }); thud(s, t + x, .12, 85); }); for (let i = 0; i < 4; i++) strike(side(v, -.4 + i * .25), t + .02 + i * .24, 1480 * rr(.98, 1.02), 'coin', { g: .035, d: .25 }); tune(v, t + .2, [[0, -5], [.18, -2], [.36, 0], [.54, 3], [.72, 5, 0, .9]], .24, A); } },
    oath: { p: 6, k: 1, w: .45, f(v, t, o, A) { drum(v, t, .36, A); drum(v, t + .5, .3, A); hold(v, t, [-10, -5, -2], .9, .05, A, .35, .8); hold(v, t + 1, [-5, -2, 0, 2], 1.1, .055, A, .35, 1.3); tune(v, t + 1, [[0, 0], [.14, 2], [.28, 3], [.45, 5]], .2, A); drum(v, t + 1, .4, A); ring(v, t + 1.45, 5, .12, A, 2.2); } },
    warn: { p: 6, k: 1, w: .5, f(v, t, o, A) { const H = { lo: 1.2, hi: 3.4, a: .09, d: .4, vib: .003 }; blown(v, t, n(-6), .34, { ...H, g: .2 }); blown(v, t + .52, n(-3), .75, { ...H, g: .24 }); [0, .26, .52, .78, .91, 1.04].forEach((x, i) => drum(v, t + x, .22 + i * .03, A, .9)); } },
    raid: { p: 7, k: 1, w: .34, f(v, t, o, A) { drum(v, t, .6, A, .8); thud(v, t, .5, 45); hit(v, t, { type: 'lowpass', f: 2200, to: 300, ts: .3, q: .5, g: .32, a: .003, d: .42 }); grit(v, t + .04, 7, .3, .2, 350, 1300); drum(v, t + .2, .4, A, .9); drum(v, t + .4, .5, A, .75); blown(v, t + .12, n(-3), .18, { g: .22, lo: 1.6, hi: 4.5, d: .3 }); blown(v, t + .42, n(-6), .4, { g: .26, lo: 1.6, hi: 4.5, d: .5 }); } },
    win: { p: 6, k: 1, w: .36, f(v, t, o, A) { drum(v, t, .42, A); tap(v, t, .2, A); tap(v, t + .1, .16, A); sing(v, t + .14, 0, .1, .17, A); sing(v, t + .32, 3, .1, .18, A); sing(v, t + .5, 5, .5, .2, A); drum(v, t + .5, .4, A); hold(v, t + .45, [-5, -2, 0], .4, .035, A, .12, .8); ring(v, t + .52, 5, .08, A, 1.5); } },
    lose: { p: 6, k: 1, w: .42, f(v, t, o, A) { drum(v, t, .42, A, .85); sing(v, t + .1, 1, .16, .15, A); sing(v, t + .4, -1, .2, .15, A); sing(v, t + .75, -3, .6, .15, A); drum(v, t + .75, .36, A, .75); note(v, t + .78, -11, .24, A); } },
    muster: { p: 4, k: 1, w: .26, f(v, t, o, A) { [0, .16, .32, .4, .48].forEach((x, i) => { drum(v, t + x, i === 4 ? .4 : .24, A, 1.1); if (!(i % 2)) strike(v, t + x, 410 * rr(.98, 1.02), A > 1 ? 'iron' : 'wood', { g: .12, d: .09 }); }); sing(v, t + .5, -2, .12, .14, A); sing(v, t + .7, 0, .36, .16, A); } },
    lost: { p: 6, k: 1, w: .6, f(v, t) { wind(v, t, 3, .09, 380, 800); [[.15, 4, .35], [.75, 3, .3], [1.25, 1, .3], [1.75, -1, .9]].forEach(([x, i, h]) => flute(v, t + x, n(i), h, .13, .09)); note(v, t + 1.8, -6, .14, 0); } },
    wayward: { p: 4, k: 1, w: .55, f(v, t) { wind(v, t, 1.7, .1, 450, 950); flute(v, t + .1, n(3), .25, .1); tone(v, t + .55, n(2), { to: n(1), ts: .6, g: .12, a: .12, h: .3, d: .5, vib: .012 }); } },
    project_start: { p: 4, k: 1, w: .3, f(v, t, o, A) { [0, .22, .44].forEach((x, i) => { tap(v, t + x, .22 + i * .04, A); thud(v, t + x, .22, 62); }); note(v, t + .46, -10, .26, A); note(v, t + .54, -5, .24, A); note(v, t + .64, -2, .22, A); note(v, t + .78, 0, .2, A); hold(v, t + .4, [-10, -5], .4, .03, A, .3, .9); } },
    project_pay: { p: 2, k: 2, w: .2, f(v, t, o, A) { thud(v, t, .22, 72); strike(v, t, 260 * rr(.97, 1.03), 'clay', { g: .2, d: .07 }); chink(v, t + .08, 2, .07, A); note(v, t + .06, lim((o.n || 1) - 1, 0, 9), .24, A); } },
    project_done: { p: 7, k: 1, w: .42, f(v, t, o, A) { tap(v, t, .3, A); thud(v, t, .34, 55); tune(v, t + .16, [[0, -5], [.12, -2], [.24, 0], [.36, 3], [.6, 5, 0, 1.1]], .27, A); sing(v, t + .42, 3, .12, .1, A); sing(v, t + .76, 5, 1, .14, A); hold(v, t + .7, [-10, -5, -2, 2], 1, .045, A, .15, 1.5); drum(v, t + .76, .42, A); ring(v, t + .78, 5, .13, A, 2.6); ring(v, t + 1.1, 7, .08, A, 2.2); } },
    unlock: { p: 5, k: 1, w: .36, f(v, t, o, A) { strike(v, t, 392, A > 1 ? 'iron' : 'wood', { g: .22, d: .16 }); drum(v, t, .32, A); drum(v, t + .14, .26, A, 1.1); sing(v, t + .2, 0, .12, .17, A); sing(v, t + .42, 3, .55, .18, A); tune(v, t + .44, [[0, 5], [.1, 7], [.2, 8]], .15, A); ring(v, t + .7, 10, .05, A, 1.4); } },
    trial_ok: { p: 8, k: 1, w: .45, f(v, t, o, A) { [0, .3, .6].forEach((x, i) => drum(v, t + x, .3 + i * .06, A)); hold(v, t, [-6, -3, -1], .55, .045, A, .25, .5); hold(v, t + .9, [-10, -5, -2, 0, 2], 1.3, .05, A, .2, 1.6); drum(v, t + .9, .5, A); sing(v, t + .9, 3, .22, .16, A); sing(v, t + 1.24, 4, .2, .16, A); sing(v, t + 1.55, 5, .9, .18, A); ring(v, t + .92, 5, .14, A, 2.6); ring(v, t + 1.57, 8, .07, A, 2.2); } },
    trial_bad: { p: 8, k: 1, w: .5, f(v, t, o, A) { thud(v, t, .5, 42); drum(v, t, .55, A, .75); drum(v, t + .7, .42, A, .75); drum(v, t + 1.4, .34, A, .72); wind(v, t + .1, 2.8, .08, 300, 620); hold(v, t + .1, [-11, -6, -4], 1.4, .05, A, .3, 1.5); sing(v, t + .5, 1, .3, .12, A); sing(v, t + 1, -1, .3, .12, A); sing(v, t + 1.5, -3, .9, .12, A); } },
    age_turn: { p: 9, k: 1, w: .5, f(v, t, o, A) { ageTurn(v, t, A, o.short ?? calm); } },
    first_fire: { p: 9, k: 1, w: .45, f(v, t, o) { const at = (o.short ?? calm) ? .5 : 3.2; if (at > 1) { wind(v, t, 2.6, .05, 350, 700); steps(side(v, -.3), t + .3, 3, .42, .1); [[.7, 0], [1.4, 1], [2.1, 3]].forEach(([x, i]) => flute(v, t + x, n(i), .4, .09)); for (let i = 0; i < 3; i++) grit(v, t + 1.9 + i * .4, 2, .05, .16, 1800, 3000); hold(v, t + .8, [-10, -5], 1.9, .035, 0, 1.6, 1); } hit(v, t + at - .45, { type: 'lowpass', f: 250, to: 1300, ts: .5, q: .5, g: .22, a: .45, d: 1.3 }); fire(v, t + at, 3, .1); drum(v, t + at, .4, 0); hold(v, t + at - .1, [-10, -5, -2, 0], 1.3, .06, 0, .3, 1.8); tune(v, t + at + .1, THEME[0], .15, 0, sing); tune(v, t + at + .1, THEME[0], .14, 0); } },
    victory: { p: 9, k: 1, w: .48, f(v, t, o, A) { [0, .2, .4].forEach((x, i) => drum(v, t + x, .28 + i * .07, A)); hold(v, t, [-6, -3, -1], .5, .045, A, .2, .5); hold(v, t + .8, [-8, -5, -2, 1], .7, .045, A, .15, .5); hold(v, t + 1.8, [-10, -5, -2, 0, 2], 2, .055, A, .2, 2.2); drum(v, t + 1.8, .55, A); tune(v, t + .2, [[0, 0, .1], [.2, 1, .1], [.6, 3, .4], [1.1, 4, .16], [1.6, 5, 1.6]], .17, A, sing); tune(v, t + 1.8, [[0, 0], [.12, 2], [.24, 3], [.36, 5], [.48, 7], [.62, 8], [.8, 10, 0, .8]], .17, A); for (const [x, i] of [[1.8, 5], [2.5, 3], [3.2, 7], [3.9, 5]]) ring(v, t + x, i, .11, A, 2.4); } },
    ending: { p: 9, k: 1, w: .5, f(v, t, o, A) { ending(v, t, A, o.short ?? calm); } }, // falls through the ages with the picture, 4.2 seconds each
    error: { p: 1, k: 1, w: .08, f(v, t) { strike(v, t, 233, 'wood', { g: .26, d: .08 }); strike(v, t + .1, 196, 'wood', { g: .24, d: .1 }); } },
    toast: { p: 0, k: 2, w: .22, f(v, t, o, A) { note(v, t, one([3, 4, 5]), .13, A); hit(v, t, { f: 1200, q: 1, g: .03, a: .01, d: .05 }); } },
    nomad_step: { p: 4, k: 1, w: .16, f(v, t, o) { const T = o.len || 2.9; for (const [p, x, g, gap] of [[0, 0, .3, .43], [-.45, .17, .17, .47], [.5, .29, .15, .39]]) steps(side(v, p), t + x, Math.floor((T - x - .15) / gap), gap, g, 1); wind(v, t, T, .07, 420, 900); } },
    nomad_choose: { p: 5, k: 1, w: .42, f(v, t) { drum(v, t, .32, 0); note(v, t, -5, .22, 0); flute(v, t + .1, n(0), .16, .12); flute(v, t + .36, n(3), .5, .14); fire(v, t + .1, .9, .06); } },
    title: { p: 8, k: 1, w: .5, f(v, t) { hold(v, t, [-10, -5], 2.4, .04, 0, 1, 1.8); tune(v, t + .3, [[0, 0], [.3, 1], [.7, 0], [1, 2], [1.4, 0], [1.7, 3], [2.25, 5, 0, 1.1]], .22, 1); drum(v, t + .3, .2, 0); drum(v, t + 2.55, .28, 0); flute(v, t + 2.55, n(5), 1, .09, .14); hold(v, t + 2.45, [-5, -2, 2], .8, .03, 1, .4, 1.6); } },
    snow_wind: { p: 3, k: 1, w: .4, f(v, t) { wind(v, t, 3.6, .22, 380, 900); wind(side(v, .5), t + .9, 2.8, .12, 600, 1300); } },
    longview: { p: 2, k: 1, w: .4, f(v, t, o, A) { const up = o.on !== false; hit(v, t, { f: up ? 350 : 1100, to: up ? 1100 : 350, q: .9, g: .14, a: .14, d: .3 }); (up ? [-5, 0, 3, 5] : [5, 3, 0]).forEach((i, j) => note(v, t + j * .07, i, .16, A)); } },
    military: { p: 2, k: 1, w: .24, f(v, t, o, A) { drum(v, t, .3, A); if (o.on !== false) drum(v, t + .15, .24, A, 1.15); strike(v, t + .02, 410, A > 1 ? 'iron' : 'wood', { g: .1, d: .14 }); } },
    stage: { p: 6, k: 1, w: .4, f(v, t, o, A) { drum(v, t, .32, A); tune(v, t, [[0, -5], [.13, 0], [.26, 2], [.39, 3], [.6, 5, 0, 1.1]], .26, A); hold(v, t + .3, [-10, -5, -2], .7, .04, A, .3, 1.1); ring(v, t + .62, 5, .1, A, 2); ring(v, t + .95, 3, .07, A, 1.8); } },
    held: { p: 6, k: 1, w: .32, f(v, t, o, A) { drum(v, t, .5, A); thud(v, t, .3, 55); strike(v, t + .01, 392, A > 1 ? 'iron' : 'wood', { g: .2, d: .2 }); drum(v, t + .18, .3, A); note(v, t + .22, -5, .24, A); note(v, t + .3, -2, .22, A); note(v, t + .4, 0, .24, A); } },
    hunger: { p: 5, k: 1, w: .4, f(v, t, o, A) { wind(v, t, 1.3, .07, 350, 700); note(v, t, 1, .2, A); note(v, t + .24, -1, .2, A); note(v, t + .52, -3, .22, A); strike(v, t + .02, 440, 'clay', { g: .12, d: .1 }); } },
    back: { p: 6, k: 1, w: .5, f(v, t, o, A) { flute(v, t, n(-1), .2, .1); flute(v, t + .36, n(1), .2, .11); flute(v, t + .72, n(3), .8, .13); tune(v, t + .74, [[0, -5], [.12, 0], [.24, 2]], .2, A); hold(v, t + .6, [-5, -2, 0], .8, .035, A, .4, 1.2); } }
  };
  function chink(v, t, k, g, A) { let T = t; for (let i = 0; i < k; i++) { const f = A ? [0, 1870, 2090, 2350][A] * rr(.93, 1.1) : 1150 * rr(.85, 1.2), x = g * .86 ** i; strike(v, T, f, A ? 'coin' : 'bone', { g: x * (A ? .6 : .9), d: A ? .22 : .05 }); hit(v, T, { f: 2600, q: 1.2, g: x * .16, d: .01 }); T += rr(.045, .08); } } // shells first, then money
  function fire(v, t, len, g) { hit(v, t, { type: 'lowpass', f: 480, q: .4, g: g * .8, a: .2, h: len * .3, d: len * .6 }); for (let i = 0; i < len * 7; i++) hit(side(v, rr(-.3, .3)), t + rr(0, len * .85), { f: rr(1100, 3000), q: 2.5, g: g * rr(.3, 1.3), a: .001, d: rr(.008, .025) }); }
  function ageTurn(v, t, A, short) { // follows the picture: the old age ends, seven become one, the world opens, the new age arrives just after the seventh second
    if (!A) return S.first_fire.f(v, t, { short }, 0); const B = A - 1, at = short ? .45 : 7.05;
    if (!short) {
      hold(v, t, [-10, -5], 2.4, .04, B, 1.2, 1.4); tune(v, t + .15, [[0, 3], [.4, 1], [.8, 0]], .17, B); drum(v, t, .2, B);
      [[8, -.8], [-4, .8], [7, -.6], [-2, .6], [5, -.35], [3, .3], [0, 0]].forEach(([i, p], j) => { const T = t + 2.1 + j * .36 - j * j * .012; note(side(v, p), T, i, .13 + j * .015, B); tone(side(v, p), T, n(i), { g: .02, a: .05, d: .7 }); });
      drum(v, t + 3.65, .34, B, .9); hit(v, t + 3.6, { f: 200, to: 850, ts: 3.35, q: 1.3, g: .1, a: 3.25, d: .9 }); hit(side(v, .4), t + 4.3, { f: 400, to: 1500, ts: 2.65, q: 4, g: .035, a: 2.55, d: .6 });
      hold(v, t + 3.5, [-10, -5, -2], 1.6, .045, B, 1.4, 1); hold(v, t + 5.05, [-8, -5, -3, 1], .8, .045, A, 1.1, .8); for (let i = 0; i < 9; i++) drum(v, t + 5.4 + 1.62 * (1 - (1 - i / 9) ** 1.5), .07 + i * .03, A, .9);
    }
    const T = t + at; drum(v, T, .62, A); thud(v, T, .45, 42); hold(side(v, -.35), T - .06, [-10, -5, -2, 2], 1.5, .045, A, .1, 2); hold(side(v, .35), T - .06, [-5, 0, 3], 1.5, .035, A, .14, 2); ring(v, T, 0, .2, A, 3); ring(v, T + .02, 5, .1, A, 2.6);
    tune(v, T + .08, THEME[A], .19, A, sing); tune(v, T + .08, THEME[A], .16, A); ring(v, T + 1.6, 5, .1, A, 2.4); if (A === 3) hit(v, T + .1, { f: 500, to: 1100, q: .7, g: .07, a: .9, d: 1.6 });
  }
  function ending(v, t, A, short) {
    const gap = 4.21; let T = t, T0 = t;
    for (let a = A; a >= 0; a--) { if (short && a) continue; const l = a === A ? 4 : gap; T0 = T; { hold(v, T, [[-10, -5, -2, 0], [-8, -5, -1], [-11, -6, -3], [-10, -5, -3, 2]][a], l * .45, .036, a, l * .22, l * .5); tune(v, T + .5, THEME[a].map(([x, i, h]) => [x * 1.25, i, Math.min(1.1, h * 1.2)]), .11, a, sing); tune(v, T + .5, THEME[a].map(([x, i]) => [x * 1.25, i]), .15, a); ring(v, T + .05, 0, .12, a, 2.6); if (a) hit(v, T + l - 1.1, { f: 1300, to: 350, ts: 1.6, q: .8, g: .06, a: .8, d: .9 }); } drum(v, T, .26, a); T += l; }
    T = T0; fire(v, T, 5, .085); drum(v, T + 3, .24, 0); note(v, T + 3, 0, .2, 0); flute(v, T + 3, n(-5), 1.4, .1, .2); hold(v, T + 2.6, [-10, -5], 1, .035, 0, .7, 1.7);
  }

  const TRIM = {click: [1.1, 0.6, 0.6, 1.2], hover: [2.4, 1.9, 1.6, 2.6], open: [-11.3, -8.2, -8.4, -9.1], close: [-7.5, -5.8, -6.4, -5.3], select: [-9.4, -6.5, -5.8, -6.9], step: [-2.5, -2.1, -1.9, -2.2], sail: [-12.2, -12.7, -12.3, -12.5], settle: [-12.2, -8.7, -8.9, -8.6], build_g: [-9.3, -7.1, -6.6, -7], build_m: [-11.6, -8.2, -7.8, -9.8], build_t: [-10, -6.4, -7.4, -6.2], build_w: [-13, -11.7, -13.1, -14.2], build_l: [-8.9, -10.3, -11.3, -10.8], upgrade: [-11.7, -8.1, -8.7, -9.6], clear: [-7.6, -7.9, -8.1, -8.1], endturn: [-10.8, -8.1, -8.3, -9.9], coin: [-3.3, -8, -7.7, -8.2], food: [-10.3, -6.9, -7.1, -7.8], lore: [-8.3, -9, -9.2, -8.5], discovery: [-8.6, -4.8, -6, -6.3], event: [-10.4, -8.4, -5.7, -5.8], meet: [-7, -5.4, -3.9, -3.7], gift: [-10, -6.9, -6.8, -6.8], route: [-9.4, -5.9, -6, -6.3], oath: [-9.6, -6.4, -7.5, -9.1], warn: [-9.1, -9, -9.6, -10.8], raid: [-8, -7.9, -8.4, -9.7], win: [-9.6, -7.6, -7.6, -8.9], lose: [-8.8, -8.4, -7.4, -8.8], muster: [-11.6, -10.9, -11.2, -12.8], lost: [-11, -11, -11.2, -11.5], wayward: [-10.7, -10.6, -10.6, -10.6], project_start: [-11.1, -8.4, -8.4, -8.5], project_pay: [-11, -7.4, -7.5, -8.2], project_done: [-8.2, -6.5, -7.7, -8.8], unlock: [-9.7, -8.2, -5.5, -7.5], trial_ok: [-9.3, -7.6, -8, -9.3], trial_bad: [-6.8, -5, -5.1, -7.2], age_turn: [-11, -8.3, -9.4, -10.9], first_fire: [-11, -11, -11, -11], victory: [-10, -6.6, -7, -8.7], ending: [-9.4, -9.4, -9.5, -9.1], error: [-5.8, -5.8, -5.8, -5.8], toast: [-5, -3.1, -4.1, -4.1], nomad_step: [-5.1, -5.1, -5.1, -5.1], nomad_choose: [-9.2, -9.2, -9.2, -9.2], title: [-5.7, -5.7, -5.7, -5.7], snow_wind: [-16, -16.1, -16.2, -16], longview: [-12.6, -10, -10.1, -10.6], military: [-11, -10.2, -11.9, -12.6], stage: [-7.7, -3.6, -4.3, -5.5], held: [-7.4, -5.4, -6.3, -8.2], hunger: [-7.4, -4.8, -5, -5.6], back: [-10.2, -7.4, -7.4, -7.2]};

  // ---- Playing, with manners: few at once, repeats softer, small sounds give way to large ones ----
  let ac = null, D = null, asked = 0, wish = null, set = { vol: .75, amb: .6, mute: false }; const last = {};
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) for (const k in set) if (typeof s[k] === typeof set[k] && s[k] === s[k]) set[k] = s[k]; } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { } }, fade = (p, x, s = .05, a = D.ac) => p.setTargetAtTime(x, a.currentTime, s);
  function quit(D, v, s = .04) { const t = D.ac.currentTime, g = v.out.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, s); D.live = D.live.filter(x => x !== v); setTimeout(() => free(v), s * 7000 + 80); }
  const free = v => { if (v.gone) return; v.gone = 1; v.dead.forEach(x => { try { x.disconnect(); } catch { } }); v.D.live = v.D.live.filter(x => x !== v); };
  const MAX = 14;
  function put(D, name, o = {}, t) {
    const s = S[name]; if (!s) return null; const T = Math.max(D.ac.currentTime + .004, t ?? D.ac.currentTime + .004) + Math.max(0, +o.delay || 0), A = lim(Math.round(o.age ?? now.age) || 0, 0, 3), same = D.live.filter(v => v.name === name && v.end > T);
    if (same.length >= s.k) { const x = same[0]; if (T - x.t0 < .09) return null; quit(D, x); }
    if (D.live.length >= MAX) { const x = D.live.slice().sort((a, b) => a.pr - b.pr || a.t0 - b.t0)[0]; if (x.pr > s.p) return null; quit(D, x); }
    const small = s.p < 3, v = voice(D, D.sfx, D.wetS, { g: 10 ** ((TRIM[name] ? TRIM[name][A] : 0) / 20) * (o.gain ?? 1) * .72 ** same.length * (small ? rr(.9, 1.06) : 1), pan: +o.pan || 0, send: s.w, pitch: (o.pitch || 1) * 2 ** ((small ? rr(-14, 14) : rr(-3, 3)) / 1200) });
    v.name = name; v.pr = s.p; v.t0 = T; D.live.push(v); s.f(v, T, o, A); if (v.last) v.last.onended = () => free(v); else free(v);
    if (s.p > 5 && D.amb0) { const g = D.duck.gain; g.setTargetAtTime(.4, T, .25); g.setTargetAtTime(1, Math.max(T + .5, v.end - .8), .9); } return v;
  }
  function wake() { // only ever called from a touch, click or key
    if (!AC || set.mute) return; try {
      if (!D) { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { } ac = ac || new AC({ latencyHint: 'interactive' }); D = desk(ac); D.sfx.gain.value = D.wetS.gain.value = loud(set.vol); D.amb.gain.value = D.wetA.gain.value = 0; beds(D); level(); setInterval(beat, 700); }
      if (ac.state !== 'running' && !away()) { asked = Date.now(); const p = ac.resume(); if (p && p.catch) p.catch(() => { }); }
      if (wish) { const w = wish; wish = null; if (Date.now() - w[2] < 18e4) play(w[0], { ...w[1], delay: .12 }); }
    } catch { }
  }
  const ready = () => ac && !set.mute && !away() && (ac.state === 'running' || Date.now() - asked < 1200);
  function play(name, o) { try { if (!ac && name === 'title' && AC && !set.mute) wish = [name, o, Date.now()]; const s = S[name], t = Date.now(); if (!s || !ready() || set.vol <= 0) return false; const gap = s.p < 3 ? 32 : 60; if (!(o && o.delay) && t - (last[name] || 0) < gap) return false; last[name] = t; return !!put(D, name, o || {}); } catch (e) { return false; } }
  function stop(name, s = .25) { if (D) D.live.filter(v => !name || v.name === name).forEach(v => quit(D, v, s)); if (D && !D.live.some(v => v.pr > 5)) { const g = D.duck.gain, t = D.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(1, t, .6); } }

  // ---- The country around you ----
  const now = { age: 0, winter: false, coast: false, war: false, zoom: 1, walk: false, hidden: false, quiet: false }; let look = null, was = '';
  const away = () => now.hidden || document.hidden;
  function beds(D) { // two slow noises that never line up, shaped by gusts and waves
    const a = D.ac, mk = (id, sec, tilt, type, f, q) => { const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = bed(id, sec, tilt); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(D.amb); s.start(0, Math.random() * sec); return { f: b.frequency, g: g.gain }; };
    D.amb0 = { wind: mk('wind', 11.3, 0, 'lowpass', 420, .5), cold: mk('cold', 7.9, 0, 'bandpass', 820, 3.2), sea: mk('sea', 9.7, 0, 'lowpass', 600, .3), next: {} };
  }
  const EV = { // [seconds between, on average; 0 is never], what is heard, far away
    gust: [() => 3.4, (D, t, s) => { const b = D.amb0, z = lim(1.25 - s.zoom * .4, .3, 1.15), w = (s.winter ? .75 : .5) * z + (s.walk ? .5 : 0), x = rr(.45, 1), T = rr(.7, 1.6); b.wind.g.setTargetAtTime(.2 * w * x, t, T); b.wind.f.setTargetAtTime((s.winter ? 520 : 380) * (.7 + x * .6), t, T); b.cold.g.setTargetAtTime((s.winter || s.walk ? .13 : 0) * x * x, t, T * 1.2); b.cold.f.setTargetAtTime(rr(520, 1150), t, T * 1.4); }],
    wave: [() => 5.2, (D, t, s) => { const b = D.amb0.sea, x = s.coast ? rr(.6, 1) * (s.age === 3 ? .17 : .13) : 0; b.g.setTargetAtTime(x, t, .9); b.f.setTargetAtTime(500 + 500 * R(), t, .8); b.g.setTargetAtTime(x * .32, t + 2, 1.3); b.f.setTargetAtTime(330, t + 2, 1.2); }],
    bird: [s => s.winter || s.walk || s.zoom < .45 ? 0 : 8, (D, t, s) => { const v = far(D, rr(.5, 1) * .05, 5200), k = R() * 3 | 0, f = rr(1900, 2900); let T = t; for (let i = 0; i < 2 + R() * 3; i++) { if (k === 0) tone(v, T, f * 1.1, { to: f * .84, ts: .09, g: .5, a: .012, d: .13 }); else if (k === 1) { tone(v, T, f * .8, { to: f, ts: .05, g: .4, a: .01, d: .07 }); tone(v, T + .08, f, { to: f * .86, ts: .08, g: .4, a: .01, d: .1 }); } else tone(v, T, f * [.8, 1, .9][i % 3], { g: .4, a: .02, d: .15, vib: .012 }); T += rr(.15, .28); } }],
    gull: [s => s.coast && !s.walk ? (s.age === 3 ? 19 : 34) : 0, (D, t) => { const v = far(D, .035, 3000), k = 2 + R() * 2 | 0; for (let i = 0; i < k; i++) blown(v, t + i * .34, rr(740, 820), .06, { g: .5, a: .05, d: .2, lo: 1, hi: 2.2, det: 8 }); }],
    work: [s => s.walk || s.zoom < .5 ? 0 : (s.winter ? 24 : 14) / lim(s.zoom, .7, 1.6), (D, t, s) => { const v = far(D, .07, [1500, 2100, 2100, 1700][s.age]), k = 3 + R() * 4 | 0, gap = rr(.34, .52); for (let i = 0; i < k; i++) tap(v, t + i * gap + rr(-.02, .02), .5 * rr(.6, 1), s.age); }],
    herd: [s => s.walk || s.winter || s.zoom < .5 ? 0 : 26, (D, t, s) => { if (R() < .45) { const v = far(D, .06, 650), f = rr(118, 140); blown(v, t, f, rr(.5, .9), { g: .6, a: .22, d: .5, lo: 1.5, hi: 4, det: 6, vib: .006 }); } else { const v = far(D, .035, 2600), f = one([1100, 1240, 1390]); let T = t; for (let i = 0; i < 5; i++) { strike(v, T, f * rr(.995, 1.005), s.age ? 'coin' : 'wood', { g: .4 * rr(.4, 1), d: s.age ? .3 : .08 }); T += rr(.13, .5); } } }],
    chime: [s => s.walk || s.zoom < .45 ? 0 : 58, (D, t, s) => { const A = s.age; if (A === 2) { const v = far(D, .055, 1500); for (let i = 0; i < 3; i++) bell(v, t + i * 1.9, one([-1, -2]), .5, 3); } else if (A === 3) { const v = far(D, .035, 2500); for (const x of [0, .32, 1.1, 1.42]) strike(v, t + x, n(8), 'ship', { g: .5, d: 1.4 }); } else song(D, t, A); }],
    tune: [s => s.walk ? 27 : s.zoom < .5 || s.war ? 0 : 75, (D, t, s) => song(D, t, s.walk ? 0 : s.age, s.walk)],
    drum: [s => s.war ? 2.7 : 0, (D, t, s) => { const v = far(D, .1, 460, rr(-.15, .15)); for (const [x, g] of one([[[0, 1], [.32, .6]], [[0, 1], [.32, .5], [.48, .7]], [[0, 1]], [[0, .9], [.64, .6]]])) drum(v, t + x, g * rr(.8, 1), s.age, .82); }, .12]
  };
  const far = (D, g, lp, pan = rr(-.75, .75)) => { const v = voice(D, D.amb, D.wetA, { g: g * 1.6, pan, send: .8, lp }); v.far = 1; D.hear = (D.hear || []).filter(x => !x.gone); D.hear.push(v); return v; };
  function song(D, t, A, sad) { const v = far(D, .06, 2200); let i = one(sad ? [3, 4] : [0, 2, 3]), T = t; const k = 3 + R() * 3 | 0; for (let j = 0; j < k; j++) { const h = rr(.25, .6); if (A === 1 || A === 2) note(v, T, i, .8, A); else sing(v, T, i, h, A ? .24 : .2, A); T += h + rr(.12, .3); i = lim(i + one([-2, -1, -1, 1, 1, 2]), -2, 6); } }
  function plan(D, upto) { const s = { ...now }; for (const k in EV) { const [gap, go, jit = .75] = EV[k], g = gap(s), N = D.amb0.next, c = D.ac.currentTime; if (!g) { delete N[k]; continue; } if (N[k] === undefined) N[k] = c + (k === 'gust' || k === 'wave' ? .02 : k === 'drum' ? .4 : g * rr(.1, .9)); let lap = 0; while (N[k] < upto && lap++ < 400) { const before = (D.hear || []).length; if (N[k] > c - .5) go(D, Math.max(N[k], c + .01), s); (D.hear || []).slice(before).forEach(v => { if (v.last) v.last.onended = () => free(v); }); N[k] = Math.max(N[k], c - .5) + g * rr(1 - jit, 1 + jit); } } }
  const level = () => { if (!D) return; const v = away() || set.mute ? 0 : 1, a = loud(set.amb) * (now.quiet ? .3 : 1); fade(D.sfx.gain, loud(set.vol) * v); fade(D.wetS.gain, loud(set.vol) * v); fade(D.amb.gain, a * v, .7); fade(D.wetA.gain, a * v, .7); };
  function rest() { if (!ac) return; const off = away() || set.mute; level(); if (off) setTimeout(() => { if (ac && (away() || set.mute) && ac.state === 'running') ac.suspend().catch(() => { }); }, 260); else if (ac.state !== 'running') { asked = Date.now(); const p = ac.resume(); if (p && p.catch) p.catch(() => { }); } }
  function beat() { try { if (look && !document.hidden) { const s = look(); if (s) scene(s); } if (ac && ac.state === 'running' && !away() && !set.mute && set.amb > 0) plan(D, ac.currentTime + 1.6); } catch { } }
  function scene(o = {}) { // cheap to call as often as you like
    const h = now.hidden, q = now.quiet; for (const k in now) if (k in o) now[k] = typeof now[k] === 'number' ? (Number.isFinite(+o[k]) ? +o[k] : now[k]) : !!o[k]; now.age = lim(Math.round(now.age), 0, 3); now.zoom = lim(Math.round(now.zoom * 10) / 10, .3, 3);
    if (h !== now.hidden) rest(); else if (q !== now.quiet) level(); const id = JSON.stringify([now.winter, now.coast, now.walk, now.war]); if (id !== was) { was = id; if (D && D.amb0) { delete D.amb0.next.gust; delete D.amb0.next.wave; if (now.coast === false) EV.wave[1](D, D.ac.currentTime + .02, now); } }
  }

  // ---- Reading the game (only reading) to choose the right sound ----
  let busy = 0; // a card that opens on top of news waits its turn
  const seen = G => (G.bands || []).filter(b => (G.cells[b.q + ',' + b.r] || {}).seen).map(b => b.id), paid = G => { let s = 0; for (const k in G.cells) if (G.cells[k].proj) s += G.cells[k].proj.paid; return s; };
  const snap = G => ({ won: (G.did || {}).win || 0, bands: seen(G), way: G.parties.filter(p => p.way).map(p => p.id), paid: paid(G) }); // call before endTurn
  function news(b, G) { // call right after endTurn, before the toasts are taken: the season turns, then the one thing that matters most
    const list = ['endturn'], a = snap(G), T = (G.toasts || []).map(t => t.x), big = (G.queue || []).some(q => q.type !== 'cards');
    if (G.alarm) list.push('raid'); else if (a.won > b.won) list.push('held'); else if (a.bands.some(i => !b.bands.includes(i)) || T.some(x => /gathering at the border|coming for the land/.test(x))) list.push('warn'); else if (T.some(x => /^Hunger/.test(x))) list.push('hunger'); else if (a.way.some(i => !b.way.includes(i)) && !big) list.push('wayward');
    if (list.length < 2 && a.paid > b.paid && !big) list.push('project_pay'); play('endturn', { turn: G.turn }); if (list[1]) play(list[1], { delay: list[1] === 'project_pay' ? .3 : .22, n: a.paid - b.paid + 2 }); busy = Date.now() + (big || list.length > 1 ? list[1] && list[1] !== 'project_pay' ? 1100 : 300 : 200); return list;
  }
  const CARD = { cards: 'discovery', event: 'event', site: 'event', contact: 'meet', far: 'wayward', lost: 'lost', back: 'back', plea: 'meet', stage: 'stage', proj: 'project_done', ready: 'longview' };
  const card = q => { const x = q.type === 'trial' ? q.ok ? 'trial_ok' : 'trial_bad' : CARD[q.type]; if (x) play(x, { delay: Math.max(0, busy - Date.now()) / 1000 }); return x; };
  const tell = x => { const m = /: \d+ (food|goods|lore)$/.exec(x), n = m ? { food: 'food', goods: 'coin', lore: 'lore' }[m[1]] : / sworn in$/.test(x) ? 'unlock' : 'toast'; play(n); return n; };

  function buttons(root = document) { // every button gets a small voice. Give a button data-hush to keep it silent
    const of = e => { const b = e.target.closest && e.target.closest('button,[role=button]'); return b && !b.disabled && !('hush' in b.dataset) && b; }; let at = null;
    root.addEventListener('click', e => { if (of(e)) play('click'); }, true); root.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = of(e); if (b && b !== at) play('hover'); at = b; }, { passive: true });
  }

  // ---- For the test page: any sound, or the country itself, without a loudspeaker ----
  async function render(name, o = {}, { rate = 44100, sec, many = 1, bare } = {}) {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, age = lim(o.age ?? now.age, 0, 3), names = [].concat(name), mk = L => { const c = new O(2, Math.ceil(L * rate), rate), d = desk(c); d.sfx.gain.value = d.wetS.gain.value = loud(o.vol ?? .75); return d; };
    if (name === 'scene') { const d = mk(sec || 40), was = { ...now }; Object.assign(now, { quiet: false }, o); d.amb.gain.value = d.wetA.gain.value = loud(o.amb ?? .6); beds(d); plan(d, sec || 40); Object.assign(now, was); return d.ac.startRendering(); }
    const d = mk(sec || 24); let end = 0; for (let i = 0; i < many; i++) for (const x of names) { const v = put(d, x, { ...o, age }, .02); if (v) end = Math.max(end, v.end); } const live = d.live.length, b = await d.ac.startRendering(); b.end = end; b.voices = live; b.left = d.live.length; return b;
  }

  if (AC) { for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (!ac || ac.state !== 'running') wake(); }, { capture: true, passive: true }); document.addEventListener('visibilitychange', rest); addEventListener('pagehide', rest); }
  const put01 = (k, v) => { v = +v; if (!(v >= 0)) return; set[k] = Math.min(1, v); keep(); level(); };
  return {
    play, stop, scene, snap, news, card, tell, buttons, render, names: Object.keys(S), watch(f) { look = f; },
    get vol() { return set.vol; }, set vol(v) { put01('vol', v); }, get ambVol() { return set.amb; }, set ambVol(v) { put01('amb', v); },
    get mute() { return set.mute; }, set mute(v) { set.mute = !!v; keep(); if (ac) rest(); else if (!v && navigator.userActivation && navigator.userActivation.isActive) wake(); },
    get info() { return { state: ac ? ac.state : 'none', live: D ? D.live.length : 0, far: D && D.hear ? D.hear.filter(v => !v.gone).length : 0, scene: { ...now }, reduce: calm }; }
  };
})();
