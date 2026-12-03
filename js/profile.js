/* 云海飞行岛 — 机师档案：金币、机型、强化、解锁进度 */
(function () {
  'use strict';

  const KEY = 'yhd-profile-v2';
  const LEVEL_COUNT = 50;

  const CRAFTS = [
    {
      id: 'bee', name: '小蜜蜂号', tag: '均衡', price: 0,
      desc: '出厂配置，速度、火力、手感都不偏科，适合先把航线摸熟。',
      shipScale: 0.86,
      livery: {
        scarf: '#FF5D6C', scarfLight: '#FF8B93', tail: '#FFC93C', wing: '#7FE0C4', wingTip: '#FF8B93',
        bodyTop: '#FFFDF4', bodyMid: '#FFF2D4', bodyLow: '#EBD3A8',
        stripe: '#FF5D6C', stripe2: '#FFC93C', nose: '#FF8B93', noseDeep: '#DE4053',
        roundel: '#FF5D6C', accent: '#FFC93C'
      },
      stats: { speed: 560, fireRate: 0.105, power: 0, lives: 0, bombs: 0 }
    },
    {
      id: 'lark', name: '云雀号', tag: '机动', price: 1200,
      desc: '轻机身与大推力，横移更快，弹幕缝里钻得更从容。',
      shipScale: 0.82,
      livery: {
        scarf: '#4FA9E8', scarfLight: '#9FE0FF', tail: '#FFD35C', wing: '#A9E3FF', wingTip: '#FFD35C',
        bodyTop: '#FFFFFF', bodyMid: '#F0FAFF', bodyLow: '#C9E6F7',
        stripe: '#4FA9E8', stripe2: '#FFD35C', nose: '#9FE0FF', noseDeep: '#3D8FC9',
        roundel: '#4FA9E8', accent: '#FFD35C'
      },
      stats: { speed: 690, fireRate: 0.1, power: 0, lives: 0, bombs: 0 }
    },
    {
      id: 'thunder', name: '雷鸟号', tag: '火力', price: 2400,
      desc: '双炮供弹，开局自带二级火力，打 Boss 明显更省时间。',
      shipScale: 0.88,
      livery: {
        scarf: '#FFC93C', scarfLight: '#FFE27A', tail: '#FF5D6C', wing: '#FFC93C', wingTip: '#FF5D6C',
        bodyTop: '#5C6B96', bodyMid: '#414F76', bodyLow: '#2C3856',
        stripe: '#FFC93C', stripe2: '#FF5D6C', nose: '#FFC93C', noseDeep: '#D98A1F',
        roundel: '#FFF6E2', accent: '#FF5D6C'
      },
      stats: { speed: 545, fireRate: 0.092, power: 1, lives: 0, bombs: 0 }
    },
    {
      id: 'whale', name: '鲸鲨号', tag: '重装', price: 3800,
      desc: '厚装甲加多一个炸弹仓，多一条命，硬吃一发也还能飞。',
      shipScale: 0.95,
      livery: {
        scarf: '#7C6CF0', scarfLight: '#A99BFF', tail: '#37C9A1', wing: '#A9C8FF', wingTip: '#7C6CF0',
        bodyTop: '#F2FFFB', bodyMid: '#D6F6EA', bodyLow: '#A8DCCB',
        stripe: '#37C9A1', stripe2: '#7C6CF0', nose: '#37C9A1', noseDeep: '#1F9C7C',
        roundel: '#7C6CF0', accent: '#FFC93C'
      },
      stats: { speed: 510, fireRate: 0.11, power: 1, lives: 1, bombs: 1 }
    }
  ];

  const UPGRADES = [
    {
      id: 'hull', name: '装甲强化', desc: '每级 +1 生命上限', max: 3,
      prices: [700, 1400, 2400], icon: 'heart'
    },
    {
      id: 'power', name: '火力核心', desc: '每级 开局火力 +1', max: 2,
      prices: [1000, 2200], icon: 'bolt'
    },
    {
      id: 'bomb', name: '炸弹仓', desc: '每级 开局炸弹 +1', max: 2,
      prices: [600, 1200], icon: 'bomb'
    },
    {
      id: 'coin', name: '金币磁铁', desc: '每级 金币收益 +20%', max: 3,
      prices: [500, 1000, 1800], icon: 'coin'
    },
    {
      id: 'shield', name: '护盾核心', desc: '每级 受击无敌 +0.5 秒', max: 2,
      prices: [800, 1600], icon: 'shield'
    }
  ];

  const DEFAULT = {
    coins: 600,
    best: 0,
    unlocked: 1,
    cleared: new Array(LEVEL_COUNT).fill(false),
    owned: ['bee'],
    equip: 'bee',
    upgrades: { hull: 0, power: 0, bomb: 0, coin: 0, shield: 0 },
    muted: false
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    let data = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) data = JSON.parse(raw);
    } catch (e) { data = null; }
    if (!data || typeof data !== 'object') data = clone(DEFAULT);
    const base = clone(DEFAULT);
    for (const k in base) {
      if (data[k] === undefined) data[k] = base[k];
    }
    if (!Array.isArray(data.cleared)) data.cleared = [];
    while (data.cleared.length < LEVEL_COUNT) data.cleared.push(false);
    if (data.cleared.length > LEVEL_COUNT) data.cleared.length = LEVEL_COUNT;
    for (const k in base.upgrades) {
      if (typeof data.upgrades[k] !== 'number') data.upgrades[k] = 0;
    }
    if (!Array.isArray(data.owned) || data.owned.indexOf('bee') < 0) data.owned = ['bee'];
    if (!CRAFTS.some(function (c) { return c.id === data.equip; })) data.equip = 'bee';
    data.unlocked = Math.max(1, Math.min(LEVEL_COUNT, data.unlocked || 1));
    try {
      const oldBest = parseInt(localStorage.getItem('yhd-best') || '0', 10);
      if (oldBest && oldBest > data.best) data.best = oldBest;
    } catch (e) { /* ignore */ }
    return data;
  }

  const data = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 隐私模式忽略 */ }
  }

  function craftById(id) {
    for (let i = 0; i < CRAFTS.length; i++) if (CRAFTS[i].id === id) return CRAFTS[i];
    return CRAFTS[0];
  }
  function upgradeById(id) {
    for (let i = 0; i < UPGRADES.length; i++) if (UPGRADES[i].id === id) return UPGRADES[i];
    return null;
  }

  function stats() {
    const craft = craftById(data.equip);
    const up = data.upgrades;
    return {
      craft: craft,
      speed: craft.stats.speed,
      fireRate: craft.stats.fireRate,
      power: Math.min(3, 1 + (craft.stats.power || 0) + up.power),
      bombs: 2 + (craft.stats.bombs || 0) + up.bomb,
      livesBonus: (craft.stats.lives || 0) + up.hull,
      invuln: 2.5 + up.shield * 0.5,
      coinMul: 1 + up.coin * 0.2
    };
  }

  function addCoins(n) {
    data.coins = Math.max(0, data.coins + Math.round(n));
  }

  function buyCraft(id) {
    const c = craftById(id);
    if (!c) return { ok: false, msg: '没有这架飞机' };
    if (data.owned.indexOf(id) >= 0) {
      data.equip = id;
      save();
      return { ok: true, msg: '已换上 ' + c.name };
    }
    if (data.coins < c.price) return { ok: false, msg: '金币还差 ' + (c.price - data.coins) };
    data.coins -= c.price;
    data.owned.push(id);
    data.equip = id;
    save();
    return { ok: true, msg: '购入 ' + c.name + '，已装备' };
  }

  function buyUpgrade(id) {
    const u = upgradeById(id);
    if (!u) return { ok: false, msg: '没有这项强化' };
    const lv = data.upgrades[id] || 0;
    if (lv >= u.max) return { ok: false, msg: '已经满级了' };
    const price = u.prices[lv];
    if (data.coins < price) return { ok: false, msg: '金币还差 ' + (price - data.coins) };
    data.coins -= price;
    data.upgrades[id] = lv + 1;
    save();
    return { ok: true, msg: u.name + ' 提升到 Lv.' + (lv + 1) };
  }

  function equip(id) {
    if (data.owned.indexOf(id) < 0) return { ok: false, msg: '尚未拥有' };
    data.equip = id;
    save();
    return { ok: true, msg: '已装备' };
  }

  function markClear(index) {
    if (index >= 0 && index < LEVEL_COUNT) data.cleared[index] = true;
    data.unlocked = Math.max(data.unlocked, Math.min(LEVEL_COUNT, index + 2));
    save();
  }

  function setBest(score) {
    if (score > data.best) {
      data.best = score;
      save();
    }
  }

  function setMuted(m) {
    data.muted = !!m;
    save();
  }

  function unlockedCount() { return data.unlocked; }
  function levelCount() { return LEVEL_COUNT; }

  function canPlay(index) { return index < data.unlocked; }

  window.Profile = {
    data: data,
    CRAFTS: CRAFTS,
    UPGRADES: UPGRADES,
    save: save,
    stats: stats,
    craftById: craftById,
    upgradeById: upgradeById,
    addCoins: addCoins,
    buyCraft: buyCraft,
    buyUpgrade: buyUpgrade,
    equip: equip,
    markClear: markClear,
    setBest: setBest,
    setMuted: setMuted,
    unlockedCount: unlockedCount,
    levelCount: levelCount,
    canPlay: canPlay
  };
})();
