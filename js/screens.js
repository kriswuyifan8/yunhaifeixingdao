/* 云海飞行岛 — 选关、机库商店、金币与音效界面 */
(function () {
  'use strict';

  const P = window.Profile;
  const Sound = window.Sound;
  const $ = function (id) { return document.getElementById(id); };
  const fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  const clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  const STAGES = window.STAGES || [];
  const CHAPTERS = window.CHAPTERS || [];

  const ICONS = {
    heart: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 20.4S4.9 16 3.1 11.7A5.1 5.1 0 0 1 12 5.9a5.1 5.1 0 0 1 8.9 5.8C19.1 16 12 20.4 12 20.4z" fill="#FF5D6C" stroke="#1b2a4a" stroke-width="1.8" stroke-linejoin="round"></path></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M13.5 2.6 5.8 13.4h4.9l-1.2 8 8-11.3h-5.1z" fill="#FFC93C" stroke="#1b2a4a" stroke-width="1.8" stroke-linejoin="round"></path></svg>',
    bomb: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="11" cy="14" r="7" fill="#FF8A3C" stroke="#1b2a4a" stroke-width="1.8"></circle><path d="M15.6 7.6c1-1.5 2.4-1.4 3.2-.4M18.6 5.4l1.8-1.6" fill="none" stroke="#1b2a4a" stroke-width="1.8" stroke-linecap="round"></path><circle cx="8.6" cy="11.4" r="1.4" fill="#FFF6E2"></circle></svg>',
    coin: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="8.4" fill="#FFC93C" stroke="#1b2a4a" stroke-width="1.8"></circle><circle cx="12" cy="12" r="4.4" fill="none" stroke="#1b2a4a" stroke-width="1.8"></circle><path d="M12 9.2v5.6M10 12h4" stroke="#1b2a4a" stroke-width="1.6" stroke-linecap="round"></path></svg>',
    shield: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3.2 19 6v5.4c0 4-2.9 7.3-7 8.9-4.1-1.6-7-4.9-7-8.9V6z" fill="#5FD3C0" stroke="#1b2a4a" stroke-width="1.8" stroke-linejoin="round"></path><path d="M12 8.4v5.2M9.6 10.8h4.8" stroke="#1b2a4a" stroke-width="1.6" stroke-linecap="round"></path></svg>'
  };

  const COIN_SVG = '<svg class="coin-glyph" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFC93C" stroke="#1b2a4a" stroke-width="2"></circle><circle cx="12" cy="12" r="4.2" fill="none" stroke="#1b2a4a" stroke-width="1.8"></circle></svg>';

  const state = {
    shopReturn: 'menu',
    chapter: 0,
    cb: { startRun: function () { }, refreshMenu: function () { } }
  };

  /* ---------- 通用 ---------- */
  function show(el) { if (el) el.classList.remove('hidden'); }
  function hide(el) { if (el) el.classList.add('hidden'); }

  function refreshCoins() {
    const els = document.querySelectorAll('[data-coin]');
    for (let i = 0; i < els.length; i++) els[i].textContent = fmt(P.data.coins);
  }

  function dots(n, total) {
    const count = total || 5;
    let s = '';
    for (let i = 0; i < count; i++) s += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    return s;
  }

  /* ---------- 选关 ---------- */
  function chapterCleared(ci) {
    let n = 0;
    const start = CHAPTERS[ci] ? CHAPTERS[ci].start : 0;
    for (let i = start; i < start + 10; i++) if (P.data.cleared[i]) n++;
    return n;
  }

  function renderLevels() {
    const host = $('levelGrid');
    const tabs = $('chapterTabs');
    if (!host || !tabs || !CHAPTERS.length) return;

    const maxChapter = Math.min(CHAPTERS.length - 1, Math.floor((P.data.unlocked - 1) / 10));
    state.chapter = clamp(state.chapter, 0, maxChapter);
    if (!CHAPTERS[state.chapter]) state.chapter = 0;

    let th = '';
    for (let ci = 0; ci < CHAPTERS.length; ci++) {
      const ch = CHAPTERS[ci];
      const locked = ch.start + 1 > P.data.unlocked;
      const done = chapterCleared(ci);
      th += '<button type="button" class="chapter-tab' + (ci === state.chapter ? ' active' : '') + (locked ? ' locked' : '') + '"' +
        ' data-chapter="' + ci + '"' + (locked ? ' disabled' : '') + '>' +
        '<span class="ch-no">第 ' + (ci + 1) + ' 章</span>' +
        '<span class="ch-name">' + ch.name + '</span>' +
        '<span class="ch-progress">' + (locked ? '未解锁' : done + ' / 10') + '</span>' +
        '</button>';
    }
    tabs.innerHTML = th;

    const ch = CHAPTERS[state.chapter];
    let html = '';
    for (let i = ch.start; i < ch.start + ch.count; i++) {
      const st = STAGES[i];
      if (!st) continue;
      const locked = !P.canPlay(i);
      const cleared = !!P.data.cleared[i];
      const current = !locked && !cleared && i === P.data.unlocked - 1;
      const status = locked ? '未解锁' : cleared ? '已通关' : current ? '当前' : '可挑战';
      html += '<button type="button" class="level-tile theme-' + st.theme +
        (locked ? ' locked' : '') + (cleared ? ' done' : '') + (current ? ' current' : '') + '"' +
        ' data-level="' + i + '"' + (locked ? ' disabled' : '') + '>' +
        '<span class="tile-sky"><span class="tile-no">' + String(st.level).padStart(2, '0') + '</span>' +
        '<span class="tile-state">' + status + '</span></span>' +
        '<span class="tile-body"><strong>' + st.name + '</strong>' +
        '<em>' + st.themeLabel + ' · ' + st.boss.name + '</em></span>' +
        '</button>';
    }
    host.innerHTML = html;

    const doneTotal = P.data.cleared.filter(Boolean).length;
    if ($('levelProgress')) {
      $('levelProgress').textContent = '已通关 ' + doneTotal + ' / ' + STAGES.length + ' 关 · 已解锁 ' + P.data.unlocked + ' 关';
    }
    const cur = Math.min(STAGES.length - 1, Math.max(0, P.data.unlocked - 1));
    const curStage = STAGES[cur];
    if ($('continueBtn') && curStage) {
      $('continueBtn').textContent = (P.data.cleared[cur] ? '重温第 ' : '继续第 ') + curStage.level + ' 关 · ' + curStage.name;
      $('continueBtn').setAttribute('data-level', String(cur));
    }
  }

  function startLevel(index) {
    const i = parseInt(index, 10);
    if (isNaN(i) || !P.canPlay(i)) return;
    hide($('levels'));
    document.body.classList.remove('in-page');
    Sound.play('ui');
    state.cb.startRun(i);
  }

  /* ---------- 商店 ---------- */
  function preview(canvas, craft) {
    if (!canvas || !window.Art) return;
    const w = 260, h = 150;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#BFE9FF');
    g.addColorStop(1, '#EFF9FF');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    Art.cloud(ctx, 52, 38, 0.42, 0.9, '#FFFFFF', '#D7EBF9');
    Art.cloud(ctx, 206, 116, 0.5, 0.85, '#FFFFFF', '#D7EBF9');
    Art.cloud(ctx, 214, 34, 0.28, 0.7, '#FFFFFF', '#D7EBF9');
    ctx.save();
    ctx.globalAlpha = 0.95;
    Art.drawShip(ctx, w / 2 + 4, h / 2 + 14, 0.6, {
      scale: (craft.shipScale || 0.86) * 0.95,
      power: Math.min(3, 1 + (craft.stats.power || 0)),
      livery: craft.livery
    });
    ctx.restore();
  }

  function craftStatScores(c) {
    const s = c.stats;
    const speed = clamp(Math.round((s.speed - 470) / 55), 1, 5);
    const power = clamp(2 + (s.power || 0) + Math.round((0.105 - s.fireRate) * 160), 1, 5);
    const survive = clamp(2 + (s.lives || 0) + (s.bombs || 0), 1, 5);
    return { speed: speed, power: power, survive: survive };
  }

  function renderShop() {
    if (!$('craftGrid')) return;
    const d = P.data;

    let ch = '';
    for (let i = 0; i < P.CRAFTS.length; i++) {
      const c = P.CRAFTS[i];
      const owned = d.owned.indexOf(c.id) >= 0;
      const equipped = d.equip === c.id;
      const sc = craftStatScores(c);
      let btn;
      if (equipped) btn = '<button type="button" class="btn-ghost craft-buy is-on" disabled>使用中</button>';
      else if (owned) btn = '<button type="button" class="btn-ghost craft-buy" data-craft-buy="' + c.id + '">装备</button>';
      else btn = '<button type="button" class="btn-primary craft-buy" data-craft-buy="' + c.id + '">' + fmt(c.price) + ' 金币</button>';
      ch += '<article class="craft-card' + (equipped ? ' active' : '') + '">' +
        '<div class="craft-preview"><canvas data-preview="' + c.id + '"></canvas>' +
        '<span class="craft-tag">' + c.tag + '</span></div>' +
        '<div class="craft-body">' +
        '<div class="craft-head"><h4>' + c.name + '</h4>' +
        (equipped ? '<span class="craft-state">使用中</span>' : (owned ? '<span class="craft-state owned">已拥有</span>' : '')) +
        '</div>' +
        '<p class="craft-desc">' + c.desc + '</p>' +
        '<div class="stat-row"><span>速度</span><div class="stat-dots">' + dots(sc.speed) + '</div></div>' +
        '<div class="stat-row"><span>火力</span><div class="stat-dots">' + dots(sc.power) + '</div></div>' +
        '<div class="stat-row"><span>生存</span><div class="stat-dots">' + dots(sc.survive) + '</div></div>' +
        btn +
        '</div></article>';
    }
    $('craftGrid').innerHTML = ch;

    const cvs = $('craftGrid').querySelectorAll('canvas[data-preview]');
    for (let i = 0; i < cvs.length; i++) {
      preview(cvs[i], P.craftById(cvs[i].getAttribute('data-preview')));
    }

    let uh = '';
    for (let i = 0; i < P.UPGRADES.length; i++) {
      const u = P.UPGRADES[i];
      const lv = d.upgrades[u.id] || 0;
      const maxed = lv >= u.max;
      const price = maxed ? 0 : u.prices[lv];
      uh += '<div class="upgrade-row">' +
        '<span class="up-icon">' + (ICONS[u.icon] || '') + '</span>' +
        '<div class="up-copy"><strong>' + u.name + ' <em>Lv.' + lv + ' / ' + u.max + '</em></strong><span>' + u.desc + '</span></div>' +
        '<div class="up-dots">' + dots(lv, u.max) + '</div>' +
        '<button type="button" class="btn-ghost up-buy' + (maxed ? ' is-on' : '') + '" data-upgrade-buy="' + u.id + '"' + (maxed ? ' disabled' : '') + '>' +
        (maxed ? '已满级' : fmt(price) + ' 金币') + '</button>' +
        '</div>';
    }
    $('upgradeList').innerHTML = uh;
    refreshCoins();
  }

  function toast(msg, ok) {
    const el = $('shopToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('bad', !ok);
    el.classList.remove('hidden');
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.add('hidden'); }, 1900);
  }

  function buyCraft(id) {
    const r = P.buyCraft(id);
    toast(r.msg, r.ok);
    Sound.play(r.ok ? 'pick' : 'ui');
    renderShop();
    refreshMenu();
  }

  function buyUpgrade(id) {
    const r = P.buyUpgrade(id);
    toast(r.msg, r.ok);
    Sound.play(r.ok ? 'pick' : 'ui');
    renderShop();
    refreshMenu();
  }

  /* ---------- 菜单 ---------- */
  function refreshMenu() {
    const craft = P.craftById(P.data.equip);
    if ($('menuCraft')) $('menuCraft').textContent = craft.name;
    if ($('bestMenu')) $('bestMenu').textContent = fmt(P.data.best);
    if ($('menuProgress')) $('menuProgress').textContent = '已解锁 ' + P.unlockedCount() + ' / ' + P.levelCount() + ' 关';
    if ($('menuCoins')) $('menuCoins').textContent = fmt(P.data.coins);
    refreshCoins();
  }

  /* ---------- 屏幕切换 ---------- */
  function openLevels() {
    state.chapter = Math.floor((P.data.unlocked - 1) / 10);
    renderLevels();
    refreshCoins();
    hide($('menu'));
    hide($('shop'));
    show($('levels'));
    document.body.classList.add('in-page');
    if ($('levels')) $('levels').scrollTop = 0;
    window.scrollTo(0, 0);
    Sound.play('ui');
  }

  function closeLevels() {
    hide($('levels'));
    show($('menu'));
    document.body.classList.remove('in-page');
    window.scrollTo(0, 0);
    refreshMenu();
    Sound.play('ui');
  }

  function openShop(returnTo) {
    state.shopReturn = returnTo || 'menu';
    renderShop();
    hide($('menu'));
    hide($('levels'));
    show($('shop'));
    document.body.classList.add('in-page');
    if ($('shop')) $('shop').scrollTop = 0;
    window.scrollTo(0, 0);
    Sound.play('ui');
  }

  function closeShop() {
    hide($('shop'));
    if (state.shopReturn === 'levels') {
      renderLevels();
      show($('levels'));
    } else {
      show($('menu'));
      document.body.classList.remove('in-page');
      refreshMenu();
    }
    window.scrollTo(0, 0);
    Sound.play('ui');
  }

  /* ---------- 音效开关 ---------- */
  const ICON_ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5h3.4L12 5.4v13.2l-4.6-4.1H4z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path><path d="M15.4 8.6a5 5 0 0 1 0 6.8M18 6.2a8.6 8.6 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5h3.4L12 5.4v13.2l-4.6-4.1H4z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"></path><path d="m15.5 9.5 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>';

  function updateSoundIcon() {
    const btn = $('soundToggle');
    if (!btn) return;
    const muted = !!P.data.muted;
    btn.innerHTML = muted ? ICON_OFF : ICON_ON;
    btn.classList.toggle('muted', muted);
    btn.setAttribute('aria-label', muted ? '打开音效' : '关闭音效');
    btn.title = muted ? '打开音效（M）' : '关闭音效（M）';
  }

  function toggleMute() {
    P.data.muted = !P.data.muted;
    P.save();
    Sound.setMuted(P.data.muted);
    if (!P.data.muted) Sound.play('ui');
    updateSoundIcon();
  }

  /* ---------- 初始化 ---------- */
  function init(cb) {
    state.cb = cb || state.cb;
    Sound.setMuted(!!P.data.muted);
    updateSoundIcon();
    refreshMenu();
    refreshCoins();

    if ($('soundToggle')) $('soundToggle').addEventListener('click', toggleMute);
    if ($('startBtn')) $('startBtn').addEventListener('click', function (e) { e.preventDefault(); openLevels(); });
    if ($('shopBtn')) $('shopBtn').addEventListener('click', function (e) { e.preventDefault(); openShop('menu'); });
    if ($('levelsShopBtn')) $('levelsShopBtn').addEventListener('click', function (e) { e.preventDefault(); openShop('levels'); });

    const backs = document.querySelectorAll('[data-back]');
    for (let i = 0; i < backs.length; i++) {
      backs[i].addEventListener('click', function (e) {
        e.preventDefault();
        if (this.getAttribute('data-back') === 'shop') closeShop();
        else if (this.getAttribute('data-back') === 'levels') closeLevels();
      });
    }

    if ($('chapterTabs')) {
      $('chapterTabs').addEventListener('click', function (e) {
        const tab = e.target.closest('[data-chapter]');
        if (!tab || tab.disabled) return;
        state.chapter = parseInt(tab.getAttribute('data-chapter'), 10) || 0;
        renderLevels();
        Sound.play('ui');
      });
    }

    if ($('levelGrid')) {
      $('levelGrid').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-level]');
        if (!btn || btn.disabled) return;
        startLevel(btn.getAttribute('data-level'));
      });
    }

    if ($('continueBtn')) {
      $('continueBtn').addEventListener('click', function () {
        startLevel(this.getAttribute('data-level'));
      });
    }

    if ($('craftGrid')) {
      $('craftGrid').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-craft-buy]');
        if (!btn || btn.disabled) return;
        buyCraft(btn.getAttribute('data-craft-buy'));
      });
    }
    if ($('upgradeList')) {
      $('upgradeList').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-upgrade-buy]');
        if (!btn || btn.disabled) return;
        buyUpgrade(btn.getAttribute('data-upgrade-buy'));
      });
    }
  }

  window.Screens = {
    init: init,
    openLevels: openLevels,
    closeLevels: closeLevels,
    openShop: openShop,
    closeShop: closeShop,
    refreshMenu: refreshMenu,
    refreshCoins: refreshCoins,
    toggleMute: toggleMute,
    updateSoundIcon: updateSoundIcon,
    COIN_SVG: COIN_SVG
  };
})();
