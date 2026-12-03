/* 云海飞行岛 — Web Audio 合成音效（无外部音频资源） */
(function () {
  'use strict';

  const A = {
    ctx: null,
    master: null,
    muted: false,
    noiseBuf: null,
    lastShoot: 0,
    lastHit: 0,
    volume: 0.55
  };

  function init() {
    if (A.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    A.ctx = new Ctx();
    A.master = A.ctx.createGain();
    A.master.gain.value = A.muted ? 0 : A.volume;
    A.master.connect(A.ctx.destination);

    const len = Math.floor(A.ctx.sampleRate * 1.2);
    const buf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    A.noiseBuf = buf;
  }

  function running() {
    return !!(A.ctx && A.ctx.state === 'running');
  }
  function t0(delay) {
    return A.ctx.currentTime + (delay || 0);
  }

  function tone(freq, dur, type, peak, glide, delay) {
    if (!running()) return;
    const t = t0(delay);
    const o = A.ctx.createOscillator();
    const g = A.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(24, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(A.master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function noise(dur, peak, type, freq, q, delay, glide) {
    if (!running() || !A.noiseBuf) return;
    const t = t0(delay);
    const src = A.ctx.createBufferSource();
    src.buffer = A.noiseBuf;
    const f = A.ctx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.setValueAtTime(freq || 900, t);
    if (glide) f.frequency.exponentialRampToValueAtTime(Math.max(60, glide), t + dur);
    f.Q.value = q || 1;
    const g = A.ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(A.master);
    src.start(t);
    src.stop(t + dur + 0.03);
  }

  const SFX = {
    ui: function () { tone(640, 0.05, 'triangle', 0.06, 700); },
    shoot: function () {
      if (!running()) return;
      const now = A.ctx.currentTime;
      if (now - A.lastShoot < 0.075) return;
      A.lastShoot = now;
      tone(820, 0.06, 'square', 0.022, 560);
    },
    hit: function () {
      if (!running()) return;
      const now = A.ctx.currentTime;
      if (now - A.lastHit < 0.055) return;
      A.lastHit = now;
      noise(0.045, 0.05, 'highpass', 2200, 0.8);
    },
    boom: function () {
      noise(0.3, 0.16, 'lowpass', 1400, 0.6, 0, 220);
      tone(130, 0.28, 'sine', 0.13, 52);
    },
    bigBoom: function () {
      noise(0.85, 0.26, 'lowpass', 1000, 0.7, 0, 80);
      tone(92, 0.9, 'sine', 0.2, 34);
      tone(180, 0.5, 'triangle', 0.08, 60, 0.05);
    },
    hurt: function () {
      tone(320, 0.32, 'sawtooth', 0.14, 80);
      noise(0.3, 0.14, 'lowpass', 900, 0.8);
    },
    coin: function () {
      if (!running()) return;
      const now = A.ctx.currentTime;
      if (now - (A.lastCoin || 0) < 0.07) return;
      A.lastCoin = now;
      tone(1180, 0.07, 'triangle', 0.075);
      tone(1580, 0.1, 'triangle', 0.06, 1640, 0.055);
    },
    pick: function () {
      tone(520, 0.1, 'triangle', 0.08);
      tone(780, 0.12, 'triangle', 0.07, 800, 0.05);
      tone(1040, 0.14, 'triangle', 0.06, 1060, 0.1);
    },
    bomb: function () {
      noise(0.65, 0.22, 'lowpass', 1800, 0.5, 0, 90);
      tone(190, 0.6, 'square', 0.08, 55);
    },
    warn: function () {
      tone(220, 0.2, 'square', 0.09);
      tone(220, 0.2, 'square', 0.09, 0, 0.28);
    },
    stage: function () {
      tone(392, 0.18, 'triangle', 0.08);
      tone(523, 0.18, 'triangle', 0.08, 0, 0.08);
      tone(659, 0.22, 'triangle', 0.08, 0, 0.16);
    },
    win: function () {
      const seq = [523, 659, 784, 1046];
      for (let i = 0; i < seq.length; i++) tone(seq[i], 0.3, 'triangle', 0.1, 0, i * 0.13);
    },
    lose: function () {
      const seq = [392, 330, 262, 196];
      for (let i = 0; i < seq.length; i++) tone(seq[i], 0.34, 'sine', 0.1, 0, i * 0.16);
    },
    pause: function () { tone(440, 0.08, 'triangle', 0.06); }
  };

  function unlock() {
    init();
    if (A.ctx && A.ctx.state === 'suspended') {
      const p = A.ctx.resume();
      if (p && p.catch) p.catch(function () {});
    }
  }

  window.Sound = {
    unlock: unlock,
    play: function (name) {
      if (A.muted) return;
      const fn = SFX[name];
      if (fn) fn();
    },
    setMuted: function (m) {
      A.muted = !!m;
      if (A.master) A.master.gain.value = A.muted ? 0 : A.volume;
    },
    isMuted: function () { return A.muted; }
  };

  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, unlock, { once: true, passive: true });
  });
})();
