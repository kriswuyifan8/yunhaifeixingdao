/* 云海飞行岛 — 手柄支持（Gamepad API） */
(function () {
  'use strict';

  const state = {
    connected: false,
    name: '',
    pad: null,
    vecX: 0,
    vecY: 0,
    prev: {},
    lastDir: '',
    repeatAt: 0,
    focus: null,
    screen: '',
    domScreen: ''
  };

  let cb = {
    isPlaying: function () { return false; },
    bomb: function () { },
    pause: function () { },
    resume: function () { }
  };

  const $ = function (id) { return document.getElementById(id); };
  const hidden = function (id) {
    const el = $(id);
    return !el || el.classList.contains('hidden');
  };

  const SELECTORS = {
    menu: '#startBtn, #shopBtn, #difficulty button, #soundToggle',
    levels: '#levels [data-back], #levelsShopBtn, #continueBtn, .chapter-tab:not([disabled]), .level-tile:not([disabled])',
    shop: '#shop [data-back], #craftGrid [data-craft-buy]:not([disabled]), #upgradeList [data-upgrade-buy]:not([disabled])',
    pause: '#resumeBtn, #pauseRestartBtn, #pauseQuitBtn',
    over: '#againBtn, #overLevelsBtn, #overMenuBtn'
  };

  function screenKey() {
    if (!cb.isPlaying()) {
      if (!hidden('levels')) return 'levels';
      if (!hidden('shop')) return 'shop';
      if (!hidden('pause')) return 'pause';
      if (!hidden('over')) return 'over';
      if (!hidden('menu')) return 'menu';
    }
    return 'game';
  }

  function isVisible(el) {
    if (!el || el.disabled) return false;
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  }

  function focusables(key) {
    const sel = SELECTORS[key];
    if (!sel) return [];
    return Array.prototype.slice.call(document.querySelectorAll(sel)).filter(isVisible);
  }

  function clearFocus() {
    if (state.focus) state.focus.classList.remove('gp-focus');
    state.focus = null;
  }

  function setFocus(el) {
    if (!el || el === state.focus) return;
    clearFocus();
    state.focus = el;
    el.classList.add('gp-focus');
  }

  function defaultFocus(key) {
    if (key === 'menu') return $('startBtn');
    if (key === 'levels') {
      return document.querySelector('.level-tile.current:not([disabled])') ||
        document.querySelector('.level-tile:not([disabled])') ||
        document.querySelector('#levels [data-back]');
    }
    if (key === 'shop') {
      return document.querySelector('#craftGrid [data-craft-buy]:not([disabled])') ||
        document.querySelector('#shop [data-back]');
    }
    if (key === 'pause') return $('resumeBtn');
    if (key === 'over') return $('againBtn');
    return null;
  }

  function ensureFocus(key) {
    if (!state.connected || key === 'game') { clearFocus(); return; }
    const els = focusables(key);
    if (!els.length) { clearFocus(); return; }
    if (state.focus && els.indexOf(state.focus) >= 0) return;
    setFocus(defaultFocus(key) || els[0]);
  }

  function moveFocus(dx, dy) {
    const key = state.screen;
    const els = focusables(key);
    if (!els.length) return;
    if (!state.focus || els.indexOf(state.focus) < 0) {
      setFocus(defaultFocus(key) || els[0]);
      return;
    }
    const base = state.focus.getBoundingClientRect();
    const cx = base.left + base.width / 2;
    const cy = base.top + base.height / 2;
    let best = null;
    let bestScore = Infinity;
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      if (el === state.focus) continue;
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2 - cx;
      const y = r.top + r.height / 2 - cy;
      const along = x * dx + y * dy;
      if (along < 12) continue;
      const perp = Math.abs(x * dy - y * dx);
      const score = along + perp * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (best) setFocus(best);
  }

  function pressA() {
    const key = screenKey();
    if (key === 'game') { cb.bomb(); return; }
    ensureFocus(key);
    if (state.focus) state.focus.click();
  }

  function pressB() {
    const key = screenKey();
    if (key === 'pause') { cb.resume(); return; }
    if (key === 'levels' || key === 'shop') {
      const back = document.querySelector('#' + key + ' [data-back]');
      if (back) back.click();
    }
  }

  function pressStart() {
    const key = screenKey();
    if (key === 'game') cb.pause();
    else if (key === 'pause') cb.resume();
    else if (key === 'menu') {
      const b = $('startBtn');
      if (b) b.click();
    } else if (key === 'levels') {
      const b = $('continueBtn');
      if (b) b.click();
    } else if (key === 'over') {
      const b = $('againBtn');
      if (b) b.click();
    }
  }

  function pressed(pad, index) {
    const b = pad.buttons && pad.buttons[index];
    return !!(b && (b.pressed || b.value > 0.5));
  }

  function cleanName(id) {
    let name = String(id || '手柄');
    name = name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (!name || /standard gamepad/i.test(name)) name = '标准手柄';
    return name.length > 22 ? name.slice(0, 21) + '…' : name;
  }

  function updateBadge() {
    const el = $('padStatus');
    if (!el) return;
    el.classList.toggle('hidden', !state.connected);
    el.textContent = state.connected ? '手柄已连接 · ' + state.name : '';
  }

  function setConnected(pad) {
    if (pad && !state.connected) {
      state.connected = true;
      state.name = cleanName(pad.id);
      state.pad = pad;
      updateBadge();
      if (window.Sound) Sound.play('ui');
      state.domScreen = '';
    } else if (!pad && state.connected) {
      state.connected = false;
      state.name = '';
      state.pad = null;
      state.vecX = 0;
      state.vecY = 0;
      updateBadge();
      clearFocus();
      state.domScreen = '';
    }
  }

  function pollPad(pad, now) {
    const key = state.screen;
    const a = pressed(pad, 0);
    const b = pressed(pad, 1);
    const x = pressed(pad, 2);
    const start = pressed(pad, 9);
    const up = pressed(pad, 12);
    const down = pressed(pad, 13);
    const left = pressed(pad, 14);
    const right = pressed(pad, 15);

    if (a && !state.prev.a) pressA();
    if (x && !state.prev.x && key === 'game') cb.bomb();
    if (start && !state.prev.start) pressStart();
    if (b && !state.prev.b) pressB();

    const ax = pad.axes[0] || 0;
    const ay = pad.axes[1] || 0;
    let dx = 0;
    let dy = 0;
    if (left || ax < -0.55) dx = -1;
    if (right || ax > 0.55) dx = 1;
    if (up || ay < -0.55) dy = -1;
    if (down || ay > 0.55) dy = 1;

    if (key !== 'game' && (dx || dy)) {
      const dirKey = dx + ',' + dy;
      if (dirKey !== state.lastDir) {
        state.lastDir = dirKey;
        state.repeatAt = now + 360;
        moveFocus(dx, dy);
      } else if (now > state.repeatAt) {
        state.repeatAt = now + 190;
        moveFocus(dx, dy);
      }
    } else {
      state.lastDir = '';
    }

    let vx = ax;
    let vy = ay;
    if (left) vx = -1;
    if (right) vx = 1;
    if (up) vy = -1;
    if (down) vy = 1;
    const mag = Math.hypot(vx, vy);
    if (mag < 0.22 || key !== 'game') {
      state.vecX = 0;
      state.vecY = 0;
    } else {
      const scaled = Math.min(1, (mag - 0.22) / 0.6);
      state.vecX = (vx / mag) * scaled;
      state.vecY = (vy / mag) * scaled;
    }

    state.prev = { a: a, b: b, x: x, start: start };
  }

  function findPad() {
    if (!navigator.getGamepads) return null;
    let pads = [];
    try { pads = navigator.getGamepads(); } catch (e) { return null; }
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected !== false) return pads[i];
    }
    return null;
  }

  let lastTick = 0;
  function frame(now) {
    if (now - lastTick > 16) {
      lastTick = now;
      const pad = findPad();
      setConnected(pad);
      if (pad) {
        state.pad = pad;
        pollPad(pad, now);
      } else {
        state.vecX = 0;
        state.vecY = 0;
      }

      const key = screenKey();
      if (key !== state.screen) {
        state.screen = key;
        clearFocus();
      }
      if (state.connected && key !== 'game') ensureFocus(key);
      else if (!state.connected) clearFocus();

      if (key !== state.domScreen) state.domScreen = key;
    }
    requestAnimationFrame(frame);
  }

  function init(handlers) {
    cb.isPlaying = handlers.isPlaying || cb.isPlaying;
    cb.bomb = handlers.bomb || cb.bomb;
    cb.pause = handlers.pause || cb.pause;
    cb.resume = handlers.resume || cb.resume;
    state.screen = screenKey();
    window.addEventListener('gamepadconnected', function (e) {
      setConnected(e.gamepad || findPad());
      if (window.Sound) Sound.play('pick');
    });
    window.addEventListener('gamepaddisconnected', function () {
      setConnected(null);
    });
    window.addEventListener('pointerdown', function () {
      if (state.connected) clearFocus();
    }, true);
    requestAnimationFrame(frame);
  }

  window.Gamepad = {
    init: init,
    vector: function () { return { x: state.vecX, y: state.vecY }; },
    connected: function () { return state.connected; }
  };
})();
