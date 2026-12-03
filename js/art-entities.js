/* 云海飞行岛 — 飞机 / 敌人 / Boss / 弹幕绘制 */
(function () {
  'use strict';
  const Art = window.Art;
  const TAU = Math.PI * 2;
  const INK = '#1b2a4a';
  const rr = Art.rr;
  const ink = Art.ink;
  const eye = Art.eye;
  const rnd = Art.rnd;

/* ---------- 玩家飞机 ---------- */
  Art.drawShip = function (ctx, x, y, t, opt) {
    opt = opt || {};
    const s = opt.scale || 1;
    const p = opt.power || 1;
    const flap = Math.sin(t * 8.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.tilt || 0);
    ctx.scale(s, s);
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;

    const L = opt.livery || {};
    const C = {
      scarf: L.scarf || '#FF5D6C',
      scarfLight: L.scarfLight || '#FF8B93',
      tail: L.tail || '#FFC93C',
      wing: L.wing || '#7FE0C4',
      wingTip: L.wingTip || '#FF8B93',
      bodyTop: L.bodyTop || '#FFFDF4',
      bodyMid: L.bodyMid || '#FFF2D4',
      bodyLow: L.bodyLow || '#EBD3A8',
      stripe: L.stripe || '#FF5D6C',
      stripe2: L.stripe2 || '#FFC93C',
      nose: L.nose || '#FF8B93',
      noseDeep: L.noseDeep || '#DE4053',
      roundel: L.roundel || '#FF5D6C',
      accent: L.accent || '#FFC93C'
    };

    /* 尾焰光晕 */
    const flame = 0.7 + Math.sin(t * 30) * 0.25;
    const eg = ctx.createRadialGradient(-50, 4, 2, -50, 4, 30 * flame);
    eg.addColorStop(0, 'rgba(255,232,150,.95)');
    eg.addColorStop(0.5, 'rgba(255,170,80,.5)');
    eg.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(-50, 4, 30 * flame, 0, TAU);
    ctx.fill();

    /* 飘带 */
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.bezierCurveTo(-26, -18 + flap * 5, -42, -9 + flap * 9, -58, -3 + flap * 10);
    ctx.lineTo(-55, 6 + flap * 10);
    ctx.bezierCurveTo(-40, 3 + flap * 6, -24, -2 + flap * 3, -2, 6);
    ctx.closePath();
    ctx.fillStyle = C.scarf;
    ctx.fill();
    ink(ctx, 2.8);
    ctx.beginPath();
    ctx.moveTo(-5, 4);
    ctx.bezierCurveTo(-22, 8 + flap * 4, -32, 13 + flap * 5, -43, 15 + flap * 6);
    ctx.lineTo(-41, 21 + flap * 6);
    ctx.bezierCurveTo(-28, 19 + flap * 4, -18, 15 + flap * 2, -4, 12);
    ctx.closePath();
    ctx.fillStyle = C.scarfLight;
    ctx.fill();
    ink(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(-30, -12 + flap * 6);
    ctx.bezierCurveTo(-42, -6 + flap * 8, -50, -3 + flap * 9, -55, -1 + flap * 10);
    ctx.strokeStyle = 'rgba(255,246,226,.75)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    /* 尾翼 */
    ctx.beginPath();
    ctx.moveTo(-38, -10);
    ctx.lineTo(-58, -36);
    ctx.quadraticCurveTo(-44, -30, -26, -16);
    ctx.closePath();
    ctx.fillStyle = C.tail;
    ctx.fill();
    ink(ctx, 3);

    /* 水平尾翼 */
    ctx.beginPath();
    ctx.moveTo(-34, 10);
    ctx.lineTo(-59, 21);
    ctx.quadraticCurveTo(-44, 7, -28, 3);
    ctx.closePath();
    ctx.fillStyle = C.bodyMid;
    ctx.fill();
    ink(ctx, 2.6);

    /* 主翼 */
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.quadraticCurveTo(-56, -64, -6, -54);
    ctx.quadraticCurveTo(28, -46, 40, -10);
    ctx.quadraticCurveTo(6, -22, -26, -6);
    ctx.closePath();
    ctx.fillStyle = C.wing;
    ctx.fill();
    ink(ctx, 3.8);
    ctx.beginPath();
    ctx.moveTo(-6, -54);
    ctx.quadraticCurveTo(28, -46, 40, -10);
    ctx.lineTo(28, -12);
    ctx.quadraticCurveTo(14, -40, -10, -46);
    ctx.closePath();
    ctx.fillStyle = C.wingTip;
    ctx.fill();
    ink(ctx, 2.6);
    /* 翼面圆标 */
    ctx.beginPath();
    ctx.arc(-19, -36, 8, 0, TAU);
    ctx.fillStyle = '#FFF6E2';
    ctx.fill();
    ink(ctx, 2.4);
    ctx.beginPath();
    ctx.arc(-19, -36, 3.2, 0, TAU);
    ctx.fillStyle = C.roundel;
    ctx.fill();

    /* 武器挂架 */
    if (p >= 2) {
      ctx.fillStyle = C.stripe;
      rr(ctx, 4, 20, 24, 10, 5);
      ctx.fill();
      ink(ctx, 2.6);
      rr(ctx, 4, -30, 24, 10, 5);
      ctx.fill();
      ink(ctx, 2.6);
    }
    if (p >= 3) {
      ctx.fillStyle = C.accent;
      rr(ctx, -12, 22, 11, 18, 5);
      ctx.fill();
      ink(ctx, 2.4);
      rr(ctx, -12, -40, 11, 18, 5);
      ctx.fill();
      ink(ctx, 2.4);
    }

    /* 机身 */
    const bodyG = ctx.createLinearGradient(0, -20, 0, 20);
    bodyG.addColorStop(0, C.bodyTop);
    bodyG.addColorStop(0.5, C.bodyMid);
    bodyG.addColorStop(1, C.bodyLow);
    rr(ctx, -44, -19, 88, 38, 19);
    ctx.fillStyle = bodyG;
    ctx.fill();
    ink(ctx, 4);

    /* 机身涂装 */
    ctx.save();
    rr(ctx, -44, -19, 88, 38, 19);
    ctx.clip();
    ctx.fillStyle = C.stripe;
    ctx.beginPath();
    ctx.moveTo(-14, -21);
    ctx.lineTo(-2, -21);
    ctx.lineTo(-18, 21);
    ctx.lineTo(-32, 21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.stripe2;
    ctx.beginPath();
    ctx.moveTo(-34, -21);
    ctx.lineTo(-28, -21);
    ctx.lineTo(-42, 21);
    ctx.lineTo(-48, 21);
    ctx.closePath();
    ctx.fill();
    /* 舷侧圆标 */
    ctx.beginPath();
    ctx.arc(-25, 3, 8.5, 0, TAU);
    ctx.fillStyle = '#FFF6E2';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-25, 3, 3.4, 0, TAU);
    ctx.fillStyle = C.roundel;
    ctx.fill();
    ctx.restore();

    /* 机头 */
    const noseG = ctx.createLinearGradient(26, -18, 48, 18);
    noseG.addColorStop(0, C.nose);
    noseG.addColorStop(1, C.noseDeep);
    ctx.beginPath();
    ctx.ellipse(36, 0, 17, 17, 0, 0, TAU);
    ctx.fillStyle = noseG;
    ctx.fill();
    ink(ctx, 4);
    ctx.beginPath();
    ctx.arc(40, -5, 3, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fill();

    /* 座舱 */
    ctx.beginPath();
    ctx.arc(2, -12, 19, 0, TAU);
    ctx.fillStyle = '#D6F4FF';
    ctx.fill();
    ink(ctx, 3.6);

    /* 飞行员 */
    ctx.save();
    ctx.beginPath();
    ctx.arc(2, -12, 17, 0, TAU);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(2, -10, 12, 0, TAU);
    ctx.fillStyle = '#FFD9B8';
    ctx.fill();
    /* 头发 */
    ctx.beginPath();
    ctx.arc(2, -14, 12, Math.PI * 1.02, TAU * 0.62, true);
    ctx.fillStyle = '#22314C';
    ctx.fill();
    /* 护目镜 */
    ctx.beginPath();
    ctx.arc(-2.5, -13, 4.6, 0, TAU);
    ctx.arc(6.5, -13, 4.6, 0, TAU);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ink(ctx, 1.8);
    ctx.fillStyle = '#37C9A1';
    ctx.beginPath();
    ctx.arc(-2.5, -13, 2.4, 0, TAU);
    ctx.arc(6.5, -13, 2.4, 0, TAU);
    ctx.fill();
    /* 笑 */
    ctx.beginPath();
    ctx.arc(2, -5, 3.2, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    /* 玻璃高光 */
    ctx.beginPath();
    ctx.arc(2, -12, 15, Math.PI * 1.12, Math.PI * 1.62);
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.stroke();

    /* 螺旋桨 */
    const spin = t * 42;
    ctx.save();
    ctx.translate(56, 0);
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.fill();
    ctx.rotate(spin);
    ctx.fillStyle = 'rgba(27,42,74,.72)';
    ctx.beginPath();
    ctx.ellipse(0, -13, 3.8, 13, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 13, 3.8, 13, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(56, 0, 6.5, 0, TAU);
    ctx.fillStyle = C.accent;
    ctx.fill();
    ink(ctx, 2.6);

    /* 排气火苗 */
    ctx.beginPath();
    ctx.moveTo(-44, 2);
    ctx.lineTo(-56 - flame * 9, 5);
    ctx.lineTo(-44, 9);
    ctx.closePath();
    ctx.fillStyle = C.accent;
    ctx.fill();
    ink(ctx, 2);

    ctx.restore();
  };

  /* ---------- 敌人 ---------- */
  Art.drawBalloon = function (ctx, e, t) {
    const bob = Math.sin(t * 2.6 + e.phase) * 4;
    ctx.save();
    ctx.translate(e.x, e.y + bob);
    ctx.rotate(Math.sin(t * 1.4 + e.phase) * 0.08);

    /* 气球 */
    const g = ctx.createLinearGradient(0, -30, 0, 26);
    g.addColorStop(0, '#FF9AA1');
    g.addColorStop(0.6, '#FF5D6C');
    g.addColorStop(1, '#D93D50');
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 27, 0, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ink(ctx, 3.4);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 27, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,246,226,.9)';
    ctx.fillRect(-6, -30, 12, 60);
    ctx.fillStyle = 'rgba(255,246,226,.45)';
    ctx.fillRect(8, -30, 4, 60);
    ctx.restore();

    eye(ctx, -8, -5, 4.4, true);
    eye(ctx, 8, -5, 4.4, true);
    ctx.beginPath();
    ctx.arc(0, 10, 4.4, 0.1, Math.PI - 0.1);
    ctx.fillStyle = '#7A2230';
    ctx.fill();

    /* 吊篮 */
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, 24);
    ctx.lineTo(-7, 32);
    ctx.moveTo(9, 24);
    ctx.lineTo(7, 32);
    ctx.stroke();
    rr(ctx, -11, 32, 22, 13, 4);
    ctx.fillStyle = '#C98B5A';
    ctx.fill();
    ink(ctx, 3);
    ctx.beginPath();
    ctx.moveTo(-8, 38);
    ctx.lineTo(8, 38);
    ctx.strokeStyle = 'rgba(27,42,74,.4)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    /* 小螺旋桨 */
    ctx.save();
    ctx.translate(0, 49);
    ctx.rotate(t * 26 + e.phase);
    ctx.fillStyle = 'rgba(27,42,74,.7)';
    ctx.beginPath();
    ctx.ellipse(0, -8, 2.6, 8, 0, 0, TAU);
    ctx.ellipse(0, 8, 2.6, 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 49, 3, 0, TAU);
    ctx.fillStyle = '#FFC93C';
    ctx.fill();

    ctx.restore();
  };

  Art.drawBird = function (ctx, e, t) {
    const flap = Math.sin(t * 14 + e.phase);
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(-1, 1);
    /* 翅膀 */
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.quadraticCurveTo(-20, -16 - flap * 12, -34, -4 - flap * 8);
    ctx.quadraticCurveTo(-18, 4, -4, 8);
    ctx.closePath();
    ctx.fillStyle = '#2F6E86';
    ctx.fill();
    ink(ctx, 2.8);
    /* 身体 */
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 11, -0.12, 0, TAU);
    ctx.fillStyle = '#3F8DA5';
    ctx.fill();
    ink(ctx, 3);
    /* 头 */
    ctx.beginPath();
    ctx.arc(15, -5, 9, 0, TAU);
    ctx.fillStyle = '#4C9FB8';
    ctx.fill();
    ink(ctx, 3);
    /* 喙 */
    ctx.beginPath();
    ctx.moveTo(23, -6);
    ctx.lineTo(34, -2);
    ctx.lineTo(23, 2);
    ctx.closePath();
    ctx.fillStyle = '#FFC93C';
    ctx.fill();
    ink(ctx, 2.4);
    /* 眼 */
    eye(ctx, 17, -7, 3.4, true);
    /* 尾羽 */
    ctx.beginPath();
    ctx.moveTo(-15, -2);
    ctx.lineTo(-30, -10);
    ctx.lineTo(-16, 2);
    ctx.closePath();
    ctx.fillStyle = '#FF5D6C';
    ctx.fill();
    ink(ctx, 2.4);
    ctx.restore();
  };

  Art.drawAirship = function (ctx, e, t) {
    const bob = Math.sin(t * 2 + e.phase) * 3;
    ctx.save();
    ctx.translate(e.x, e.y + bob);

    /* 尾翼 */
    ctx.beginPath();
    ctx.moveTo(30, -2);
    ctx.lineTo(52, -24);
    ctx.lineTo(46, 0);
    ctx.lineTo(52, 22);
    ctx.lineTo(30, 4);
    ctx.closePath();
    ctx.fillStyle = '#FF5D6C';
    ctx.fill();
    ink(ctx, 3);

    /* 气囊 */
    const g = ctx.createLinearGradient(0, -24, 0, 22);
    g.addColorStop(0, '#405A85');
    g.addColorStop(1, '#22314C');
    ctx.beginPath();
    ctx.ellipse(0, -2, 46, 20, 0, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ink(ctx, 3.6);

    /* 奶油条纹 */
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -2, 46, 20, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,246,226,.92)';
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.lineTo(-6, -24);
    ctx.lineTo(-14, 22);
    ctx.lineTo(-26, 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,201,60,.9)';
    ctx.fillRect(16, -24, 5, 48);
    ctx.restore();

    /* 吊舱 */
    rr(ctx, -26, 16, 52, 16, 7);
    ctx.fillStyle = '#FFE7BC';
    ctx.fill();
    ink(ctx, 3);
    ctx.beginPath();
    ctx.arc(-12, 24, 3.4, 0, TAU);
    ctx.arc(0, 24, 3.4, 0, TAU);
    ctx.arc(12, 24, 3.4, 0, TAU);
    ctx.fillStyle = '#37C9A1';
    ctx.fill();

    /* 炮口 */
    ctx.beginPath();
    ctx.moveTo(-38, 10);
    ctx.lineTo(-52, 14);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();

    /* 眼睛 */
    eye(ctx, 22, -8, 5, true);
    ctx.beginPath();
    ctx.arc(6, -8, 5, 0, TAU);
    ctx.fillStyle = '#FFE7BC';
    ctx.fill();
    ink(ctx, 2.2);
    ctx.beginPath();
    ctx.arc(6, -8, 2.2, 0, TAU);
    ctx.fillStyle = '#FF5D6C';
    ctx.fill();

    /* 螺旋桨 */
    ctx.save();
    ctx.translate(-48, -4);
    ctx.rotate(t * 30 + e.phase);
    ctx.fillStyle = 'rgba(255,246,226,.75)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3, 15, 0, 0, TAU);
    ctx.ellipse(0, 0, 15, 3, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  };

  /* ---------- 弹幕 ---------- */
  Art.drawPlayerBullet = function (ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.ang || 0);
    ctx.fillStyle = 'rgba(255,214,90,.28)';
    rr(ctx, -16, -7, 32, 14, 7);
    ctx.fill();
    const g = ctx.createLinearGradient(-12, 0, 12, 0);
    g.addColorStop(0, '#FFF3B0');
    g.addColorStop(0.5, '#FFD05A');
    g.addColorStop(1, '#FF9E3D');
    rr(ctx, -13, -3.6, 26, 7.2, 3.6);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.fillStyle = '#FFFDF0';
    rr(ctx, -6, -1.4, 14, 2.8, 1.4);
    ctx.fill();
    ctx.restore();
  };

  Art.drawEnemyBullet = function (ctx, b, t) {
    ctx.save();
    ctx.translate(b.x, b.y);
    const r = b.r || 7;
    if (b.kind === 'shard') {
      ctx.rotate(b.ang + Math.PI / 2);
      ctx.fillStyle = b.glow || 'rgba(55,201,161,.32)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.1);
      ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(0, r * 2.1);
      ctx.lineTo(-r * 0.9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = b.color || '#37C9A1';
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.45);
      ctx.lineTo(r * 0.62, 0);
      ctx.lineTo(0, r * 1.45);
      ctx.lineTo(-r * 0.62, 0);
      ctx.closePath();
      ctx.fill();
      ink(ctx, 2, 'rgba(27,42,74,.55)');
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.arc(0, -r * 0.35, r * 0.3, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = b.glow || 'rgba(255,93,108,.26)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.85, 0, TAU);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fillStyle = b.deep || '#D93D50';
      ctx.fill();
      ink(ctx, 1.8, 'rgba(27,42,74,.55)');

      ctx.beginPath();
      ctx.arc(-r * 0.06, -r * 0.08, r * 0.72, 0, TAU);
      ctx.fillStyle = b.color || '#FF6B76';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.22, r * 0.4, 0, TAU);
      ctx.fillStyle = 'rgba(255,246,226,.92)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-r * 0.34, -r * 0.36, r * 0.18, 0, TAU);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
    ctx.restore();
  };

  Art.drawPickup = function (ctx, p, t) {
    const bob = Math.sin(t * 4 + p.phase) * 4;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.rotate(Math.sin(t * 2 + p.phase) * 0.16);
    const isB = p.kind === 'bomb';
    const isH = p.kind === 'heal';
    const isC = p.kind === 'coin';
    const col = isB ? '#FFC93C' : isH ? '#FF8BA0' : isC ? '#FFC93C' : '#37C9A1';

    if (isC) {
      ctx.globalAlpha = 0.3 + Math.sin(t * 6) * 0.1;
      ctx.fillStyle = '#FFC93C';
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, TAU);
      ctx.fillStyle = '#FFC93C';
      ctx.fill();
      ink(ctx, 3.2);
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, TAU);
      ctx.strokeStyle = '#1b2a4a';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, TAU);
      ctx.fillStyle = '#FFF6E2';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-5.5, -6.5, 2.6, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.globalAlpha = 0.35 + Math.sin(t * 6) * 0.12;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;

    rr(ctx, -16, -16, 32, 32, 9);
    ctx.fillStyle = '#FFF6E2';
    ctx.fill();
    ink(ctx, 3.4);
    ctx.fillStyle = col;
    rr(ctx, -11, -11, 22, 22, 6);
    ctx.fill();

    ctx.fillStyle = '#1b2a4a';
    ctx.font = '800 19px "Baloo 2", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isB ? 'B' : isH ? '+' : 'P', 0, 1);

    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(-9, -11, 3, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  Art.drawParticle = function (ctx, p) {
    const a = Math.max(0, p.life / p.max);
    ctx.globalAlpha = a;
    if (p.shape === 'star') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      const s = p.size * (0.6 + a * 0.6);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * TAU;
        ctx.lineTo(Math.cos(ang) * s, Math.sin(ang) * s);
        ctx.lineTo(Math.cos(ang + 0.785) * s * 0.34, Math.sin(ang + 0.785) * s * 0.34);
      }
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (p.shape === 'smoke' ? 1 + (1 - a) * 0.9 : a * 1.1), 0, TAU);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- 风暴闪电柱 ---------- */
  Art.drawPillar = function (ctx, p, t) {
    const W = Art.W, H = Art.H;
    if (p.warn > 0) {
      const a = 0.16 + Math.sin(t * 30) * 0.06;
      ctx.fillStyle = 'rgba(255,93,108,' + a + ')';
      ctx.fillRect(p.x - 26, 0, 52, H);
      ctx.strokeStyle = 'rgba(255,93,108,.65)';
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(p.x - 26, 0);
      ctx.lineTo(p.x - 26, H);
      ctx.moveTo(p.x + 26, 0);
      ctx.lineTo(p.x + 26, H);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    }
    const w = 46 * Math.min(1, p.life * 6);
    const g = ctx.createLinearGradient(p.x - w, 0, p.x + w, 0);
    g.addColorStop(0, 'rgba(160,220,255,0)');
    g.addColorStop(0.3, 'rgba(190,235,255,.85)');
    g.addColorStop(0.5, '#FFFFFF');
    g.addColorStop(0.7, 'rgba(190,235,255,.85)');
    g.addColorStop(1, 'rgba(160,220,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(p.x - w, 0, w * 2, H);
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 3;
    const r = rnd(Math.floor(t * 20));
    ctx.beginPath();
    let yy = 0, xx = p.x;
    ctx.moveTo(xx, yy);
    while (yy < H) {
      yy += 30 + r() * 40;
      xx = p.x + (r() - 0.5) * w;
      ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  };

  })();
