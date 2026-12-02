/* Sunpatch Garden Deluxe — garden beds and the five visible crop growth stages. */
(function () {
  'use strict';
  var SG = window.SG;

  SG.stageOf = function (bed) {
    if (!bed.crop) return -1;
    var crop = SG.cropById(bed.crop);
    var f = bed.growth / crop.days;
    if (f >= 1) return 4;
    if (f >= 0.68) return 3;
    if (f >= 0.42) return 2;
    if (f >= 0.16) return 1;
    return 0;
  };

  function soilColor(moisture, winter) {
    if (winter) return moisture > 55 ? '#e8eef2' : '#f4f9f7';
    if (moisture > 65) return '#5d3d22';
    if (moisture > 35) return '#7a5230';
    if (moisture > 12) return '#9a6b40';
    return '#b98d5f';
  }

  function sprout(ctx, x, y, leaf, s) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 9 * s); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(x - 5 * s, y - 10 * s, 5.4 * s, 3 * s, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 5 * s, y - 10 * s, 5.4 * s, 3 * s, 0.6, 0, Math.PI * 2); ctx.fill();
  }

  function leafy(ctx, x, y, leaf, s) {
    ctx.fillStyle = leaf;
    for (var i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(x + i * 7 * s, y - 8 * s, 6.4 * s, 9 * s, i * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function budding(ctx, x, y, crop, s) {
    leafy(ctx, x, y, crop.leaf, s);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x, y - 20 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 9 * s, y - 15 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 9 * s, y - 15 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
  }

  function ripe(ctx, x, y, crop, s, glow, t) {
    if (glow) {
      ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(t * 0.005) * 0.1;
      ctx.fillStyle = '#ffd93b';
      ctx.beginPath(); ctx.arc(x, y - 14 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    var i;
    if (crop.kind === 'berry') {
      leafy(ctx, x, y, crop.leaf, s * 1.25);
      ctx.fillStyle = crop.fruit;
      var dots = [[-9, -14], [0, -20], [9, -13], [-4, -8], [6, -7]];
      for (i = 0; i < dots.length; i++) {
        ctx.beginPath(); ctx.arc(x + dots[i][0] * s, y + dots[i][1] * s, 3.8 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.kind === 'leafy') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 13 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(x, y - 13 * s, 9 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 7 * s, 6 * s, 4 * s, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 8 * s, y - 7 * s, 6 * s, 4 * s, 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (crop.kind === 'pepper') {
      leafy(ctx, x, y, crop.leaf, s * 1.2);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 11 * s, 4.6 * s, 8 * s, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 6 * s, y - 12 * s, 4.6 * s, 8 * s, -0.25, 0, Math.PI * 2); ctx.fill();
    } else if (crop.kind === 'melon') {
      leafy(ctx, x, y, crop.leaf, s);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 14 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 7 * s, 9.4 * s, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (crop.kind === 'pumpkin') {
      leafy(ctx, x, y, crop.leaf, s * 1.1);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 14 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c45f10'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 7 * s, 9.4 * s, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#4c7a3f';
      ctx.fillRect(x - 2 * s, y - 23 * s, 4 * s, 5 * s);
    } else if (crop.kind === 'wheat') {
      ctx.strokeStyle = crop.fruit; ctx.lineWidth = 2.4;
      for (i = -2; i <= 2; i++) {
        var wx = x + i * 6 * s;
        ctx.beginPath(); ctx.moveTo(wx, y); ctx.lineTo(wx + i * 1.6 * s, y - 26 * s); ctx.stroke();
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.ellipse(wx + i * 1.6 * s, y - 28 * s, 3 * s, 6 * s, i * 0.18, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.kind === 'pea') {
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x - 8 * s, y); ctx.lineTo(x - 8 * s, y - 24 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 8 * s, y); ctx.lineTo(x + 8 * s, y - 24 * s); ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x - 4 * s, y - 14 * s, 3.4 * s, 7 * s, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 5 * s, y - 17 * s, 3.4 * s, 7 * s, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 3.4 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    } else { /* flower */
      leafy(ctx, x, y, crop.leaf, s);
      ctx.fillStyle = crop.fruit;
      for (i = 0; i < 5; i++) {
        var a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 7 * s, y - 18 * s + Math.sin(a) * 7 * s, 4.6 * s, 3 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e07a2f';
      ctx.beginPath(); ctx.arc(x, y - 18 * s, 3.6 * s, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawPlant(ctx, x, y, bed, t) {
    var crop = SG.cropById(bed.crop);
    var stage = SG.stageOf(bed);
    var s = 1;
    if (stage === 0) {
      ctx.fillStyle = '#5b3a17';
      ctx.beginPath(); ctx.ellipse(x, y - 2, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(x, y - 4, 2, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      sprout(ctx, x, y, crop.leaf, s);
    } else if (stage === 2) {
      leafy(ctx, x, y, crop.leaf, s * 1.15);
    } else if (stage === 3) {
      budding(ctx, x, y, crop, s);
    } else {
      ripe(ctx, x, y, crop, s, true, t);
    }
  }

  SG.drawBeds = function (ctx, G, t) {
    var winter = G.season === 3;
    var arcRows = [];
    for (var row = 0; row < 3; row++) {
      /* sprinkler head + spray arcs for this row */
      if (G.sprinklers[row]) {
        var sx = 232, sy = SG.BED_Y[row] + 47;
        ctx.fillStyle = '#41628f';
        ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8ecdf5';
        ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
        if (G.sprinklerFx > 0 || G.scene === 2) arcRows.push(row);
      }
      for (var col = 0; col < 4; col++) {
        var bed = G.beds[row * 4 + col];
        var r = SG.bedRect(col, row);
        /* wooden frame */
        ctx.fillStyle = '#8a5a2b';
        SG.rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10); ctx.fill();
        ctx.fillStyle = bed.hoed ? soilColor(bed.moisture, winter) : (winter ? '#eef4f2' : '#7fae56');
        SG.rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
        if (bed.hoed) {
          ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 3;
          for (var f = 1; f <= 3; f++) {
            ctx.beginPath();
            ctx.moveTo(r.x + 8, r.y + f * (r.h / 4));
            ctx.lineTo(r.x + r.w - 8, r.y + f * (r.h / 4));
            ctx.stroke();
          }
          /* moisture sheen */
          if (bed.moisture > 55) {
            ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#bfe3f5';
            SG.rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill(); ctx.restore();
          }
        } else {
          ctx.fillStyle = winter ? '#ffffff' : '#95c46e';
          for (var gI = 0; gI < 6; gI++) {
            var gx = r.x + 12 + gI * 19, gy = r.y + 20 + (gI % 3) * 24;
            ctx.beginPath(); ctx.ellipse(gx, gy, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (bed.crop) {
          var spots = [[-36, 30], [0, 24], [36, 30], [-18, 58], [20, 58], [0, 78]];
          for (var sI = 0; sI < spots.length; sI++) {
            drawPlant(ctx, r.x + r.w / 2 + spots[sI][0], r.y + spots[sI][1], bed, t + sI * 300);
          }
        }
        /* bed label: crop + stage, or the next job */
        ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'center';
        var label, bg = 'rgba(255,246,223,0.92)';
        if (bed.crop) {
          var crop = SG.cropById(bed.crop);
          var stage = SG.stageOf(bed);
          label = crop.name + ' · ' + SG.STAGE_NAMES[stage];
          if (stage === 4) bg = 'rgba(255,217,59,0.95)';
        } else if (bed.hoed) {
          label = 'Ready to plant';
        } else {
          label = 'Needs hoeing';
        }
        var tw = ctx.measureText(label).width + 12;
        ctx.fillStyle = bg;
        SG.rr(ctx, r.x + r.w / 2 - tw / 2, r.y + r.h - 17, tw, 15, 7); ctx.fill();
        ctx.fillStyle = '#5b3a17';
        ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 6);
        /* moisture bar */
        if (bed.hoed) {
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          SG.rr(ctx, r.x + 6, r.y + 5, 44, 7, 3); ctx.fill();
          ctx.fillStyle = bed.moisture > 25 ? '#4aa3df' : '#e07a5f';
          SG.rr(ctx, r.x + 6, r.y + 5, 44 * Math.max(0, Math.min(1, bed.moisture / 100)), 7, 3); ctx.fill();
        }
        if (G.hoverBed === row * 4 + col) {
          ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 3.4;
          SG.rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12); ctx.stroke();
        }
      }
    }
    /* sprinkler spray arcs drawn last so they arc over the beds */
    for (var ai = 0; ai < arcRows.length; ai++) {
      var arow = arcRows[ai];
      var asx = 232, asy = SG.BED_Y[arow] + 47;
      ctx.save();
      ctx.strokeStyle = 'rgba(80,175,245,0.95)'; ctx.lineWidth = 3.4;
      for (var a = 0; a < 6; a++) {
        var spread = (a - 2.5) * 26;
        ctx.beginPath();
        ctx.moveTo(asx + 6, asy - 4);
        ctx.quadraticCurveTo(asx + 190, asy - 66 + spread * 0.3, asx + 380 + spread * 2.2, asy + 18 + spread * 0.4);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120,205,255,0.95)';
      for (var d = 0; d < 26; d++) {
        var fx = asx + 30 + ((d * 37 + Math.floor(t * 0.05)) % 360);
        var fy = asy - 38 + ((d * 23) % 56);
        ctx.beginPath(); ctx.arc(fx, fy, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  };
})();
