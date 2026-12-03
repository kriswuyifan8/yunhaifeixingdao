/* 云海飞行岛 — 三个 Boss 绘制 */
(function () {
  'use strict';
  const Art = window.Art;
  const TAU = Math.PI * 2;
  const INK = '#1b2a4a';
  const rr = Art.rr;
  const ink = Art.ink;
  const eye = Art.eye;
  const rnd = Art.rnd;

/* ---------- Boss 绘制 ---------- */
  Art.drawBossBalloon = function (ctx, b, t) {
    ctx.save();
    ctx.translate(b.x, b.y);

    /* 尾部螺旋桨架 */
    ctx.save();
    ctx.translate(-124, 34);
    ctx.fillStyle = '#31456B';
    rr(ctx, -8, -8, 26, 16, 7);
    ctx.fill();
    ink(ctx, 3);
    ctx.rotate(t * 24);
    ctx.fillStyle = 'rgba(255,246,226,.7)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 18, 0, 0, TAU);
    ctx.ellipse(0, 0, 18, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    /* 吊篮 */
    rr(ctx, -58, 62, 116, 46, 12);
    ctx.fillStyle = '#C98B5A';
    ctx.fill();
    ink(ctx, 4.5);
    ctx.strokeStyle = 'rgba(27,42,74,.35)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-48 + i * 30, 64);
      ctx.lineTo(-48 + i * 30, 106);
      ctx.stroke();
    }
    rr(ctx, -22, 74, 44, 24, 6);
    ctx.fillStyle = '#FFE7BC';
    ctx.fill();
    ink(ctx, 3);
    eye(ctx, -10, 86, 5, false);
    eye(ctx, 10, 86, 5, false);

    /* 绳索 */
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const sx = -46 + i * 30;
      ctx.beginPath();
      ctx.moveTo(sx, 62);
      ctx.lineTo(sx * 1.25, 44);
      ctx.stroke();
    }

    /* 气囊 */
    const g = ctx.createLinearGradient(0, -110, 0, 60);
    g.addColorStop(0, '#FFA3A9');
    g.addColorStop(0.45, '#FF5D6C');
    g.addColorStop(1, '#CE374C');
    ctx.beginPath();
    ctx.ellipse(0, -10, 132, 96, 0, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ink(ctx, 6);

    /* 条纹 */
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -10, 132, 96, 0, 0, TAU);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,246,226,.92)';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 52 - 12, -110);
      ctx.quadraticCurveTo(i * 52 + (i === 0 ? 4 : 10), -10, i * 52 - 20, 90);
      ctx.lineTo(i * 52 + 8, 90);
      ctx.quadraticCurveTo(i * 52 + 30, -10, i * 52 + 16, -110);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#7A2230';
    ctx.beginPath();
    ctx.ellipse(-60, 30, 130, 60, -0.3, 0, TAU);
    ctx.fill();
    ctx.restore();

    /* 补丁 */
    ctx.save();
    ctx.translate(64, -58);
    ctx.rotate(0.2);
    ctx.fillStyle = '#FFE7BC';
    rr(ctx, -14, -12, 28, 24, 4);
    ctx.fill();
    ink(ctx, 2.6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, 6);
    ctx.moveTo(8, -6);
    ctx.lineTo(-8, 6);
    ctx.stroke();
    ctx.restore();

    /* 表情 */
    eye(ctx, -42, -26, 17, true);
    eye(ctx, 42, -26, 17, true);
    ctx.beginPath();
    ctx.ellipse(0, 34, 30, 22, 0, 0, Math.PI);
    ctx.fillStyle = '#7A2230';
    ctx.fill();
    ink(ctx, 3.4);
    ctx.beginPath();
    ctx.ellipse(0, 52, 14, 8, 0, Math.PI, TAU);
    ctx.fillStyle = '#FF8B93';
    ctx.fill();

    /* 炮塔 */
    for (let i = -1; i <= 1; i += 2) {
      ctx.save();
      ctx.translate(i * 96, 42);
      rr(ctx, -17, -13, 34, 26, 9);
      ctx.fillStyle = '#FFC93C';
      ctx.fill();
      ink(ctx, 3.2);
      ctx.beginPath();
      ctx.moveTo(i * 12, 2);
      ctx.lineTo(i * 34, 8);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    /* 顶旗 */
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -104);
    ctx.lineTo(0, -132);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -132);
    ctx.quadraticCurveTo(24, -128 + Math.sin(t * 4) * 4, 34, -116);
    ctx.quadraticCurveTo(20, -114, 0, -116);
    ctx.closePath();
    ctx.fillStyle = '#FFC93C';
    ctx.fill();
    ink(ctx, 2.6);

    ctx.restore();
  };

  Art.drawBossGolem = function (ctx, b, t) {
    ctx.save();
    ctx.translate(b.x, b.y);

    /* 符文环 */
    ctx.save();
    ctx.rotate(t * 0.5);
    ctx.strokeStyle = 'rgba(55,201,161,.55)';
    ctx.lineWidth = 5;
    ctx.setLineDash([26, 22]);
    ctx.beginPath();
    ctx.arc(0, 0, 168, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(55,201,161,.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 190, 0, TAU);
    ctx.stroke();
    ctx.restore();

    /* 拳链 */
    for (let i = -1; i <= 1; i += 2) {
      const bob = Math.sin(t * 2 + (i > 0 ? 1 : 0)) * 12;
      const fx = i * 158, fy = 26 + bob;
      ctx.strokeStyle = 'rgba(27,42,74,.55)';
      ctx.lineWidth = 4;
      for (let k = 0; k < 4; k++) {
        const p = k / 3;
        ctx.beginPath();
        ctx.arc(i * (96 + p * 50), -6 + p * (fy + 6), 4, 0, TAU);
        ctx.fillStyle = '#7C8CA1';
        ctx.fill();
        ctx.stroke();
      }
      /* 拳头 */
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(i * Math.sin(t * 1.4) * 0.08);
      const fg = ctx.createLinearGradient(-30, -30, 30, 30);
      fg.addColorStop(0, '#D9CBA9');
      fg.addColorStop(1, '#96836A');
      rr(ctx, -34, -34, 68, 68, 14);
      ctx.fillStyle = fg;
      ctx.fill();
      ink(ctx, 4.5);
      ctx.strokeStyle = 'rgba(27,42,74,.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-30, -6);
      ctx.lineTo(-2, -6);
      ctx.moveTo(-30, 12);
      ctx.lineTo(-2, 12);
      ctx.stroke();
      ctx.fillStyle = '#37C9A1';
      ctx.beginPath();
      ctx.arc(14, 0, 8, 0, TAU);
      ctx.fill();
      ink(ctx, 2.4);
      ctx.restore();
    }

    /* 石像头 */
    const g = ctx.createLinearGradient(-90, -110, 90, 110);
    g.addColorStop(0, '#E2D4B4');
    g.addColorStop(0.55, '#BFAD8D');
    g.addColorStop(1, '#8B7A62');
    rr(ctx, -96, -84, 192, 172, 30);
    ctx.fillStyle = g;
    ctx.fill();
    ink(ctx, 6);

    /* 眉檐 */
    ctx.beginPath();
    ctx.moveTo(-84, -42);
    ctx.lineTo(-18, -52);
    ctx.lineTo(18, -52);
    ctx.lineTo(84, -34);
    ctx.lineTo(84, -20);
    ctx.lineTo(-84, -20);
    ctx.closePath();
    ctx.fillStyle = 'rgba(27,42,74,.12)';
    ctx.fill();
    ink(ctx, 3);

    /* 发光眼 */
    for (let i = -1; i <= 1; i += 2) {
      const pulse = 0.7 + Math.sin(t * 4 + i) * 0.3;
      ctx.beginPath();
      ctx.ellipse(i * 42, -4, 24, 15, i * 0.12, 0, TAU);
      ctx.fillStyle = 'rgba(55,201,161,' + (0.25 * pulse) + ')';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(i * 42, -4, 17, 10, i * 0.12, 0, TAU);
      ctx.fillStyle = '#37C9A1';
      ctx.fill();
      ink(ctx, 3);
      ctx.beginPath();
      ctx.ellipse(i * 42, -4, 6, 4, 0, 0, TAU);
      ctx.fillStyle = '#EAFFF8';
      ctx.fill();
    }

    /* 嘴 */
    rr(ctx, -46, 36, 92, 34, 8);
    ctx.fillStyle = 'rgba(27,42,74,.18)';
    ctx.fill();
    ink(ctx, 3);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-36 + i * 18, 38);
      ctx.lineTo(-36 + i * 18, 68);
      ctx.strokeStyle = 'rgba(27,42,74,.4)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    /* 裂纹 */
    ctx.strokeStyle = 'rgba(75,60,45,.5)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-80, 56);
    ctx.lineTo(-62, 68);
    ctx.lineTo(-70, 84);
    ctx.moveTo(78, -58);
    ctx.lineTo(62, -46);
    ctx.lineTo(70, -30);
    ctx.stroke();

    /* 苔藓 */
    ctx.fillStyle = 'rgba(78,150,110,.75)';
    ctx.beginPath();
    ctx.arc(-82, -70, 14, 0, TAU);
    ctx.arc(-70, -78, 9, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(88, 62, 11, 0, TAU);
    ctx.fill();

    ctx.restore();
  };

  Art.drawBossWhale = function (ctx, b, t) {
    ctx.save();
    ctx.translate(b.x, b.y);

    /* 尾鳍 */
    const tail = Math.sin(t * 2) * 0.12;
    ctx.save();
    ctx.translate(146, 6);
    ctx.rotate(tail);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(40, -58, 66, -48);
    ctx.quadraticCurveTo(46, -6, 66, 40);
    ctx.quadraticCurveTo(34, 44, 0, 14);
    ctx.closePath();
    ctx.fillStyle = '#FF5D6C';
    ctx.fill();
    ink(ctx, 4.5);
    ctx.restore();

    /* 机体 */
    const g = ctx.createLinearGradient(0, -84, 0, 74);
    g.addColorStop(0, '#3E5C8C');
    g.addColorStop(0.5, '#2C4468');
    g.addColorStop(1, '#1B2C48');
    ctx.beginPath();
    ctx.moveTo(-176, -6);
    ctx.bezierCurveTo(-150, -78, -40, -92, 52, -74);
    ctx.bezierCurveTo(122, -60, 162, -22, 168, 6);
    ctx.bezierCurveTo(162, 44, 116, 74, 48, 80);
    ctx.bezierCurveTo(-44, 88, -146, 64, -176, -6);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ink(ctx, 6);

    /* 腹部 */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-176, -6);
    ctx.bezierCurveTo(-150, -78, -40, -92, 52, -74);
    ctx.bezierCurveTo(122, -60, 162, -22, 168, 6);
    ctx.bezierCurveTo(162, 44, 116, 74, 48, 80);
    ctx.bezierCurveTo(-44, 88, -146, 64, -176, -6);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#FFE9C4';
    ctx.beginPath();
    ctx.ellipse(-6, 98, 150, 56, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(27,42,74,.28)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-120 + i * 46, 66);
      ctx.lineTo(-112 + i * 46, 92);
      ctx.stroke();
    }
    /* 铆钉带 */
    ctx.strokeStyle = 'rgba(255,246,226,.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-150, -30);
    ctx.bezierCurveTo(-60, -64, 60, -58, 140, -18);
    ctx.stroke();
    ctx.restore();

    /* 金属鳍 */
    ctx.beginPath();
    ctx.moveTo(-40, -70);
    ctx.quadraticCurveTo(-16, -118, 30, -96);
    ctx.quadraticCurveTo(2, -74, -4, -66);
    ctx.closePath();
    ctx.fillStyle = '#FF5D6C';
    ctx.fill();
    ink(ctx, 3.6);

    /* 侧鳍 */
    ctx.save();
    ctx.translate(-70, 44);
    ctx.rotate(Math.sin(t * 2.4) * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-46, 18, -72, 48);
    ctx.quadraticCurveTo(-34, 40, 0, 16);
    ctx.closePath();
    ctx.fillStyle = '#FF5D6C';
    ctx.fill();
    ink(ctx, 3.4);
    ctx.restore();

    /* 眼 */
    const pulse = 0.65 + Math.sin(t * 3.4) * 0.35;
    ctx.beginPath();
    ctx.ellipse(-118, -18, 30, 26, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,201,60,' + (0.3 * pulse) + ')';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-118, -18, 20, 18, 0, 0, TAU);
    ctx.fillStyle = '#FFC93C';
    ctx.fill();
    ink(ctx, 3.4);
    ctx.beginPath();
    ctx.ellipse(-114, -18, 7, 12, 0, 0, TAU);
    ctx.fillStyle = '#2A1B12';
    ctx.fill();

    /* 嘴 */
    ctx.beginPath();
    ctx.moveTo(-168, 20);
    ctx.quadraticCurveTo(-120, 52, -62, 34);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    /* 舱体炮塔 */
    for (let i = 0; i < 3; i++) {
      const px = -70 + i * 62, py = 62;
      rr(ctx, px - 15, py - 12, 30, 24, 8);
      ctx.fillStyle = '#FFC93C';
      ctx.fill();
      ink(ctx, 3);
      ctx.beginPath();
      ctx.moveTo(px, py + 8);
      ctx.lineTo(px, py + 26);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    /* 尾推进器 */
    ctx.save();
    ctx.translate(120, 40);
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fillStyle = '#243A5C';
    ctx.fill();
    ink(ctx, 3.4);
    ctx.rotate(t * 26);
    ctx.fillStyle = 'rgba(255,246,226,.7)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 17, 0, 0, TAU);
    ctx.ellipse(0, 0, 17, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    /* 电弧 */
    if (b.phase >= 2) {
      const r = rnd(Math.floor(t * 8));
      ctx.strokeStyle = 'rgba(160,220,255,.85)';
      ctx.lineWidth = 2.6;
      for (let k = 0; k < 2; k++) {
        let px = -60 + r() * 180, py = -70 + r() * 60;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let s = 0; s < 4; s++) {
          px += 10 + r() * 16;
          py += (r() - 0.5) * 26;
          ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  };

  Art.drawBoss = function (ctx, b, t) {
    if (b.type === 'golem') Art.drawBossGolem(ctx, b, t);
    else if (b.type === 'whale') Art.drawBossWhale(ctx, b, t);
    else Art.drawBossBalloon(ctx, b, t);
  };

  })();
