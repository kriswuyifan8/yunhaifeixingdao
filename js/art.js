/* 云海飞行岛 — 全部美术由 Canvas 2D 代码生成 */
(function () {
  'use strict';

  const Art = {};
  const TAU = Math.PI * 2;
  const INK = '#1b2a4a';
  Art.W = 1280;
  Art.H = 720;

  /* ---------- 基础工具 ---------- */
  function rnd(seed) {
    let s = seed % 4294967296;
    if (s <= 0) s += 4294967295;
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }
  Art.rnd = rnd;

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.arcTo(x + w, y, x + w, y + rad, rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.arcTo(x + w, y + h, x + w - rad, y + h, rad);
    ctx.lineTo(x + rad, y + h);
    ctx.arcTo(x, y + h, x, y + h - rad, rad);
    ctx.lineTo(x, y + rad);
    ctx.arcTo(x, y, x + rad, y, rad);
    ctx.closePath();
  }
  Art.rr = rr;

  function ink(ctx, w, color) {
    ctx.strokeStyle = color || INK;
    ctx.lineWidth = w || 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  Art.ink = ink;

  function eye(ctx, x, y, r, angry) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 1.1, 0, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ink(ctx, Math.max(1.6, r * 0.28), INK);
    ctx.beginPath();
    ctx.arc(x + r * 0.16, y + r * 0.1, r * 0.44, 0, TAU);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + r * 0.36, y - r * 0.24, r * 0.16, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    if (angry) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.9, y - r * 1.15);
      ctx.lineTo(x + r * 0.75, y - r * 0.62);
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(2, r * 0.36);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  /* ---------- 天空主题 ---------- */
  const SKIES = {
    day: {
      top: '#2A96D6', mid: '#7BCFF1', low: '#DDF4FF',
      sea: '#F7FDFF', seaTop: '#CFEAF9', seaDeep: '#B9DDF1',
      cloud: '#FFFFFF', shade: '#D2E9F8', far: '#B4E2F6',
      sun: '#FFF6C9', glow: 'rgba(255,246,201,.80)', glow0: 'rgba(255,246,201,0)',
      rock: ['#9AB3C4', '#5F7C93'], rockDeep: ['#7E97AA', '#4B6478'],
      grass: ['#86DC63', '#3EA45C'], islandLine: '#2E5A4B',
      storm: false, sunX: 0.76, sunY: 0.19
    },
    dusk: {
      top: '#3C4A86', mid: '#C77E92', low: '#FFD5A0',
      sea: '#FFF2DE', seaTop: '#F0C3AE', seaDeep: '#D7A3A6',
      cloud: '#FFF2E2', shade: '#E2B6B4', far: '#DCA9AC',
      sun: '#FFE39B', glow: 'rgba(255,214,140,.72)', glow0: 'rgba(255,214,140,0)',
      rock: ['#8E8397', '#5C5470'], rockDeep: ['#776C82', '#4A435C'],
      grass: ['#7FCB8C', '#3B8C6B'], islandLine: '#3F3A52',
      storm: false, sunX: 0.72, sunY: 0.52
    },
    storm: {
      top: '#152140', mid: '#3A4B6E', low: '#8AA3BE',
      sea: '#DCE9F4', seaTop: '#8FA8C1', seaDeep: '#6E88A4',
      cloud: '#DCE7F2', shade: '#93A8BE', far: '#6F8398',
      sun: '#C6DCFF', glow: 'rgba(150,190,255,.42)', glow0: 'rgba(150,190,255,0)',
      rock: ['#7A899D', '#48566C'], rockDeep: ['#617083', '#37445A'],
      grass: ['#6FA88A', '#3D7259'], islandLine: '#29384C',
      storm: true, sunX: 0.78, sunY: 0.16
    },
    night: {
      top: '#081229', mid: '#22345F', low: '#7186B4',
      sea: '#DFE8F8', seaTop: '#8BA0C6', seaDeep: '#657AA4',
      cloud: '#CBD8F2', shade: '#8496BE', far: '#5F74A2',
      sun: '#F4F0D6', glow: 'rgba(205,222,255,.55)', glow0: 'rgba(205,222,255,0)',
      rock: ['#7C8AA6', '#44516C'], rockDeep: ['#64728C', '#33405A'],
      grass: ['#6FA592', '#3B6E5E'], islandLine: '#26344C',
      storm: false, sunX: 0.74, sunY: 0.2
    },
    dawn: {
      top: '#3A4C8E', mid: '#D98B95', low: '#FFE1B0',
      sea: '#FFF7E7', seaTop: '#F6C9A8', seaDeep: '#DCA98F',
      cloud: '#FFF6E8', shade: '#EBC5B2', far: '#E3ABA0',
      sun: '#FFEDB0', glow: 'rgba(255,224,150,.78)', glow0: 'rgba(255,224,150,0)',
      rock: ['#9C8FA0', '#62556C'], rockDeep: ['#847789', '#4E435A'],
      grass: ['#8BCB86', '#458E66'], islandLine: '#3C3A52',
      storm: false, sunX: 0.69, sunY: 0.34
    }
  };
  Art.SKIES = SKIES;

  /* ---------- 云层 ---------- */
  function makeLayer(seed, count, ymin, ymax, smin, smax, speed, alpha) {
    const r = rnd(seed);
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: r() * 3000,
        y: ymin + r() * (ymax - ymin),
        s: smin + r() * (smax - smin),
        sp: speed * (0.7 + r() * 0.7),
        a: alpha * (0.55 + r() * 0.55)
      });
    }
    return arr;
  }

  const LAYERS = {
    far: makeLayer(17, 12, 90, 400, 0.42, 0.8, 0.10, 0.55),
    mid: makeLayer(53, 10, 120, 470, 0.55, 1.05, 0.24, 0.8),
    near: makeLayer(97, 7, 700, 810, 1.2, 2.0, 0.7, 0.5)
  };

  function cloud(ctx, x, y, s, alpha, color, shade) {
    const lumps = [
      [0, -10, 46], [-44, 2, 32], [44, 0, 34],
      [-82, 18, 21], [82, 16, 23], [0, 20, 36]
    ];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    for (let i = 0; i < lumps.length; i++) {
      const l = lumps[i];
      ctx.moveTo(l[0] + l[2], l[1]);
      ctx.arc(l[0], l[1], l[2], 0, TAU);
    }
    ctx.fillStyle = color || '#fff';
    ctx.fill();
    ctx.globalAlpha = alpha * 0.62;
    ctx.beginPath();
    ctx.ellipse(0, 30, 84, 15, 0, 0, TAU);
    ctx.fillStyle = shade || '#D2E9F8';
    ctx.fill();
    ctx.restore();
  }
  Art.cloud = cloud;

  function drawLayer(ctx, layer, scroll, scaleMul, S) {
    const span = Art.W + 520;
    for (let i = 0; i < layer.length; i++) {
      const c = layer[i];
      let x = ((c.x - scroll * c.sp) % span + span) % span - 240;
      cloud(ctx, x, c.y, c.s * (scaleMul || 1), c.a, S.cloud, S.shade);
    }
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function drawCloudSea(ctx, S, scroll) {
    const W = Art.W, H = Art.H;
    const band = ctx.createLinearGradient(0, H * 0.72, 0, H);
    band.addColorStop(0, hexA(S.seaTop, 0));
    band.addColorStop(0.48, hexA(S.seaTop, 0.9));
    band.addColorStop(1, S.seaDeep);
    ctx.fillStyle = band;
    ctx.fillRect(0, H * 0.72, W, H * 0.28);

    const span = W + 300;
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const base = i * 120;
      const x = ((base - scroll * 0.18) % span + span) % span - 150;
      const y = H * 0.80 + Math.sin(i * 1.7) * 14;
      cloud(ctx, x, y, 1.1 + (i % 3) * 0.16, 0.92, S.far, S.seaTop);
    }
    for (let i = 0; i < 11; i++) {
      const base = i * 165;
      const x = ((base - scroll * 0.34) % (span + 200) + span + 200) % (span + 200) - 200;
      const y = H * 0.875 + Math.sin(i * 2.1) * 12;
      cloud(ctx, x, y, 1.45 + (i % 2) * 0.3, 0.97, S.cloud, S.shade);
    }
    for (let i = 0; i < 8; i++) {
      const base = i * 210;
      const x = ((base - scroll * 0.52) % (span + 320) + span + 320) % (span + 320) - 260;
      const y = H * 0.965 + Math.sin(i * 1.3) * 8;
      cloud(ctx, x, y, 1.85 + (i % 2) * 0.35, 1, S.cloud, S.shade);
    }
    ctx.restore();
  }

  /* ---------- 天空 ---------- */
  Art.drawSky = function (ctx, t, theme, scroll) {
    const S = SKIES[theme] || SKIES.day;
    const W = Art.W, H = Art.H;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, S.top);
    g.addColorStop(0.52, S.mid);
    g.addColorStop(1, S.low);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const sx = W * S.sunX, sy = H * S.sunY;
    const rg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 330);
    rg.addColorStop(0, S.glow);
    rg.addColorStop(1, S.glow0);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy, 330, 0, TAU);
    ctx.fill();
    ctx.fillStyle = S.sun;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(sx, sy, 54, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (S.storm) {
      const fl = Math.pow(Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 0.53 + 1.2)), 9);
      if (fl > 0.02) {
        ctx.fillStyle = 'rgba(228,243,255,' + (fl * 0.55) + ')';
        ctx.fillRect(0, 0, W, H);
      }
    }

    drawLayer(ctx, LAYERS.far, scroll * 0.55, 1, S);
    drawCloudSea(ctx, S, scroll);
  };

  /* ---------- 浮空岛 ---------- */
  Art.drawIsland = function (ctx, x, y, s, variant, t) {
    const r = rnd(variant * 137 + 31);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const thin = variant % 3 === 0;

    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#1b2a4a';
    ctx.beginPath();
    ctx.ellipse(6, 118, 92, 18, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    /* 岩体 */
    const rockG = ctx.createLinearGradient(-90, -30, 70, 130);
    rockG.addColorStop(0, '#A9BFCB');
    rockG.addColorStop(0.55, '#7C97A9');
    rockG.addColorStop(1, '#4E687D');
    ctx.beginPath();
    ctx.moveTo(-104, -6);
    ctx.bezierCurveTo(-100, 34, -66, 46, -46, 82);
    ctx.bezierCurveTo(-34, 104, -16, 118, 2, 116);
    ctx.bezierCurveTo(22, 114, 32, 94, 44, 74);
    ctx.bezierCurveTo(66, 58, 100, 36, 104, -6);
    ctx.closePath();
    ctx.fillStyle = rockG;
    ctx.fill();
    ink(ctx, 4);

    /* 岩层纹理 */
    ctx.strokeStyle = 'rgba(27,42,74,.22)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const yy = 14 + i * 22 + r() * 8;
      ctx.beginPath();
      ctx.moveTo(-70 + i * 12, yy);
      ctx.quadraticCurveTo(-30, yy + 8, 10 + i * 6, yy - 2);
      ctx.stroke();
    }

    /* 悬空小石块 */
    ctx.beginPath();
    ctx.ellipse(62, 104, 12, 8, 0.4, 0, TAU);
    ctx.fillStyle = '#7C97A9';
    ctx.fill();
    ink(ctx, 3);

    /* 草地 */
    const grassG = ctx.createLinearGradient(0, -30, 0, 8);
    grassG.addColorStop(0, '#8FE06A');
    grassG.addColorStop(1, '#46AF60');
    rr(ctx, -108, -26, 216, 30, 15);
    ctx.fillStyle = grassG;
    ctx.fill();
    ink(ctx, 4);

    ctx.fillStyle = '#46AF60';
    for (let i = 0; i < 5; i++) {
      const gx = -96 + i * 46 + r() * 14;
      ctx.beginPath();
      ctx.ellipse(gx, 0, 13, 9 + r() * 7, 0, 0, Math.PI);
      ctx.fill();
    }

    /* 树 */
    const treeN = 2 + Math.floor(r() * 2);
    for (let i = 0; i < treeN; i++) {
      const tx = -72 + i * 52 + r() * 20;
      const ty = -26;
      ctx.fillStyle = '#8C5B3E';
      rr(ctx, tx - 4, ty - 20, 8, 22, 3);
      ctx.fill();
      ink(ctx, 2.5);
      const crown = 15 + r() * 6;
      ctx.beginPath();
      ctx.arc(tx, ty - 30, crown, 0, TAU);
      ctx.arc(tx - crown * 0.75, ty - 20, crown * 0.68, 0, TAU);
      ctx.arc(tx + crown * 0.78, ty - 22, crown * 0.72, 0, TAU);
      ctx.fillStyle = i % 2 ? '#3FA45E' : '#57C06E';
      ctx.fill();
      ink(ctx, 2.6, '#2E5A4B');
    }

    /* 小屋 */
    if (!thin) {
      const hx = 26, hy = -26;
      ctx.fillStyle = '#FFF3D9';
      rr(ctx, hx, hy - 24, 38, 24, 4);
      ctx.fill();
      ink(ctx, 2.8);
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 22);
      ctx.lineTo(hx + 19, hy - 43);
      ctx.lineTo(hx + 44, hy - 22);
      ctx.closePath();
      ctx.fillStyle = '#FF6D7B';
      ctx.fill();
      ink(ctx, 2.8);
      ctx.fillStyle = '#5C7C93';
      rr(ctx, hx + 24, hy - 17, 10, 17, 2);
      ctx.fill();
      ink(ctx, 2);
    }

    /* 瀑布 */
    if (!thin) {
      const wx = -92;
      const wg = ctx.createLinearGradient(0, -4, 0, 96);
      wg.addColorStop(0, 'rgba(210,244,255,.95)');
      wg.addColorStop(1, 'rgba(160,220,250,0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(wx, -6);
      ctx.lineTo(wx + 24, -6);
      ctx.lineTo(wx + 18, 84);
      ctx.quadraticCurveTo(wx + 10, 98, wx + 2, 86);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 3; i++) {
        const off = ((t || 0) * 40 + i * 26) % 62;
        ctx.beginPath();
        ctx.moveTo(wx + 5 + i * 6, 4 + off);
        ctx.lineTo(wx + 5 + i * 6, 18 + off);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  /* 背景装饰（岛 + 小浮石） */
  const ISLANDS = [
    { x: 220, y: 574, s: 0.44, v: 1 },
    { x: 640, y: 648, s: 0.3, v: 3 },
    { x: 1060, y: 552, s: 0.26, v: 2 },
    { x: 1430, y: 620, s: 0.34, v: 4 }
  ];

  Art.drawDecor = function (ctx, t, theme, scroll) {
    const S = SKIES[theme] || SKIES.day;
    drawLayer(ctx, LAYERS.mid, scroll, 1, S);
    const span = 1900;
    ctx.save();
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < ISLANDS.length; i++) {
      const isl = ISLANDS[i];
      let x = ((isl.x - scroll * 0.22) % span + span * 1.5) % span - 200;
      if (x < -220 || x > Art.W + 220) continue;
      const bob = Math.sin(t * 0.9 + i * 2) * 4;
      Art.drawIsland(ctx, x, isl.y + bob, isl.s, isl.v, t);
    }
    ctx.restore();
  };

  Art.drawForeground = function (ctx, t, theme, scroll) {
    const S = SKIES[theme] || SKIES.day;
    drawLayer(ctx, LAYERS.near, scroll * 1.55, 1, S);
  };

  Art.eye = eye;

/* ---------- 菜单场景 ---------- */
  Art.drawMenuScene = function (ctx, t) {
    const W = Art.W, H = Art.H;
    Art.drawSky(ctx, t, 'day', t * 46);
    drawLayer(ctx, LAYERS.far, t * 26, 1.15, SKIES.day);
    Art.drawIsland(ctx, W * 0.53, H * 0.94, 0.62, 2, t);
    drawLayer(ctx, LAYERS.mid, t * 55, 1, SKIES.day);
    ctx.save();
    ctx.globalAlpha = 0.96;
    let menuLivery = null;
    let menuScale = 1.05;
    try {
      if (window.Profile && window.Profile.stats) {
        const craft = window.Profile.stats().craft;
        menuLivery = craft.livery || null;
        menuScale = (craft.shipScale || 0.86) * 1.2;
      }
    } catch (err) { /* ignore */ }
    Art.drawShip(ctx, W * 0.61, H * 0.112 + Math.sin(t * 1.6) * 6, t, {
      scale: menuScale,
      power: 3,
      tilt: -0.1 + Math.sin(t * 1.2) * 0.03,
      livery: menuLivery
    });
    ctx.restore();
    drawLayer(ctx, LAYERS.near, t * 130, 1.05, SKIES.day);

    /* 右侧暖光 */
    const g = ctx.createRadialGradient(W * 0.7, H * 0.2, 20, W * 0.7, H * 0.2, 520);
    g.addColorStop(0, 'rgba(255,246,201,.28)');
    g.addColorStop(1, 'rgba(255,246,201,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };

  window.Art = Art;
})();
