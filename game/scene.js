/* Sunpatch Garden Deluxe — canvas scenery: sky, cottage, trees, decor, critters, weather. */
(function () {
  'use strict';
  var SG = window.SG;
  SG.W = 880; SG.H = 640;
  SG.BED_X = [252, 388, 524, 660];
  SG.BED_Y = [302, 412, 522];
  SG.BED_W = 122; SG.BED_H = 94;
  SG.bedRect = function (col, row) {
    return { x: SG.BED_X[col], y: SG.BED_Y[row], w: SG.BED_W, h: SG.BED_H };
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  SG.rr = rr;

  function cloud(ctx, x, y, s, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, 42 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 26 * s, y + 5 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 28 * s, y + 5 * s, 28 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function tree(ctx, x, y, s, season, snow) {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x - 5 * s, y - 46 * s, 10 * s, 48 * s);
    var col = season.tree;
    ctx.fillStyle = col;
    var blobs = [[0, -78, 34], [-26, -58, 24], [26, -58, 24], [0, -52, 28]];
    for (var i = 0; i < blobs.length; i++) {
      ctx.beginPath();
      ctx.arc(x + blobs[i][0] * s, y + blobs[i][1] * s, blobs[i][2] * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (season.id === 'spring') {
      ctx.fillStyle = '#ffd6e8';
      for (var j = 0; j < 7; j++) {
        ctx.beginPath();
        ctx.arc(x + (j * 13 - 36) * s, y + (-84 + (j % 3) * 16) * s, 4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (snow) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y - 104 * s, 30 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 24 * s, y - 78 * s, 18 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function cottage(ctx, dusk) {
    ctx.fillStyle = '#f7e3b8';
    ctx.fillRect(36, 178, 132, 84);
    ctx.fillStyle = '#b5522f';
    ctx.beginPath();
    ctx.moveTo(26, 182); ctx.lineTo(102, 128); ctx.lineTo(178, 182); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a3d22';
    ctx.fillRect(140, 140, 16, 30);
    ctx.fillStyle = dusk ? '#ffd93b' : '#bfe3f5';
    ctx.fillRect(52, 198, 26, 26);
    ctx.fillRect(122, 198, 26, 26);
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
    ctx.strokeRect(52, 198, 26, 26); ctx.strokeRect(122, 198, 26, 26);
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(90, 210, 24, 52);
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath(); ctx.arc(108, 238, 3, 0, Math.PI * 2); ctx.fill();
    if (dusk) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffd93b';
      ctx.beginPath(); ctx.arc(65, 211, 30, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(135, 211, 30, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    /* flower boxes */
    ctx.fillStyle = '#e23b3b';
    for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(56 + i * 7, 230, 3.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffd93b';
    for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(126 + k * 7, 230, 3.4, 0, Math.PI * 2); ctx.fill(); }
  }

  function windmill(ctx, t) {
    var cx = 800, cy = 150;
    ctx.fillStyle = '#e8dcc3';
    ctx.beginPath();
    ctx.moveTo(cx - 26, 262); ctx.lineTo(cx - 13, cy); ctx.lineTo(cx + 13, cy); ctx.lineTo(cx + 26, 262);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b5522f';
    ctx.beginPath(); ctx.moveTo(cx - 18, cy + 2); ctx.lineTo(cx, cy - 22); ctx.lineTo(cx + 18, cy + 2); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(cx, cy + 8);
    ctx.rotate(t * 0.0006);
    ctx.fillStyle = '#fff6df';
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2;
    for (var i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(8, -52); ctx.lineTo(-8, -52); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.arc(cx, cy + 8, 6, 0, Math.PI * 2); ctx.fill();
  }

  function well(ctx) {
    var x = 806, y = 316;
    ctx.fillStyle = '#9a8f7d';
    rr(ctx, x - 26, y, 52, 34, 6); ctx.fill();
    ctx.fillStyle = '#6f6455';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4aa3df';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x - 28, y - 34, 6, 36); ctx.fillRect(x + 22, y - 34, 6, 36);
    ctx.fillStyle = '#b5522f';
    ctx.beginPath(); ctx.moveTo(x - 34, y - 32); ctx.lineTo(x, y - 52); ctx.lineTo(x + 34, y - 32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6df';
    ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('WELL', x, y + 48);
  }

  function scarecrow(ctx, x, y) {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 26, y - 46); ctx.lineTo(x + 26, y - 46); ctx.stroke();
    ctx.fillStyle = '#e07a5f';
    rr(ctx, x - 14, y - 58, 28, 34, 5); ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(x, y - 68, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b93b';
    ctx.beginPath(); ctx.ellipse(x, y - 76, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 9, y - 88, 18, 12);
    ctx.fillStyle = '#2b2118';
    ctx.beginPath(); ctx.arc(x - 4, y - 70, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 4, y - 70, 1.8, 0, Math.PI * 2); ctx.fill();
  }

  function beehive(ctx, x, y) {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x - 4, y - 6, 8, 10);
    var cols = ['#f2c94c', '#e8b93b', '#f2c94c', '#e8b93b'];
    for (var i = 0; i < 4; i++) {
      ctx.fillStyle = cols[i];
      rr(ctx, x - 20 + i * 2, y - 44 + i * 10, 40 - i * 4, 11, 5); ctx.fill();
    }
    ctx.fillStyle = '#5b3a17';
    ctx.beginPath(); ctx.arc(x, y - 14, 5, 0, Math.PI * 2); ctx.fill();
  }

  function pond(ctx, t) {
    var cx = 112, cy = 562;
    ctx.fillStyle = '#7ec8e3';
    ctx.beginPath(); ctx.ellipse(cx, cy, 98, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8dcf2';
    ctx.beginPath(); ctx.ellipse(cx - 22, cy - 8, 52, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4c9e57';
    var pads = [[-52, 4], [-8, -14], [38, 8], [62, -10]];
    for (var i = 0; i < pads.length; i++) {
      ctx.beginPath(); ctx.ellipse(cx + pads[i][0], cy + pads[i][1], 13, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f4a7c3';
    ctx.beginPath(); ctx.arc(cx - 8, cy - 18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07a2f';
    var fx = cx + Math.sin(t * 0.001) * 40, fy = cy + 12 + Math.cos(t * 0.0013) * 6;
    ctx.beginPath(); ctx.ellipse(fx, fy, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx - 9, fy); ctx.lineTo(fx - 15, fy - 4); ctx.lineTo(fx - 15, fy + 4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a3f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy, 98, 40, 0, 0, Math.PI * 2); ctx.stroke();
  }

  function lanternString(ctx, dusk, t) {
    var x0 = 236, x1 = 792, y = 258;
    ctx.strokeStyle = '#5b3a17'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + 26, x1, y);
    ctx.stroke();
    var cols = ['#ffd93b', '#e07a5f', '#7ed957', '#4aa3df', '#f4a7c3'];
    for (var i = 0; i < 9; i++) {
      var f = (i + 0.5) / 9;
      var lx = x0 + (x1 - x0) * f;
      var ly = y + 26 * 2 * f * (1 - f) + 8;
      if (dusk) {
        ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#ffd93b';
        ctx.beginPath(); ctx.arc(lx, ly + 6, 17 + Math.sin(t * 0.004 + i) * 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = cols[i % cols.length];
      rr(ctx, lx - 7, ly, 14, 17, 5); ctx.fill();
      ctx.strokeStyle = '#5b3a17'; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }

  function bunting(ctx) {
    var x0 = 236, x1 = 792, y = 282;
    var cols = ['#e23b3b', '#ffb703', '#7ed957', '#4aa3df', '#f4a7c3', '#e07a2f'];
    ctx.strokeStyle = '#5b3a17'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + 20, x1, y); ctx.stroke();
    for (var i = 0; i < 14; i++) {
      var f = (i + 0.5) / 14;
      var bx = x0 + (x1 - x0) * f;
      var by = y + 20 * 2 * f * (1 - f);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(bx - 9, by); ctx.lineTo(bx + 9, by); ctx.lineTo(bx, by + 16);
      ctx.closePath(); ctx.fill();
    }
  }

  SG.drawBackground = function (ctx, G, t) {
    var season = SG.SEASONS[G.season];
    var sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, G.dusk ? '#7a6aa8' : season.sky);
    sky.addColorStop(1, G.dusk ? '#e8a87c' : '#dff3ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SG.W, SG.H);
    /* sun or low dusk sun */
    ctx.fillStyle = G.dusk ? '#ff9e5e' : '#ffd93b';
    ctx.beginPath(); ctx.arc(742, G.dusk ? 196 : 64, G.dusk ? 30 : 26, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffd93b';
    ctx.beginPath(); ctx.arc(742, G.dusk ? 196 : 64, 42, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    var drift = (t * 0.008) % 980;
    cloud(ctx, (120 + drift) % 980 - 50, 52, 1, G.weather === 'rain' ? 0.95 : 0.9);
    cloud(ctx, (480 + drift * 0.7) % 980 - 50, 86, 0.75, 0.85);
    cloud(ctx, (760 + drift * 0.5) % 980 - 50, 44, 0.6, 0.8);
    if (G.weather === 'rain' || G.weather === 'snow') {
      cloud(ctx, 300, 40, 1.3, 0.95); cloud(ctx, 620, 34, 1.1, 0.95);
    }
    if (G.rainbow) {
      var bands = ['#e23b3b', '#e07a2f', '#ffd93b', '#7ed957', '#4aa3df'];
      ctx.save(); ctx.globalAlpha = 0.55; ctx.lineWidth = 9;
      for (var b = 0; b < bands.length; b++) {
        ctx.strokeStyle = bands[b];
        ctx.beginPath(); ctx.arc(470, 300, 250 - b * 10, Math.PI, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    /* hills + ground */
    ctx.fillStyle = G.season === 3 ? '#cfe0d8' : '#a5d68a';
    ctx.beginPath(); ctx.ellipse(180, 290, 330, 90, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(720, 300, 340, 100, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = season.grass;
    ctx.fillRect(0, 252, SG.W, SG.H - 252);
    if (G.season === 3) {
      ctx.fillStyle = '#f4f9f7';
      ctx.fillRect(0, 252, SG.W, 26);
    }
    /* dirt path to the well */
    ctx.fillStyle = G.season === 3 ? '#e6ded2' : '#d9b98a';
    ctx.beginPath(); ctx.ellipse(500, 626, 380, 22, 0, 0, Math.PI * 2); ctx.fill();
    cottage(ctx, G.dusk);
    tree(ctx, 212, 262, 1, season, G.season === 3);
    tree(ctx, 646, 252, 0.85, season, G.season === 3);
    tree(ctx, 70, 330, 0.8, season, G.season === 3);
    if (G.decor.windmill) windmill(ctx, t); else tree(ctx, 800, 262, 0.95, season, G.season === 3);
    well(ctx);
    if (G.decor.pond) pond(ctx, t);
    if (G.decor.scarecrow) scarecrow(ctx, 612, 300);
    if (G.decor.beehive) beehive(ctx, 208, 400);
    if (G.decor.lanterns) lanternString(ctx, G.dusk, t);
    if (G.decor.bunting || G.festival) bunting(ctx);
    if (G.festival) {
      ctx.fillStyle = '#e23b3b';
      rr(ctx, 330, 120, 280, 40, 12); ctx.fill();
      ctx.strokeStyle = '#5b3a17'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 21px Verdana'; ctx.textAlign = 'center';
      ctx.fillText('BLOOM FESTIVAL!', 470, 147);
    }
  };

  function butterfly(ctx, x, y, col, flap) {
    ctx.fillStyle = col;
    var w = 7 * Math.abs(Math.sin(flap)) + 3;
    ctx.beginPath(); ctx.ellipse(x - w, y, w, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w, y, w, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(x - 1.2, y - 5, 2.4, 10);
  }

  SG.drawForeground = function (ctx, G, t) {
    var i, p;
    /* weather + ambience particles */
    for (i = 0; i < G.particles.length; i++) {
      p = G.particles[i];
      if (p.kind === 'rain') {
        ctx.strokeStyle = 'rgba(70,130,200,0.75)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 13); ctx.stroke();
      } else if (p.kind === 'snow') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'petal') {
        ctx.fillStyle = '#f4a7c3';
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (p.kind === 'leaf') {
        ctx.fillStyle = p.col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (p.kind === 'confetti') {
        ctx.fillStyle = p.col;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-4, -2, 8, 4); ctx.restore();
      } else if (p.kind === 'splash') {
        ctx.fillStyle = 'rgba(90,170,240,0.9)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'sparkle') {
        ctx.fillStyle = '#ffd93b';
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillRect(-1.4, -6, 2.8, 12); ctx.fillRect(-6, -1.4, 12, 2.8); ctx.restore();
      }
    }
    /* butterflies + bees + a bird */
    if (G.season !== 3) {
      butterfly(ctx, 330 + Math.sin(t * 0.0009) * 90, 300 + Math.sin(t * 0.0021) * 26, '#e07a5f', t * 0.02);
      butterfly(ctx, 600 + Math.cos(t * 0.0007) * 110, 420 + Math.sin(t * 0.0017) * 30, '#4aa3df', t * 0.023 + 2);
      butterfly(ctx, 470 + Math.sin(t * 0.0011 + 3) * 130, 520 + Math.cos(t * 0.0019) * 22, '#f4a7c3', t * 0.019 + 4);
    }
    if (G.decor.beehive) {
      for (i = 0; i < 5; i++) {
        var bx = 208 + Math.sin(t * 0.002 + i * 1.7) * (26 + i * 7);
        var by = 372 + Math.cos(t * 0.0026 + i * 2.1) * 20;
        ctx.fillStyle = '#ffd93b';
        ctx.beginPath(); ctx.ellipse(bx, by, 5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2b2118';
        ctx.fillRect(bx - 1, by - 3.4, 2, 6.8);
        ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(bx, by - 5, 4.4, 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    var birdX = ((t * 0.03) % 1020) - 70;
    ctx.strokeStyle = '#41628f'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(birdX - 9, 108 + Math.sin(t * 0.01) * 3);
    ctx.quadraticCurveTo(birdX, 100, birdX + 2, 108);
    ctx.quadraticCurveTo(birdX + 6, 100, birdX + 14, 107);
    ctx.stroke();
    /* gardener */
    var g = G.gardener;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(g.x, g.y + 26, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
    var bob = g.moving ? Math.abs(Math.sin(t * 0.02)) * 3 : 0;
    ctx.fillStyle = '#41628f';
    ctx.fillRect(g.x - 8, g.y + 8 - bob, 6, 16); ctx.fillRect(g.x + 2, g.y + 8 - bob, 6, 16);
    ctx.fillStyle = '#7fb069';
    rr(ctx, g.x - 11, g.y - 14 - bob, 22, 24, 6); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(g.x, g.y - 22 - bob, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b93b';
    ctx.beginPath(); ctx.ellipse(g.x, g.y - 29 - bob, 14, 4.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(g.x - 8, g.y - 38 - bob, 16, 9);
    if (g.toolFx > 0) {
      ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(g.x + 10, g.y - 8); ctx.lineTo(g.x + 24, g.y + 8); ctx.stroke();
    }
    /* floating reward text */
    ctx.font = 'bold 16px Verdana'; ctx.textAlign = 'center';
    for (i = 0; i < G.floaters.length; i++) {
      p = G.floaters[i];
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.age / 90);
      ctx.fillStyle = p.col;
      ctx.fillText(p.text, p.x, p.y - p.age * 0.5);
      ctx.restore();
    }
    if (G.dusk) {
      ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#3a2a6e';
      ctx.fillRect(0, 0, SG.W, SG.H); ctx.restore();
    }
  };
})();
