/* 云海飞行岛 — 游戏主体 */
(function () {
  'use strict';

  const W = Art.W, H = Art.H;
  const TAU = Math.PI * 2;
  const RUN_STAGES = 3;
  const P = window.Profile;
  const Sound = window.Sound;
  const Screens = window.Screens;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const stageEl = document.getElementById('stage');
  const $ = function (id) { return document.getElementById(id); };
  const clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  const rand = function (a, b) { return a + Math.random() * (b - a); };
  const isCoarse = function () {
    try { return window.matchMedia('(pointer:coarse)').matches; } catch (e) { return false; }
  };
  function updateRotateCard() {
    const show = G.state === 'playing' && isCoarse() && window.innerHeight > window.innerWidth;
    const el = $('rotate-card');
    if (el) el.classList.toggle('hidden', !show);
  }

  /* ---------- 画布分辨率 ---------- */
  let dpr = 1;
  function resizeCanvas() {
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (d !== dpr || canvas.width !== Math.round(W * d)) {
      dpr = d;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  /* ---------- 存档 ---------- */
  function readNum(key, fallback) {
    try {
      const v = parseInt(localStorage.getItem(key) || '', 10);
      return isNaN(v) ? fallback : v;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, String(val)); } catch (e) { /* 隐私模式忽略 */ }
  }

  /* ---------- 状态 ---------- */
  const G = {
    state: 'menu',
    time: 0,
    scroll: 0,
    theme: 'day',
    score: 0,
    best: P.data.best,
    lives: 3,
    bombs: 2,
    power: 1,
    combo: 1,
    streak: 0,
    comboTimer: 0,
    stageIndex: 0,
    stageTime: 0,
    stage: null,
    diff: 'normal',
    diffCfg: DIFFS.normal,
    boss: null,
    phase: 'fight',
    clearTimer: 0,
    shake: 0,
    flash: 0,
    hitFlash: 0,
    bombCd: 0,
    win: false,
    newRecord: false,
    fired: 0,
    coinsEarned: 0,
    runTime: 0,
    startStage: 0,
    maxLives: 3,
    maxBombs: 3,
    saveTimer: 0,
    livery: null,
    shipScale: 0.86,
    overNext: -1
  };

  const player = {
    x: 230, y: H / 2, tx: 230, ty: H / 2, tilt: 0,
    fireCd: 0, invuln: 2, vy: 0,
    speed: 560, fireRate: 0.105, invulnBase: 2.5, coinMul: 1
  };

  let pBullets = [];
  let eBullets = [];
  let enemies = [];
  let pickups = [];
  let particles = [];
  let texts = [];
  let pillars = [];
  let waves = [];

  /* 雨滴 */
  const rain = [];
  (function () {
    for (let i = 0; i < 90; i++) {
      rain.push({ x: Math.random() * W, y: Math.random() * H, len: rand(10, 26), sp: rand(620, 980), a: rand(0.12, 0.35) });
    }
  })();

  /* ---------- 输入 ---------- */
  const keys = Object.create(null);
  let drag = null;

  window.addEventListener('keydown', function (e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
    if (e.repeat) return;
    keys[e.code] = true;
    if (e.code === 'Escape' && Screens) {
      const levelsEl = $('levels');
      const shopEl = $('shop');
      if (levelsEl && !levelsEl.classList.contains('hidden')) { Screens.closeLevels(); return; }
      if (shopEl && !shopEl.classList.contains('hidden')) { Screens.closeShop(); return; }
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (G.state === 'playing') pauseGame();
      else if (G.state === 'paused') resumeGame();
    }
      if (e.code === 'Space' && G.state === 'playing') useBomb();
    if (e.code === 'KeyM') Screens.toggleMute();
    if (e.code === 'Enter') {
      if (G.state === 'menu') Screens.openLevels();
      else if (G.state === 'over') overPrimary();
      else if (G.state === 'paused') resumeGame();
    }
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { if (G.state === 'playing') pauseGame(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && G.state === 'playing') pauseGame();
  });

  stageEl.addEventListener('pointerdown', function (e) {
    if (G.state !== 'playing') return;
    if (e.target.closest && e.target.closest('button')) return;
    drag = { id: e.pointerId, px: e.clientX, py: e.clientY, sx: player.x, sy: player.y };
    player.tx = player.x;
    player.ty = player.y;
    if (stageEl.setPointerCapture) {
      try { stageEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
  });
  stageEl.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    const rect = canvas.getBoundingClientRect();
    const k = W / rect.width;
    player.tx = clamp(drag.sx + (e.clientX - drag.px) * k, 42, W - 54);
    player.ty = clamp(drag.sy + (e.clientY - drag.py) * k, 52, H - 58);
  });
  function endDrag(e) {
    if (drag && e.pointerId === drag.id) drag = null;
  }
  stageEl.addEventListener('pointerup', endDrag);
  stageEl.addEventListener('pointercancel', endDrag);
  stageEl.addEventListener('pointerleave', function (e) { if (drag && e.pointerId === drag.id) drag = null; });

  /* ---------- HUD ---------- */
  const elLives = $('livesChip');
  const elBombs = $('bombCount');
  const elScore = $('scoreVal');
  const elCoins = $('coinCount');
  const elCombo = $('comboTag');
  const elBossBar = $('bossbar');
  const elBossFill = $('bossFill');
  const elBossName = $('bossName');
  const hudCache = { lives: -1, bombs: -1, score: -1, combo: -1, maxLives: -1, coins: -1 };

  const HEART = '<svg viewBox="0 0 24 24" class="__C__"><path d="M12 20.4S4.9 16 3.1 11.7A5.1 5.1 0 0 1 12 5.9a5.1 5.1 0 0 1 8.9 5.8C19.1 16 12 20.4 12 20.4z" fill="#FF5D6C" stroke="#1b2a4a" stroke-width="1.9" stroke-linejoin="round"></path><circle cx="9.2" cy="9.6" r="1.3" fill="#FFF6E2" opacity=".85"></circle></svg>';

  function updateHUD() {
    const maxLives = Math.max(hudCache.maxLives, G.lives);
    if (G.lives !== hudCache.lives || maxLives !== hudCache.maxLives) {
      hudCache.lives = G.lives;
      hudCache.maxLives = maxLives;
      let html = '';
      const shown = Math.min(G.lives, 8);
      for (let i = 0; i < Math.max(shown, 1); i++) {
        html += HEART.replace('__C__', 'heart');
      }
      if (G.lives > 8) html += '<span class="heart-more">+' + (G.lives - 8) + '</span>';
      elLives.innerHTML = html;
    }
    if (G.bombs !== hudCache.bombs) {
      hudCache.bombs = G.bombs;
      elBombs.textContent = G.bombs;
    }
    if (P.data.coins !== hudCache.coins) {
      const grew = P.data.coins > hudCache.coins;
      hudCache.coins = P.data.coins;
      if (elCoins) elCoins.textContent = P.data.coins.toLocaleString('en-US');
      if (grew && elCoins) {
        const chip = elCoins.parentNode;
        chip.classList.add('pop');
        setTimeout(function () { chip.classList.remove('pop'); }, 170);
      }
    }
    if (G.score !== hudCache.score) {
      hudCache.score = G.score;
      elScore.textContent = G.score.toLocaleString('en-US');
    }
    if (G.combo !== hudCache.combo) {
      const grew = G.combo > hudCache.combo;
      hudCache.combo = G.combo;
      elCombo.textContent = 'x' + G.combo;
      elCombo.classList.toggle('muted', G.combo <= 1);
      if (grew) {
        elCombo.classList.add('pop');
        setTimeout(function () { elCombo.classList.remove('pop'); }, 130);
      }
    }
    if (G.boss) {
      elBossFill.style.width = Math.max(0, (G.boss.hp / G.boss.maxHp) * 100) + '%';
    }
  }

  function banner(tag, name, cls) {
    const b = $('banner');
    b.className = '';
    b.innerHTML = '<span class="banner-tag">' + tag + '</span><span class="banner-name">' + name + '</span>';
    void b.offsetWidth;
    b.classList.add('show');
    if (cls) b.classList.add(cls);
  }

  /* ---------- 粒子与文字 ---------- */
  function burst(x, y, n, color, opts) {
    opts = opts || {};
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const sp = rand(opts.speedMin || 40, opts.speedMax || 260);
      particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: rand(opts.lifeMin || 0.25, opts.lifeMax || 0.7),
        max: opts.lifeMax || 0.7,
        size: rand(opts.sizeMin || 2, opts.sizeMax || 6),
        color: color,
        shape: opts.shape || 'dot',
        rot: Math.random() * TAU,
        drag: opts.drag == null ? 2.2 : opts.drag
      });
    }
  }

  function spark(x, y, color) {
    burst(x, y, 4, color || '#FFE27A', { speedMin: 30, speedMax: 120, lifeMin: 0.14, lifeMax: 0.28, sizeMin: 1.4, sizeMax: 3 });
  }

  function addText(x, y, str, color, size) {
    texts.push({ x: x, y: y, text: str, color: color || '#FFF6E2', size: size || 20, life: 0.9, max: 0.9, vy: -46 });
  }

  /* ---------- 金币与计时 ---------- */
  function formatTime(sec) {
    const total = Math.max(0, Math.floor(sec));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function earnCoins(n, x, y, label) {
    const amount = Math.max(1, Math.round(n * (player.coinMul || 1)));
    P.data.coins += amount;
    G.coinsEarned += amount;
    hudCache.coins = -1;
    if (label && x != null) addText(x, y, '+' + amount + ' 金币', '#FFC93C', 22);
    Sound.play('coin');
    return amount;
  }

  function dropCoin(x, y, value) {
    pickups.push({
      x: x, y: y, kind: 'coin', value: value || 5,
      phase: Math.random() * TAU, r: 18
    });
  }

  /* ---------- 初始化关卡 ---------- */
  function setupStage(i) {
    for (let k = 0; k < pickups.length; k++) {
      if (pickups[k].kind === 'coin') earnCoins(pickups[k].value || 5, null, null, false);
    }
    G.stageIndex = i;
    G.stage = STAGES[i];
    G.stageTime = 0;
    G.theme = G.stage.theme;
    G.phase = 'fight';
    G.clearTimer = 0;
    G.fired = {};
    G.powerDrop = false;
    G.boss = null;
    eBullets = [];
    pBullets = [];
    pickups = [];
    pillars = [];
    waves = [];
    elBossBar.classList.add('hidden');
    $('stageTag').textContent = 'STAGE ' + String(i + 1).padStart(2, '0');
    $('stageName').textContent = G.stage.name;
    banner('STAGE ' + (i + 1), G.stage.name);
    Sound.play('stage');
  }

  function startRun(startIndex) {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const st = P.stats();
    G.startStage = clamp(startIndex || 0, 0, STAGES.length - 1);
    G.state = 'playing';
    G.score = 0;
    G.coinsEarned = 0;
    G.runTime = 0;
    G.saveTimer = 0;
    G.combo = 1;
    G.streak = 0;
    G.comboTimer = 0;
    G.shake = 0;
    G.flash = 0;
    G.hitFlash = 0;
    G.bombCd = 0;
    G.win = false;
    G.newRecord = false;
    G.diffCfg = DIFFS[G.diff] || DIFFS.normal;
    G.maxLives = G.diffCfg.lives + st.livesBonus;
    G.lives = G.maxLives;
    G.maxBombs = Math.max(3, st.bombs);
    G.bombs = st.bombs;
    G.power = st.power;
    player.speed = st.speed;
    player.fireRate = st.fireRate;
    player.invulnBase = st.invuln;
    player.coinMul = st.coinMul;
    G.livery = st.craft.livery || null;
    G.shipScale = st.craft.shipScale || 0.86;
    hudCache.lives = -1;
    hudCache.maxLives = -1;
    hudCache.bombs = -1;
    hudCache.score = -1;
    hudCache.combo = -1;
    hudCache.coins = -1;

    player.x = 230;
    player.y = H / 2;
    player.tx = player.x;
    player.ty = player.y;
    player.invuln = 2.4;
    player.fireCd = 0;
    player.tilt = 0;
    drag = null;

    enemies = [];
    particles = [];
    texts = [];
    pillars = [];
    waves = [];
    eBullets = [];
    pBullets = [];
    pickups = [];

    $('menu').classList.add('hidden');
    $('levels').classList.add('hidden');
    $('shop').classList.add('hidden');
    $('over').classList.add('hidden');
    $('pause').classList.add('hidden');
    document.body.classList.remove('in-page');
    $('hud').classList.remove('hidden');
    $('touch-controls').classList.toggle('hidden', !isCoarse());
    setupStage(G.startStage);
    updateHUD();
    goFullscreen();
    updateRotateCard();
    Sound.play('ui');
  }

  function goFullscreen() {
    try {
      if (!window.matchMedia('(pointer:coarse)').matches) return;
      const el = document.documentElement;
      if (el.requestFullscreen) {
        const p = el.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      }
      if (screen.orientation && screen.orientation.lock) {
        const p2 = screen.orientation.lock('landscape');
        if (p2 && p2.catch) p2.catch(function () {});
      }
    } catch (e) { /* 不支持则忽略 */ }
  }

  function overPrimary() {
    if (G.state !== 'over') return;
    if (!G.win) { startRun(G.stageIndex); return; }
    if (G.overNext >= 0) { startRun(G.overNext); return; }
    enterLevelsFromResults();
  }

  function quitToLevels() {
    P.save();
    G.state = 'menu';
    G.boss = null;
    pillars = [];
    eBullets = [];
    $('hud').classList.add('hidden');
    $('bossbar').classList.add('hidden');
    $('pause').classList.add('hidden');
    $('over').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    $('rotate-card').classList.add('hidden');
    Screens.openLevels();
  }

  function enterLevelsFromResults() {
    G.state = 'menu';
    G.boss = null;
    $('hud').classList.add('hidden');
    $('bossbar').classList.add('hidden');
    $('over').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    $('rotate-card').classList.add('hidden');
    Screens.openLevels();
  }

  function toMenu() {
    G.state = 'menu';
    G.boss = null;
    pillars = [];
    $('menu').classList.remove('hidden');
    $('levels').classList.add('hidden');
    $('shop').classList.add('hidden');
    $('hud').classList.add('hidden');
    $('bossbar').classList.add('hidden');
    $('pause').classList.add('hidden');
    $('over').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    $('rotate-card').classList.add('hidden');
    document.body.classList.remove('in-page');
    elBossBar.classList.add('hidden');
    Screens.refreshMenu();
  }

  function pauseGame() {
    if (G.state !== 'playing') return;
    G.state = 'paused';
    $('pause').classList.remove('hidden');
    updateRotateCard();
    P.save();
    Sound.play('pause');
  }
  function resumeGame() {
    if (G.state !== 'paused') return;
    G.state = 'playing';
    $('pause').classList.add('hidden');
    updateRotateCard();
    drag = null;
    Sound.play('ui');
  }

  function endGame(win) {
    G.state = 'over';
    G.win = !!win;
    const finalLevel = G.stageIndex >= STAGES.length - 1;
    G.overNext = (win && !finalLevel) ? G.stageIndex + 1 : -1;
    if (win) earnCoins(400 + (G.stageIndex + 1) * 12, null, null, false);
    const prevBest = P.data.best;
    G.newRecord = G.score > prevBest;
    P.setBest(G.score);
    G.best = P.data.best;
    P.save();
    let kicker = '航班结束';
    let title = '坠入云海';
    let text = '再来一次，这次躲得更漂亮些。';
    if (win && finalLevel) {
      kicker = '全航线通关';
      title = '云海尽头';
      text = '五十段航线全部打通，云海重新安静下来。';
    } else if (win) {
      kicker = '航段完成';
      title = '三关已清空';
      text = '补给已入账，继续下一段，或者回关卡页换条航线。';
    }
    $('overKicker').textContent = kicker;
    $('overTitle').textContent = title;
    $('overText').textContent = text;
    $('againBtn').textContent = !win ? '再试一次' : (finalLevel ? '回到关卡选择' : '继续下一段');
    $('overLevelsBtn').classList.toggle('hidden', win && finalLevel);
    $('overScore').textContent = G.score.toLocaleString('en-US');
    $('overBest').textContent = G.best.toLocaleString('en-US');
    $('overCoins').textContent = '+' + G.coinsEarned.toLocaleString('en-US');
    $('overTime').textContent = formatTime(G.runTime);
    $('newRecord').classList.toggle('hidden', !G.newRecord);
    $('over').classList.remove('hidden');
    $('levels').classList.add('hidden');
    $('shop').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    $('rotate-card').classList.add('hidden');
    drag = null;
    Screens.refreshCoins();
    Sound.play(win ? 'win' : 'lose');
  }

  /* ---------- 生成 ---------- */
  function makeEnemy(type, x, y) {
    const cfg = G.diffCfg;
    const stageHp = (G.stage && G.stage.hpMul) || 1;
    const stageFire = (G.stage && G.stage.fireMul) || 1;
    const base = {
      type: type, x: x, y: y, baseY: y, t: Math.random() * 0.6,
      phase: Math.random() * TAU, flash: 0, dead: false,
      fireCd: rand(0.8, 2.2), fireRate: 2.2
    };
    if (type === 'balloon') {
      base.hp = 16 * cfg.hpMul * stageHp; base.r = 24; base.speed = 105; base.score = 120;
      base.fireRate = 2.4 / stageFire; base.drop = 0.14; base.coin = 5;
    } else if (type === 'bird') {
      base.hp = 9 * cfg.hpMul * stageHp; base.r = 18; base.speed = 330; base.score = 90;
      base.fireRate = 99; base.drop = 0.08; base.coin = 4;
    } else {
      base.hp = 52 * cfg.hpMul * stageHp; base.r = 38; base.speed = 58; base.score = 320;
      base.fireRate = 2.6 / stageFire; base.drop = 0.3; base.coin = 8;
    }
    base.maxHp = base.hp;
    return base;
  }

  function spawnFormation(kind, opt) {
    opt = opt || {};
    if (kind === 'balloonRow') {
      const n = opt.n || 3;
      const y = opt.y || H * 0.4;
      for (let i = 0; i < n; i++) {
        enemies.push(makeEnemy('balloon', W + 80 + i * 96, y + (i % 2 ? 24 : -24)));
      }
    } else if (kind === 'balloonArc') {
      const n = opt.n || 5;
      for (let i = 0; i < n; i++) {
        const e = makeEnemy('balloon', W + 70 + i * 88, H * 0.5);
        e.baseY = H * 0.5 + Math.sin((i / (n - 1)) * Math.PI) * -150 + 60;
        e.y = e.baseY;
        e.phase = i * 0.8;
        enemies.push(e);
      }
    } else if (kind === 'birds') {
      const n = opt.n || 6;
      for (let i = 0; i < n; i++) {
        const e = makeEnemy('bird', W + 80 + i * 90 + rand(0, 40), rand(90, H - 110));
        e.fireCd = 0;
        enemies.push(e);
      }
    } else if (kind === 'airship') {
      const n = opt.n || 1;
      for (let i = 0; i < n; i++) {
        enemies.push(makeEnemy('airship', W + 90 + i * 160, opt.y || rand(140, H - 160)));
      }
    } else if (kind === 'pickup') {
      for (let i = 0; i < 2; i++) {
        pickups.push({
          x: W + 120 + i * 70, y: rand(180, H - 180),
          kind: Math.random() < 0.55 ? 'power' : 'bomb',
          phase: Math.random() * TAU, r: 24
        });
      }
      pickups.push({ x: W + 260, y: rand(160, H - 160), kind: 'coin', value: 12, phase: Math.random() * TAU, r: 18 });
    }
  }

  /* ---------- 子弹 ---------- */
  function eShot(x, y, ang, speed, r, opts) {
    const b = {
      x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      ang: ang, r: r || 7, kind: 'orb', t: 0,
      color: '#FF6B76', deep: '#D93D50', glow: 'rgba(255,93,108,.26)'
    };
    if (opts) for (const k in opts) b[k] = opts[k];
    eBullets.push(b);
  }

  function ring(x, y, n, speed, r, opts) {
    const off = Math.random() * TAU;
    const count = Math.max(6, Math.round(n));
    for (let i = 0; i < count; i++) {
      eShot(x, y, off + (i / count) * TAU, speed, r, opts);
    }
  }

  function fan(x, y, count, spread, speed, r, opts) {
    const base = Math.atan2(player.y - y, player.x - x);
    for (let i = 0; i < count; i++) {
      const a = base + (i - (count - 1) / 2) * spread;
      eShot(x, y, a, speed, r, opts);
    }
  }

  const SHARD = { kind: 'shard', color: '#37C9A1', glow: 'rgba(55,201,161,.3)' };
  const GOLD = { color: '#FF8A3C', deep: '#C7501E', glow: 'rgba(255,138,60,.3)' };
  const PURPLE = { color: '#B06CFF', deep: '#7C4DD6', glow: 'rgba(176,108,255,.3)' };

  /* ---------- 开火 ---------- */
  function playerFire() {
    Sound.play('shoot');
    const p = G.power;
    const bx = player.x + 34, by = player.y;
    if (p === 1) {
      pBullets.push({ x: bx, y: by - 9, vx: 1180, vy: 0, ang: 0, dmg: 3, r: 6 });
      pBullets.push({ x: bx, y: by + 9, vx: 1180, vy: 0, ang: 0, dmg: 3, r: 6 });
    } else if (p === 2) {
      pBullets.push({ x: bx, y: by, vx: 1200, vy: 0, ang: 0, dmg: 3.2, r: 6 });
      pBullets.push({ x: bx - 6, y: by - 12, vx: 1150, vy: -150, ang: -0.13, dmg: 2.6, r: 5 });
      pBullets.push({ x: bx - 6, y: by + 12, vx: 1150, vy: 150, ang: 0.13, dmg: 2.6, r: 5 });
    } else {
      pBullets.push({ x: bx, y: by, vx: 1260, vy: 0, ang: 0, dmg: 3.6, r: 7 });
      pBullets.push({ x: bx - 4, y: by - 10, vx: 1200, vy: -110, ang: -0.09, dmg: 2.8, r: 5 });
      pBullets.push({ x: bx - 4, y: by + 10, vx: 1200, vy: 110, ang: 0.09, dmg: 2.8, r: 5 });
      pBullets.push({ x: bx - 10, y: by - 18, vx: 1120, vy: -310, ang: -0.27, dmg: 2.2, r: 5 });
      pBullets.push({ x: bx - 10, y: by + 18, vx: 1120, vy: 310, ang: 0.27, dmg: 2.2, r: 5 });
    }
  }

  function useBomb() {
    if (G.state !== 'playing' || G.bombs <= 0 || G.bombCd > 0) return;
    G.bombs--;
    G.bombCd = 0.7;
    Sound.play('bomb');
    G.flash = 0.9;
    G.shake = 20;
    hudCache.bombs = -1;
    for (let i = 0; i < eBullets.length; i++) {
      const b = eBullets[i];
      burst(b.x, b.y, 2, '#FFF3B0', { speedMin: 10, speedMax: 60, lifeMin: 0.2, lifeMax: 0.4, sizeMin: 1.5, sizeMax: 3 });
    }
    eBullets = [];
    for (let i = 0; i < enemies.length; i++) {
      damageEnemy(enemies[i], 90, true);
    }
    if (G.boss) damageBoss(70);
    particles.push({ x: player.x, y: player.y, vx: 0, vy: 0, life: 0.8, max: 0.8, size: 60, color: 'rgba(255,243,176,0.9)', shape: 'wave', rot: 0, drag: 0 });
    burst(player.x, player.y, 26, '#FFF3B0', { speedMin: 80, speedMax: 420, lifeMin: 0.3, lifeMax: 0.7, sizeMin: 2, sizeMax: 7 });
  }

  /* ---------- 伤害与死亡 ---------- */
  function damageEnemy(e, dmg, silent) {
    if (e.dead) return;
    e.hp -= dmg;
    e.flash = 0.5;
    Sound.play('hit');
    if (e.hp <= 0) killEnemy(e, silent);
  }

  function killEnemy(e, silent) {
    if (e.dead) return;
    e.dead = true;
    G.streak++;
    G.combo = Math.min(8, 1 + Math.floor(G.streak / 4));
    G.comboTimer = 3;
    const gain = Math.round(e.score * G.combo * G.diffCfg.scoreMul);
    G.score += gain;
    addText(e.x, e.y - 16, '+' + gain, '#FFE27A', e.type === 'airship' ? 24 : 19);
    burst(e.x, e.y, e.type === 'airship' ? 22 : 12, '#FFC93C', { speedMin: 60, speedMax: 300, sizeMin: 2, sizeMax: 6 });
    burst(e.x, e.y, e.type === 'airship' ? 10 : 6, '#FF6B76', { speedMin: 20, speedMax: 160, sizeMin: 3, sizeMax: 8, shape: 'smoke', lifeMin: 0.3, lifeMax: 0.8 });
    if (!silent) {
      Sound.play('boom');
      const roll = Math.random();
      if (roll < (e.drop || 0.1)) {
        pickups.push({
          x: e.x, y: e.y, kind: Math.random() < 0.62 ? 'power' : (Math.random() < 0.7 ? 'bomb' : 'heal'),
          phase: Math.random() * TAU, r: 24
        });
      }
      const coinChance = e.type === 'airship' ? 1 : e.type === 'balloon' ? 0.72 : 0.5;
      if (Math.random() < coinChance) {
        const n = e.type === 'airship' ? 2 : 1;
        for (let c = 0; c < n; c++) dropCoin(e.x + rand(-16, 16), e.y + rand(-12, 12), e.coin || 5);
      }
    }
  }

  function damageBoss(dmg) {
    const b = G.boss;
    if (!b) return;
    b.hp -= dmg;
    b.hitFlash = 0.18;
    Sound.play('hit');
    if (b.hp <= 0) defeatBoss();
  }

  function defeatBoss() {
    const b = G.boss;
    if (!b) return;
    const gain = Math.round(5000 * G.combo * G.diffCfg.scoreMul);
    G.score += gain;
    addText(b.x, b.y - 30, '+' + gain, '#FFC93C', 34);
    burst(b.x, b.y, 60, '#FFC93C', { speedMin: 60, speedMax: 480, sizeMin: 2, sizeMax: 9, lifeMin: 0.4, lifeMax: 1.1 });
    burst(b.x, b.y, 30, '#FF6B76', { speedMin: 20, speedMax: 280, sizeMin: 5, sizeMax: 14, shape: 'smoke', lifeMin: 0.5, lifeMax: 1.2 });
    burst(b.x, b.y, 18, '#FFF6E2', { speedMin: 100, speedMax: 500, sizeMin: 4, sizeMax: 9, shape: 'star', lifeMin: 0.4, lifeMax: 0.9 });
    for (let i = 0; i < 3; i++) {
      pickups.push({ x: b.x - 40 + i * 50, y: b.y + rand(-40, 40), kind: i === 0 ? 'power' : 'bomb', phase: Math.random() * TAU, r: 24 });
    }
    G.boss = null;
    G.phase = 'clear';
    G.clearTimer = 2.9;
    G.shake = 28;
    G.flash = 0.75;
    eBullets = [];
    pillars = [];
    elBossBar.classList.add('hidden');
    const bonus = Math.round(G.stage.clearBonus * G.diffCfg.scoreMul);
    G.score += bonus;
    for (let i = 0; i < 8; i++) dropCoin(b.x + rand(-130, 110), b.y + rand(-70, 70), 6 + G.stageIndex * 2);
    const got = earnCoins(G.stage.clearCoins || 150, b.x - 40, b.y - 120, true);
    P.markClear(G.stageIndex);
    P.save();
    Screens.refreshCoins();
    Sound.play('bigBoom');
    banner('STAGE CLEAR', '+' + got + ' 金币', 'clear');
  }

  function hitPlayer() {
    if (G.state !== 'playing' || player.invuln > 0) return;
    G.lives--;
    G.streak = 0;
    G.combo = 1;
    G.comboTimer = 0;
    G.power = Math.max(1, G.power - 1);
    player.invuln = player.invulnBase || 2.5;
    Sound.play('hurt');
    G.shake = 24;
    G.hitFlash = 0.75;
    hudCache.lives = -1;
    hudCache.combo = -1;
    burst(player.x, player.y, 24, '#FF6B76', { speedMin: 60, speedMax: 320, sizeMin: 2, sizeMax: 7 });
    burst(player.x, player.y, 12, '#FFF6E2', { speedMin: 30, speedMax: 200, sizeMin: 3, sizeMax: 7, shape: 'smoke' });
    eBullets = eBullets.filter(function (b) {
      const dx = b.x - player.x, dy = b.y - player.y;
      return dx * dx + dy * dy > 170 * 170;
    });
    if (G.lives <= 0) {
      G.lives = 0;
      burst(player.x, player.y, 40, '#FFC93C', { speedMin: 60, speedMax: 420, sizeMin: 3, sizeMax: 9, shape: 'star' });
      G.state = 'dying';
      G.shake = 30;
      G.flash = 0.55;
      $('touch-controls').classList.add('hidden');
      setTimeout(function () {
        if (G.state === 'dying') endGame(false);
      }, 850);
    }
  }

  /* ---------- Boss ---------- */
  function spawnBoss() {
    const cfg = G.stage.boss;
    const hp = Math.round(cfg.hp * G.diffCfg.hpMul);
    G.boss = {
      type: cfg.type, name: cfg.name, x: W + 260, y: H / 2,
      bm: (G.diffCfg.bulletMul || 1) * (G.stage.bulletMul || 1),
      t: 0, hp: hp, maxHp: hp, phase: 1,
      cd1: 1.4, cd2: 2.6, cd3: 5, spiral: 0, spiralCd: 0,
      entering: true, hitFlash: 0, hitR: cfg.type === 'whale' ? 158 : cfg.type === 'golem' ? 108 : 132
    };
    G.phase = 'boss';
    elBossName.textContent = cfg.name;
    elBossBar.classList.remove('hidden');
    banner('WARNING', cfg.name, 'warn');
    Sound.play('warn');
    G.shake = 10;
    G.flash = 0.3;
  }

  function updateBoss(dt) {
    const b = G.boss;
    if (!b) return;
    b.t += dt;
    b.hitFlash = Math.max(0, b.hitFlash - dt);
    const d = G.diffCfg;
    const bm = b.bm || d.bulletMul;

    if (b.entering) {
      b.x += (1040 - b.x) * Math.min(1, dt * 2.4);
      if (Math.abs(b.x - 1040) < 4) { b.x = 1040; b.entering = false; }
      return;
    }

    b.x = 1040 + Math.sin(b.t * 0.55) * 24;
    b.y = H / 2 + Math.sin(b.t * 0.8) * 62;

    const ratio = b.hp / b.maxHp;
    const np = ratio > 0.7 ? 1 : ratio > 0.42 ? 2 : ratio > 0.18 ? 3 : 4;
    if (np !== b.phase) {
      b.phase = np;
      eBullets = [];
      G.shake = 16;
      G.flash = 0.3;
      burst(b.x, b.y, 26, '#FFF6E2', { speedMin: 80, speedMax: 360, sizeMin: 2, sizeMax: 6, shape: 'star' });
      addText(b.x, b.y - 130, 'PHASE ' + np, '#FFC93C', 28);
    }

    if (b.type === 'balloon') {
      b.cd1 -= dt;
      if (b.cd1 <= 0) {
        b.cd1 = (b.phase >= 4 ? 1.25 : b.phase === 3 ? 1.5 : 2.0) / d.fireMul;
        const ringCount = b.phase === 1 ? 16 : b.phase === 2 ? 22 : b.phase === 3 ? 26 : 30;
        ring(b.x - 40, b.y + 10, ringCount * bm, 165, 8, {});
        if (b.phase >= 3) ring(b.x - 40, b.y + 10, (b.phase === 4 ? 18 : 13) * bm, 108, 6, GOLD);
      }
      b.cd2 -= dt;
      if (b.cd2 <= 0) {
        b.cd2 = 1.35 / d.fireMul;
        fan(b.x - 118, b.y + 18, b.phase >= 2 ? 5 : 3, 0.2, 255, 8, GOLD);
      }
      b.cd3 -= dt;
      if (b.cd3 <= 0 && b.phase >= 2) {
        b.cd3 = 6.5 / d.fireMul;
        for (let i = -1; i <= 1; i += 2) {
          const e = makeEnemy('balloon', b.x - 90, b.y + i * 80);
          e.baseY = b.y + i * 80;
          enemies.push(e);
        }
      }
    } else if (b.type === 'golem') {
      b.cd1 -= dt;
      if (b.cd1 <= 0) {
        b.cd1 = 2.2 / d.fireMul;
        fan(b.x - 70, b.y + 44, Math.round(7 * bm), 0.17, 235, 8, SHARD);
      }
      if (b.phase >= 2) {
        b.spiralCd -= dt;
        if (b.spiralCd <= 0) {
          b.spiralCd = b.phase >= 4 ? 0.09 : b.phase === 3 ? 0.11 : 0.16;
          b.spiral += 0.52;
          const arms = b.phase >= 3 ? 3 : 2;
          for (let i = 0; i < arms; i++) eShot(b.x, b.y, b.spiral + (i * TAU) / arms, 150, 7, SHARD);
        }
      }
      b.cd2 -= dt;
      if (b.cd2 <= 0) {
        b.cd2 = 3.6 / d.fireMul;
        ring(b.x, b.y, 20 * bm, 175, 7, SHARD);
      }
    } else {
      b.cd1 -= dt;
      if (b.cd1 <= 0) {
        b.cd1 = 1.7 / d.fireMul;
        fan(b.x - 155, b.y + 20, Math.round(5 * bm), 0.16, 260, 9, GOLD);
      }
      if (b.phase >= 2) {
        b.spiralCd -= dt;
        if (b.spiralCd <= 0) {
          b.spiralCd = b.phase >= 4 ? 0.085 : b.phase === 3 ? 0.1 : 0.15;
          b.spiral += 0.5;
          const arms = b.phase >= 3 ? 3 : 2;
          for (let i = 0; i < arms; i++) eShot(b.x - 40, b.y + 26, b.spiral + (i * TAU) / arms, 160, 8, PURPLE);
        }
      }
      b.cd2 -= dt;
      if (b.cd2 <= 0) {
        b.cd2 = (b.phase >= 3 ? 3.2 : 4.4) / d.fireMul;
        const n = b.phase >= 4 ? 3 : b.phase >= 3 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          pillars.push({
            x: clamp(player.x + (n > 1 ? (i === 0 ? -90 : 90) : 0) + rand(-30, 30), 30, W - 30),
            warn: 0.95, life: 0, hit: false
          });
        }
      }
    }
  }

  /* ---------- 主更新 ---------- */
  function update(dt) {
    const cfg = G.diffCfg;
    G.runTime += dt;
    G.saveTimer += dt;
    if (G.saveTimer > 6) {
      G.saveTimer = 0;
      P.save();
    }
    if (G.phase !== 'clear') G.stageTime += dt;
    G.scroll += G.stage.scroll * dt;
    G.shake *= Math.pow(0.001, dt);
    if (G.shake < 0.3) G.shake = 0;
    G.flash = Math.max(0, G.flash - dt * 2.4);
    G.hitFlash = Math.max(0, G.hitFlash - dt * 2.2);
    G.bombCd = Math.max(0, G.bombCd - dt);

    /* 连击计时 */
    if (G.comboTimer > 0) {
      G.comboTimer -= dt;
      if (G.comboTimer <= 0) {
        G.streak = 0;
        G.combo = 1;
      }
    }

    /* 时间轴 */
    if (G.phase === 'fight') {
      const tl = G.stage.timeline;
      for (let i = 0; i < tl.length; i++) {
        if (!G.fired[i] && G.stageTime >= tl[i][0]) {
          G.fired[i] = true;
          spawnFormation(tl[i][1], tl[i][2]);
        }
      }
      if (!G.powerDrop && G.stageTime > G.stage.duration - 7) {
        G.powerDrop = true;
        pickups.push({
          x: clamp(player.x + 300, 320, W - 220), y: player.y,
          kind: G.power < 3 ? 'power' : 'bomb',
          phase: Math.random() * TAU, r: 24
        });
      }
      if (G.stageTime >= G.stage.duration) spawnBoss();
    }

    if (G.phase === 'clear') {
      G.clearTimer -= dt;
      if (G.clearTimer <= 0) {
        const played = G.stageIndex - G.startStage + 1;
        if (G.stageIndex < STAGES.length - 1 && played < RUN_STAGES) setupStage(G.stageIndex + 1);
        else endGame(true);
        return;
      }
    }

    /* 玩家移动 */
    if (player.invuln > 0) player.invuln -= dt;
    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    const ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    const prevY = player.y;
    const spd = player.speed || 560;
    const pad = (window.Gamepad && window.Gamepad.vector) ? window.Gamepad.vector() : { x: 0, y: 0 };
    let ax = kx + (pad.x || 0);
    let ay = ky + (pad.y || 0);
    const amag = Math.hypot(ax, ay);
    if (amag > 1) { ax /= amag; ay /= amag; }
    if (amag > 0.02) {
      player.x += ax * spd * dt;
      player.y += ay * spd * dt;
      player.tx = player.x;
      player.ty = player.y;
    } else if (drag) {
      const ease = 1 - Math.exp(-18 * dt);
      player.x += (player.tx - player.x) * ease;
      player.y += (player.ty - player.y) * ease;
    }
    player.x = clamp(player.x, 42, W - 54);
    player.y = clamp(player.y, 52, H - 58);
    player.vy = (player.y - prevY) / Math.max(dt, 0.0001);
    player.tilt += ((-player.vy * 0.0006) - player.tilt) * Math.min(1, dt * 10);

    /* 开火 */
    player.fireCd -= dt;
    if (player.fireCd <= 0) {
      playerFire();
      player.fireCd = player.fireRate || 0.105;
    }

    /* 玩家子弹 */
    for (let i = pBullets.length - 1; i >= 0; i--) {
      const b = pBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x > W + 40 || b.y < -40 || b.y > H + 40) pBullets.splice(i, 1);
    }

    /* 敌人 */
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      e.t += dt;
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 4);
      if (e.type === 'balloon') {
        e.x -= e.speed * dt;
        e.y = e.baseY + Math.sin(e.t * 2.1 + e.phase) * 26;
        e.fireCd -= dt;
        if (e.fireCd <= 0 && e.x < W - 30) {
          e.fireCd = e.fireRate / cfg.fireMul;
          const a = Math.atan2(player.y - e.y, player.x - e.x);
          eShot(e.x - 18, e.y, a, 205, 7, {});
        }
      } else if (e.type === 'bird') {
        e.x -= e.speed * dt;
        e.y += (player.y - e.y) * Math.min(1, dt * 0.9);
        e.y += Math.sin(e.t * 9 + e.phase) * 24 * dt;
      } else {
        e.x -= e.speed * dt;
        e.y = e.baseY + Math.sin(e.t * 1.4 + e.phase) * 12;
        e.fireCd -= dt;
        if (e.fireCd <= 0 && e.x < W - 20) {
          e.fireCd = e.fireRate / cfg.fireMul;
          fan(e.x - 36, e.y + 22, Math.round(3 * cfg.bulletMul * ((G.stage && G.stage.bulletMul) || 1)) + 1, 0.19, 220, 8, {});
        }
      }
    }

    /* Boss */
    updateBoss(dt);

    /* 敌方子弹 */
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const b = eBullets[i];
      b.t += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < -60 || b.x > W + 80 || b.y < -80 || b.y > H + 80) eBullets.splice(i, 1);
    }

    /* 闪电柱 */
    for (let i = pillars.length - 1; i >= 0; i--) {
      const p = pillars[i];
      if (p.warn > 0) {
        p.warn -= dt;
        if (p.warn <= 0) {
          p.life = 0.5;
          G.shake = Math.max(G.shake, 7);
        }
      } else if (p.life > 0) {
        p.life -= dt;
        if (!p.hit && Math.abs(player.x - p.x) < 30 && player.invuln <= 0) {
          p.hit = true;
          hitPlayer();
        }
        if (p.life <= 0) pillars.splice(i, 1);
      } else {
        pillars.splice(i, 1);
      }
    }

    /* 道具 */
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.x -= 92 * dt;
      if (p.x < -60) { pickups.splice(i, 1); continue; }
      const dx = p.x - player.x, dy = p.y - player.y;
      const d2 = dx * dx + dy * dy;
      if (p.kind === 'coin') {
        if (d2 < 175 * 175) {
          const d = Math.sqrt(d2) || 1;
          p.x += ((player.x - p.x) / d) * 470 * dt;
          p.y += ((player.y - p.y) / d) * 470 * dt;
        }
        if (d2 < 44 * 44) {
          earnCoins(p.value || 5, p.x, p.y, false);
          burst(p.x, p.y, 6, '#FFC93C', { speedMin: 30, speedMax: 140, sizeMin: 2, sizeMax: 4.5, shape: 'star' });
          pickups.splice(i, 1);
        }
        continue;
      }
      if (d2 < 40 * 40) {
        if (p.kind === 'power') {
          G.power = Math.min(3, G.power + 1);
          addText(player.x, player.y - 40, '火力 ' + G.power, '#37C9A1', 20);
        } else if (p.kind === 'bomb') {
          G.bombs = Math.min(5, G.bombs + 1);
          addText(player.x, player.y - 40, '炸弹 +1', '#FFC93C', 20);
        } else {
          G.lives = Math.min(G.maxLives, G.lives + 1);
          addText(player.x, player.y - 40, '生命 +1', '#FF8BA0', 20);
        }
        hudCache.bombs = -1;
        hudCache.lives = -1;
        Sound.play('pick');
        burst(p.x, p.y, 10, '#37C9A1', { speedMin: 40, speedMax: 180, sizeMin: 2, sizeMax: 5 });
        pickups.splice(i, 1);
      }
    }

    /* 粒子 / 文字 */
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      if (p.shape === 'wave') continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const dragK = Math.exp(-(p.drag || 2) * dt);
      p.vx *= dragK;
      p.vy *= dragK;
      p.vy += 40 * dt;
      p.rot += dt * 4;
    }
    for (let i = texts.length - 1; i >= 0; i--) {
      const tx = texts[i];
      tx.life -= dt;
      tx.y += tx.vy * dt;
      if (tx.life <= 0) texts.splice(i, 1);
    }

    /* 碰撞：玩家子弹 → 敌人 */
    for (let i = pBullets.length - 1; i >= 0; i--) {
      const b = pBullets[i];
      let hit = false;
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (e.dead) continue;
        const dx = e.x - b.x, dy = e.y - b.y;
        const rr = e.r + 6;
        if (dx * dx + dy * dy < rr * rr) {
          damageEnemy(e, b.dmg);
          spark(b.x, b.y, '#FFE27A');
          hit = true;
          break;
        }
      }
      if (!hit && G.boss && !G.boss.entering) {
        const bx = G.boss.x, by = G.boss.y;
        const dx = bx - b.x, dy = by - b.y;
        const rr = G.boss.hitR + 8;
        if (dx * dx + dy * dy < rr * rr) {
          damageBoss(b.dmg);
          spark(b.x, b.y, '#FFE27A');
          hit = true;
        }
      }
      if (hit) pBullets.splice(i, 1);
    }

    /* 碰撞：敌弹 → 玩家 */
    if (player.invuln <= 0) {
      for (let i = eBullets.length - 1; i >= 0; i--) {
        const b = eBullets[i];
        const dx = b.x - player.x, dy = b.y - player.y;
        const rr = b.r * 0.7 + 9;
        if (dx * dx + dy * dy < rr * rr) {
          hitPlayer();
          break;
        }
      }
    }

    /* 碰撞：敌机 → 玩家 */
    if (player.invuln <= 0) {
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e.dead) continue;
        const dx = e.x - player.x, dy = e.y - player.y;
        const rr = e.r + 10;
        if (dx * dx + dy * dy < rr * rr) {
          damageEnemy(e, 999);
          hitPlayer();
          break;
        }
      }
    }

    /* Boss 本体碰撞 */
    if (player.invuln <= 0 && G.boss && !G.boss.entering) {
      const dx = G.boss.x - player.x, dy = G.boss.y - player.y;
      const rr = G.boss.hitR * 0.8 + 8;
      if (dx * dx + dy * dy < rr * rr) hitPlayer();
    }

    enemies = enemies.filter(function (e) { return !e.dead && e.x > -140; });

    updateHUD();
  }

  /* ---------- 渲染 ---------- */
  function drawScoreTexts() {
    for (let i = 0; i < texts.length; i++) {
      const t = texts[i];
      const a = Math.min(1, t.life / t.max * 1.6);
      ctx.globalAlpha = a;
      ctx.font = '700 ' + t.size + 'px "Baloo 2", "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(27,42,74,.75)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawRain(dt) {
    ctx.save();
    ctx.strokeStyle = 'rgba(210,235,255,.55)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < rain.length; i++) {
      const r = rain[i];
      if (G.state === 'playing') {
        r.y += r.sp * dt;
        r.x -= 140 * dt;
      }
      if (r.y > H + 40) { r.y = -40; r.x = Math.random() * W; }
      if (r.x < -30) r.x = W + 20;
      ctx.globalAlpha = r.a;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + 4, r.y + r.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function renderWorld(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (G.state === 'menu') {
      Art.drawMenuScene(ctx, G.time);
      return;
    }

    ctx.save();
    if (G.shake > 0.4) {
      ctx.translate(rand(-G.shake, G.shake) * 0.5, rand(-G.shake, G.shake) * 0.5);
    }

    Art.drawSky(ctx, G.time, G.theme, G.scroll);
    if (G.theme === 'storm') drawRain(dt);
    Art.drawDecor(ctx, G.time, G.theme, G.scroll);

    /* 闪电柱（地面之下先画预警） */
    for (let i = 0; i < pillars.length; i++) Art.drawPillar(ctx, pillars[i], G.time);

    /* 道具 */
    for (let i = 0; i < pickups.length; i++) Art.drawPickup(ctx, pickups[i], G.time);

    /* 敌人 */
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.type === 'balloon') Art.drawBalloon(ctx, e, G.time);
      else if (e.type === 'bird') Art.drawBird(ctx, e, G.time);
      else Art.drawAirship(ctx, e, G.time);
      if (e.flash > 0) {
        ctx.globalAlpha = e.flash * 0.34;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + 2, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    /* Boss */
    if (G.boss) {
      Art.drawBoss(ctx, G.boss, G.time);
      if (G.boss.hitFlash > 0) {
        const a = Math.min(0.22, G.boss.hitFlash * 1.4);
        const fg = ctx.createRadialGradient(G.boss.x, G.boss.y, 8, G.boss.x, G.boss.y, G.boss.hitR);
        fg.addColorStop(0, 'rgba(255,255,255,' + a + ')');
        fg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(G.boss.x, G.boss.y, G.boss.hitR, 0, TAU);
        ctx.fill();
      }
    }

    /* 玩家子弹 */
    for (let i = 0; i < pBullets.length; i++) Art.drawPlayerBullet(ctx, pBullets[i]);

    /* 玩家 */
    if (G.state === 'playing' || G.state === 'paused') {
      let alpha = 1;
      if (player.invuln > 0) alpha = Math.sin(G.time * 26) > 0 ? 0.32 : 1;
      Art.drawShip(ctx, player.x, player.y, G.time, {
        scale: G.shipScale || 0.86, power: G.power, tilt: player.tilt, alpha: alpha, livery: G.livery
      });
    }

    /* 敌弹 */
    for (let i = 0; i < eBullets.length; i++) Art.drawEnemyBullet(ctx, eBullets[i], G.time);

    /* 粒子 */
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.shape === 'wave') {
        const a = Math.max(0, p.life / p.max);
        ctx.globalAlpha = a * 0.8;
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 8 * a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + (1 - a) * 620, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        Art.drawParticle(ctx, p);
      }
    }

    drawScoreTexts();
    Art.drawForeground(ctx, G.time, G.theme, G.scroll);

    ctx.restore();

    /* 全屏闪光 */
    if (G.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,' + (G.flash * 0.55) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (G.hitFlash > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 760);
      g.addColorStop(0, 'rgba(255,60,80,0)');
      g.addColorStop(1, 'rgba(255,60,80,' + (G.hitFlash * 0.55) + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  /* ---------- 主循环 ---------- */
  let last = 0;
  function frame(now) {
    if (!last) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (!isFinite(dt) || dt <= 0) dt = 0.016;
    dt = Math.min(dt, 0.034);
    G.time += dt;

    if (G.state === 'playing') update(dt);
    else {
      G.flash = Math.max(0, G.flash - dt * 2.4);
      G.hitFlash = Math.max(0, G.hitFlash - dt * 2.2);
      G.shake *= Math.pow(0.001, dt);
      if (G.state === 'dying') {
        G.shake = Math.max(G.shake, 8);
      }
    }

    renderWorld(dt);
    requestAnimationFrame(frame);
  }

  /* ---------- 绑定 UI ---------- */
  function setDifficulty(key) {
    if (!DIFFS[key]) return;
    G.diff = key;
    G.diffCfg = DIFFS[key];
    write('yhd-diff', key);
    const btns = document.querySelectorAll('#difficulty button');
    for (let i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('on', btns[i].getAttribute('data-diff') === key);
    }
  }

  const savedDiff = (function () {
    try { return localStorage.getItem('yhd-diff') || 'normal'; } catch (e) { return 'normal'; }
  })();
  setDifficulty(DIFFS[savedDiff] ? savedDiff : 'normal');

  const diffBtns = document.querySelectorAll('#difficulty button');
  for (let i = 0; i < diffBtns.length; i++) {
    diffBtns[i].addEventListener('click', function (e) {
      e.preventDefault();
      setDifficulty(this.getAttribute('data-diff'));
    });
  }

  $('againBtn').addEventListener('click', function (e) { e.preventDefault(); overPrimary(); });
  $('overLevelsBtn').addEventListener('click', function (e) { e.preventDefault(); enterLevelsFromResults(); });
  $('overMenuBtn').addEventListener('click', function (e) { e.preventDefault(); toMenu(); });
  $('resumeBtn').addEventListener('click', function (e) { e.preventDefault(); resumeGame(); });
  $('pauseRestartBtn').addEventListener('click', function (e) { e.preventDefault(); startRun(G.startStage); });
  $('pauseQuitBtn').addEventListener('click', function (e) { e.preventDefault(); quitToLevels(); });
  $('pauseBtn').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); pauseGame(); });
  $('touchBomb').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); useBomb(); });
  $('fsBtn').addEventListener('click', function (e) { e.preventDefault(); goFullscreen(); updateRotateCard(); });
  window.addEventListener('resize', updateRotateCard);
  window.addEventListener('orientationchange', function () { setTimeout(updateRotateCard, 120); });

  Screens.init({
    startRun: function (i) { startRun(i); }
  });

  if (window.Gamepad) {
    Gamepad.init({
      isPlaying: function () { return G.state === 'playing'; },
      bomb: useBomb,
      pause: pauseGame,
      resume: resumeGame
    });
  }

  $('livesChip').innerHTML = HEART.replace('__C__', 'heart');
  $('hud').classList.add('hidden');
  $('bossbar').classList.add('hidden');
  $('touch-controls').classList.add('hidden');

  requestAnimationFrame(frame);
})();
