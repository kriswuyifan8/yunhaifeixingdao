/* 关卡与难度配置：5 章 × 10 关，共 50 关 */
window.DIFFS = {
  easy: { label: '轻松', lives: 4, hpMul: 0.8, fireMul: 1.4, bulletMul: 0.72, scoreMul: 0.8 },
  normal: { label: '标准', lives: 3, hpMul: 1, fireMul: 1, bulletMul: 1, scoreMul: 1 },
  hard: { label: '狂风', lives: 2, hpMul: 1.2, fireMul: 0.78, bulletMul: 1.28, scoreMul: 1.4 }
};

(function () {
  'use strict';

  const CHAPTERS = [
    {
      name: '晴空航线', label: '晴空', theme: 'day',
      levels: ['云海启航', '浅滩试翼', '风车群岛', '鲸群航路', '灯塔岬', '浮桥回廊', '晨雾断层', '白帆海峡', '云端牧场', '天穹之门']
    },
    {
      name: '黄昏遗迹', label: '黄昏', theme: 'dusk',
      levels: ['落日栈道', '橙霞峡谷', '遗落钟塔', '铁翼坟场', '旧港残桥', '琥珀沙洲', '断崖邮局', '黄昏回廊', '暮色灯塔', '暮云要塞']
    },
    {
      name: '风暴要塞', label: '风暴', theme: 'storm',
      levels: ['雷雨锋面', '乱流走廊', '风暴眼', '铁砧云', '闪电礁', '暴雨船坞', '黑潮断层', '雷鸣峡谷', '飓风塔', '风暴王座']
    },
    {
      name: '极夜回廊', label: '极夜', theme: 'night',
      levels: ['冷月码头', '星屑浅滩', '极光帷幕', '银河断层', '夜幕钟楼', '暗礁灯阵', '流星航道', '霜蓝峡谷', '无声雷区', '极夜要塞']
    },
    {
      name: '天穹尽头', label: '破晓', theme: 'dawn',
      levels: ['破晓跑道', '日冕环', '光柱群', '逆光要塞', '长夜灯塔', '残月航道', '暗云漩涡', '天穹裂隙', '最后的跑道', '云海尽头']
    }
  ];

  const BOSS_NAMES = {
    balloon: ['气球母舰·嘭嘭', '气球母舰·嘭嘭改', '气球母舰·雷鸣号', '气球母舰·天穹霸主'],
    golem: ['遗迹守卫·石拳', '遗迹守卫·铁腕', '遗迹守卫·山崩', '遗迹守卫·终焉'],
    whale: ['风暴要塞·雷鸣鲸', '风暴要塞·怒涛鲸', '风暴要塞·深空鲸', '风暴要塞·云海之主']
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function round1(n) { return Math.round(n * 10) / 10; }

  function buildTimeline(level, duration, rnd) {
    const events = [];
    const extra = Math.floor((level - 1) / 12);
    let t = 2.2;
    let k = 0;
    while (t < duration - 9) {
      k++;
      if (k % 5 === 0) {
        events.push([round1(t), 'pickup', {}]);
        t += 2.6;
        continue;
      }
      const r = rnd();
      if (r < 0.3) {
        events.push([round1(t), 'balloonRow', {
          n: 2 + Math.floor(rnd() * 3) + extra,
          y: 150 + Math.floor(rnd() * 400)
        }]);
      } else if (r < 0.52) {
        events.push([round1(t), 'balloonArc', { n: 4 + Math.floor(rnd() * 2) + extra }]);
      } else if (r < 0.79) {
        events.push([round1(t), 'birds', { n: 4 + Math.floor(rnd() * 3) + Math.floor(level / 12) }]);
      } else {
        events.push([round1(t), 'airship', {
          n: 1 + Math.floor(rnd() * 2) + (level >= 28 ? 1 : 0)
        }]);
      }
      t += 3.6 + rnd() * 1.9;
    }
    events.push([Math.max(2, duration - 28), 'pickup', {}]);
    events.push([Math.max(3, duration - 9), 'birds', { n: 6 + Math.floor(level / 6) }]);
    events.sort(function (a, b) { return a[0] - b[0]; });
    return events;
  }

  const STAGES = [];
  const CHAPTER_META = [];

  for (let ci = 0; ci < CHAPTERS.length; ci++) {
    const chapter = CHAPTERS[ci];
    CHAPTER_META.push({
      index: ci,
      name: chapter.name,
      label: chapter.label,
      theme: chapter.theme,
      start: ci * 10,
      count: 10
    });
    for (let li = 0; li < chapter.levels.length; li++) {
      const level = ci * 10 + li + 1;
      const rnd = mulberry32(9173 + level * 613);
      const duration = 82 + (level % 4) * 4;
      let bossType = ['balloon', 'golem', 'whale'][(level - 1) % 3];
      if (level === 50) bossType = 'whale';
      const variant = Math.min(3, Math.floor((level - 1) / 13));
      STAGES.push({
        level: level,
        chapter: ci,
        chapterName: chapter.name,
        theme: chapter.theme,
        themeLabel: chapter.label,
        name: chapter.levels[li],
        scroll: 118 + level * 1.4,
        duration: duration,
        hpMul: 1 + level * 0.016,
        fireMul: 1 + level * 0.005,
        bulletMul: 1 + level * 0.0045,
        clearBonus: 2400 + level * 90,
        clearCoins: 110 + level * 8,
        timeline: buildTimeline(level, duration, rnd),
        boss: {
          type: bossType,
          name: BOSS_NAMES[bossType][variant],
          hp: 5000 + level * 85
        }
      });
    }
  }

  window.CHAPTERS = CHAPTER_META;
  window.STAGES = STAGES;
  window.TOTAL_LEVELS = STAGES.length;
})();
