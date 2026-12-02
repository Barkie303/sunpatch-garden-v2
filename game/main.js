/* Sunpatch Garden Deluxe — game state, day cycle, quests, festival, input and sound. */
(function () {
  'use strict';
  var SG = window.SG;
  var canvas = document.getElementById('garden');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var sceneNo = parseInt(params.get('scene') || '0', 10) || 0;
  var demo = params.get('demo') === '1';
  var rng = SG.makeRng(20261202 + sceneNo * 77);

  function freshBed() { return { hoed: false, crop: null, growth: 0, moisture: 40 }; }

  var G = {
    coins: 40, water: 6, waterMax: 10,
    season: 0, day: 1, totalDay: 1,
    weather: 'sunny', forecast: 'cloudy',
    beds: [], seeds: {}, harvest: {},
    tool: 'hoe', selectedSeed: 'sunberry',
    decor: {}, sprinklers: [false, false, false],
    quests: [], questsDone: 0, nextFestivalAt: 3,
    festival: false, dusk: false, rainbow: false, scene: sceneNo,
    gardener: { x: 470, y: 300, tx: 470, ty: 300, moving: false, toolFx: 0, pending: null },
    particles: [], floaters: [], hoverBed: -1, sprinklerFx: 0,
    muted: false, objective: ''
  };
  window.G = G;
  for (var bi = 0; bi < 12; bi++) G.beds.push(freshBed());
  G.seeds = { sunberry: 3, lettuce: 3, wheat: 2 };
  G.forecast = SG.pickWeather('spring', rng);

  /* ---------- sound (synthesized, no audio files) ---------- */
  var audioCtx = null;
  function tone(freq, dur, type, vol, when) {
    if (G.muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var t0 = audioCtx.currentTime + (when || 0);
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol || 0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(t0); osc.stop(t0 + dur);
    } catch (e) { /* sound is optional */ }
  }
  var sfx = {
    hoe: function () { tone(140, 0.12, 'triangle', 0.14); },
    plant: function () { tone(520, 0.1, 'sine', 0.12); tone(780, 0.12, 'sine', 0.1, 0.07); },
    water: function () { tone(300, 0.2, 'sine', 0.08); tone(210, 0.24, 'sine', 0.07, 0.05); },
    harvest: function () { tone(660, 0.12, 'sine', 0.12); tone(990, 0.18, 'sine', 0.11, 0.09); },
    coin: function () { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.14, 'square', 0.045, 0.06); },
    quest: function () { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.1); tone(784, 0.2, 'triangle', 0.12, 0.2); },
    deny: function () { tone(160, 0.16, 'sawtooth', 0.06); }
  };

  /* ---------- helpers ---------- */
  function floater(x, y, text, col) {
    G.floaters.push({ x: x, y: y, text: text, col: col || '#5b3a17', age: 0 });
  }
  function burst(x, y, kind, n, cols) {
    for (var i = 0; i < n; i++) {
      G.particles.push({
        kind: kind, x: x + (rng() - 0.5) * 50, y: y + (rng() - 0.5) * 24,
        vx: (rng() - 0.5) * 1.6, vy: -rng() * 1.6 - 0.4,
        r: 2 + rng() * 2.4, rot: rng() * 6.28, vr: (rng() - 0.5) * 0.2,
        col: cols ? cols[i % cols.length] : '#ffd93b', life: 55 + rng() * 40
      });
    }
  }
  function setObjective(text) {
    G.objective = text;
    document.getElementById('objective').textContent = text;
  }
  function guidance() {
    var ripe = 0, dry = 0, empty = 0, i;
    for (i = 0; i < 12; i++) {
      var b = G.beds[i];
      if (b.crop && SG.stageOf(b) === 4) ripe++;
      else if (b.crop && b.moisture <= 20) dry++;
      else if (!b.crop) empty++;
    }
    if (G.festival) return 'Bloom Festival! Sell your harvest now — every sale earns bonus coins today.';
    if (ripe > 0) return ripe + ' crop(s) are ripe and glowing. Pick the Basket [3] and click them to harvest.';
    if (dry > 0) return dry + ' growing bed(s) are thirsty. Water them, then sleep so they grow.';
    if (G.water === 0) return 'Your watering can is empty — click the well on the right to refill it.';
    if (empty > 0) return 'Hoe a bed, plant a seed, water it, then sleep. Finish quests to start the Bloom Festival.';
    return 'Every bed is on its way. Sleep to greet tomorrow, or sell the harvest and watch the coins climb.';
  }
  function refresh() {
    SG.refreshUI(G);
    setObjective(guidance());
  }

  /* ---------- quests & festival ---------- */
  function newQuest(excludeKinds) {
    var pool = SG.QUEST_POOL.filter(function (q) { return excludeKinds.indexOf(q.kind) < 0; });
    if (pool.length === 0) pool = SG.QUEST_POOL;
    var pick = pool[Math.floor(rng() * pool.length)];
    return { kind: pick.kind, n: pick.n, reward: pick.reward, text: pick.text, progress: 0 };
  }
  function seedQuests() {
    G.quests = [];
    var kinds = [];
    for (var i = 0; i < 3; i++) {
      var q = newQuest(kinds);
      kinds.push(q.kind);
      G.quests.push(q);
    }
  }
  function bump(kind, amount) {
    var changed = false;
    for (var i = 0; i < G.quests.length; i++) {
      var q = G.quests[i];
      if (q.kind !== kind) continue;
      q.progress += amount;
      changed = true;
      if (q.progress >= q.n) {
        G.coins += q.reward;
        G.questsDone++;
        floater(470, 250, 'Quest done! +' + q.reward + ' coins', '#b57900');
        sfx.quest();
        burst(470, 260, 'sparkle', 16);
        var kinds = G.quests.map(function (o) { return o.kind; });
        G.quests[i] = newQuest(kinds);
        if (G.questsDone >= G.nextFestivalAt) startFestival();
      }
    }
    if (changed) refresh();
  }
  function startFestival() {
    G.festival = true;
    G.nextFestivalAt += 3;
    G.coins += 30;
    G.decor.bunting = true;
    burst(470, 200, 'confetti', 60, ['#e23b3b', '#ffb703', '#7ed957', '#4aa3df', '#f4a7c3']);
    floater(470, 170, 'Bloom Festival! +30 coins', '#e23b3b');
    refresh();
  }

  /* ---------- actions ---------- */
  function applyTool(bedIndex) {
    var bed = G.beds[bedIndex];
    var col = bedIndex % 4, row = Math.floor(bedIndex / 4);
    var r = SG.bedRect(col, row);
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    G.gardener.toolFx = 14;
    if (G.tool === 'hoe') {
      if (bed.hoed) { setObjective('That bed is already hoed. Plant a seed from the Seeds panel.'); sfx.deny(); return; }
      bed.hoed = true; bed.moisture = Math.max(bed.moisture, 35);
      sfx.hoe(); burst(cx, cy, 'sparkle', 6, ['#b98d5f', '#8a5a2b']);
      floater(cx, cy - 30, 'Hoed!', '#5b3a17');
    } else if (G.tool === 'seed') {
      if (!bed.hoed) { setObjective('Hoe the bed first, then plant.'); sfx.deny(); return; }
      if (bed.crop) { setObjective('Something is already growing there.'); sfx.deny(); return; }
      if (!(G.seeds[G.selectedSeed] > 0)) { setObjective('No ' + SG.cropById(G.selectedSeed).name + ' seeds left — buy more in the Seeds panel.'); sfx.deny(); return; }
      G.seeds[G.selectedSeed]--;
      bed.crop = G.selectedSeed; bed.growth = 0;
      sfx.plant(); burst(cx, cy, 'sparkle', 8, ['#7ed957', '#ffd93b']);
      floater(cx, cy - 30, 'Planted ' + SG.cropById(bed.crop).name, '#4c7a3f');
      bump('plant', 1);
    } else if (G.tool === 'can') {
      if (!bed.hoed) { setObjective('Hoe the bed first — grass does not need the can.'); sfx.deny(); return; }
      if (G.water <= 0) { setObjective('The can is empty. Click the well to refill it.'); sfx.deny(); return; }
      G.water--; bed.moisture = 100;
      sfx.water(); burst(cx, cy - 16, 'splash', 18);
      floater(cx, cy - 34, 'Watered', '#2b6ea8');
      bump('water', 1);
    } else if (G.tool === 'basket') {
      if (!bed.crop) { setObjective('Nothing to harvest there yet.'); sfx.deny(); return; }
      if (SG.stageOf(bed) < 4) { setObjective(SG.cropById(bed.crop).name + ' is still ' + SG.STAGE_NAMES[SG.stageOf(bed)] + ' — water it and sleep to grow.'); sfx.deny(); return; }
      var crop = SG.cropById(bed.crop);
      var inSeason = SG.inSeason(G, crop);
      G.harvest[crop.id] = (G.harvest[crop.id] || 0) + 1;
      bed.crop = null; bed.growth = 0;
      sfx.harvest(); burst(cx, cy - 10, 'sparkle', 18);
      floater(cx, cy - 36, '+1 ' + crop.name, '#b57900');
      bump('harvest', 1);
      if (inSeason) bump('season', 1);
    }
    refresh();
  }

  function walkTo(x, y, pending) {
    G.gardener.tx = x; G.gardener.ty = y;
    G.gardener.moving = true;
    G.gardener.pending = pending || null;
  }

  var actions = {
    tool: function (t) { G.tool = t; refresh(); },
    buySeed: function (id) {
      var crop = SG.cropById(id);
      if (G.coins < crop.seed) { sfx.deny(); return; }
      G.coins -= crop.seed;
      G.seeds[id] = (G.seeds[id] || 0) + 1;
      sfx.coin(); refresh();
    },
    selectSeed: function (id) { G.selectedSeed = id; G.tool = 'seed'; refresh(); },
    sell: function (id, n) {
      var crop = SG.cropById(id);
      n = Math.min(n, G.harvest[id] || 0);
      if (n <= 0) return;
      var unit = SG.sellPrice(G, crop);
      var total = unit * n + (G.festival ? 2 * n : 0);
      G.harvest[id] -= n;
      G.coins += total;
      sfx.coin();
      floater(470, 300, '+' + total + ' coins', '#b57900');
      burst(470, 310, 'sparkle', 12);
      bump('sell', n);
      bump('earn', total);
      refresh();
    },
    buyDecor: function (id) {
      var d = null, i;
      for (i = 0; i < SG.DECOR.length; i++) if (SG.DECOR[i].id === id) d = SG.DECOR[i];
      if (!d || G.coins < d.cost || G.decor[id]) { sfx.deny(); return; }
      G.coins -= d.cost;
      G.decor[id] = true;
      sfx.quest();
      floater(470, 280, d.name + ' placed!', '#4c7a3f');
      refresh();
    },
    buySprinkler: function (row) {
      if (G.coins < SG.SPRINKLER_COST || G.sprinklers[row]) { sfx.deny(); return; }
      G.coins -= SG.SPRINKLER_COST;
      G.sprinklers[row] = true;
      G.sprinklerFx = 150;
      sfx.water(); refresh();
    },
    sleep: function () { sleep(); },
    help: function () { SG.showHelp(true); },
    mute: function () { G.muted = !G.muted; refresh(); }
  };

  function sleep() {
    var season = SG.SEASONS[G.season];
    var i, bed;
    for (i = 0; i < 12; i++) {
      bed = G.beds[i];
      if (bed.crop) {
        var crop = SG.cropById(bed.crop);
        if (bed.moisture > 20) {
          bed.growth += 1;
          if (G.decor.beehive && rng() < 0.3) bed.growth += 0.5;
          if (bed.growth > crop.days) bed.growth = crop.days;
        }
      }
      var dry = season.dry - (G.decor.scarecrow ? 5 : 0);
      bed.moisture = Math.max(0, bed.moisture - dry);
    }
    G.day++; G.totalDay++;
    if (G.day > SG.DAYS_PER_SEASON) {
      G.day = 1;
      G.season = (G.season + 1) % 4;
    }
    G.weather = G.forecast;
    G.forecast = SG.pickWeather(SG.SEASONS[G.season].id, rng);
    G.festival = false;
    G.dusk = false;
    G.rainbow = G.weather === 'sunny' && rng() < 0.4;
    var soak = SG.WEATHER[G.weather].soak;
    for (i = 0; i < 12; i++) {
      bed = G.beds[i];
      if (bed.hoed) bed.moisture = Math.min(100, bed.moisture + soak);
      var row = Math.floor(i / 4);
      if (G.sprinklers[row] && bed.hoed) bed.moisture = Math.max(bed.moisture, 85);
    }
    if (G.sprinklers.some(Boolean)) G.sprinklerFx = 160;
    if (G.decor.pond) G.water = G.waterMax;
    floater(470, 150, SG.SEASONS[G.season].name + ' · Day ' + G.day + ' · ' + SG.WEATHER[G.weather].label, '#5b3a17');
    refresh();
  }

  /* ---------- input ---------- */
  function canvasPos(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (SG.W / rect.width),
      y: (ev.clientY - rect.top) * (SG.H / rect.height)
    };
  }
  function bedAt(x, y) {
    for (var row = 0; row < 3; row++) {
      for (var col = 0; col < 4; col++) {
        var r = SG.bedRect(col, row);
        if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 4 && y <= r.y + r.h + 4) return row * 4 + col;
      }
    }
    return -1;
  }
  canvas.addEventListener('click', function (ev) {
    var p = canvasPos(ev);
    var dx = p.x - 806, dy = p.y - 316;
    if (dx * dx + dy * dy < 46 * 46) {
      walkTo(772, 352, 'refill');
      return;
    }
    var idx = bedAt(p.x, p.y);
    if (idx >= 0) {
      var r = SG.bedRect(idx % 4, Math.floor(idx / 4));
      walkTo(r.x + r.w / 2, r.y + r.h + 16, idx);
    } else {
      walkTo(Math.max(30, Math.min(850, p.x)), Math.max(280, Math.min(610, p.y)), null);
    }
  });
  canvas.addEventListener('mousemove', function (ev) {
    var p = canvasPos(ev);
    G.hoverBed = bedAt(p.x, p.y);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === '1') actions.tool('hoe');
    else if (ev.key === '2') actions.tool('can');
    else if (ev.key === '3') actions.tool('basket');
    else if (ev.key === '4') actions.tool('seed');
    else if (ev.key === 'Enter') sleep();
    else if (ev.key === 'Escape') SG.showHelp(false);
    else if (ev.key === ' ' || ev.key === 'e' || ev.key === 'E') {
      ev.preventDefault();
      var best = -1, bestD = 1e9;
      for (var i = 0; i < 12; i++) {
        var r = SG.bedRect(i % 4, Math.floor(i / 4));
        var d = Math.hypot(G.gardener.x - (r.x + r.w / 2), G.gardener.y - (r.y + r.h / 2));
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) applyTool(best);
    }
  });

  /* ---------- particles ---------- */
  function spawnAmbient() {
    var kind = null, i;
    if (G.weather === 'rain') kind = 'rain';
    else if (G.weather === 'snow') kind = 'snow';
    else if (G.festival) kind = 'confetti';
    else if (G.season === 0) kind = 'petal';
    else if (G.season === 2) kind = 'leaf';
    if (!kind) return;
    var target = kind === 'rain' ? 90 : 42;
    var count = 0;
    for (i = 0; i < G.particles.length; i++) if (G.particles[i].kind === kind) count++;
    var leafCols = ['#e07a2f', '#c45f10', '#e8b93b', '#a44a32'];
    var confCols = ['#e23b3b', '#ffb703', '#7ed957', '#4aa3df', '#f4a7c3'];
    while (count < target) {
      G.particles.push({
        kind: kind, x: rng() * SG.W, y: rng() * SG.H,
        vx: kind === 'rain' ? -0.8 : (rng() - 0.5) * 0.7,
        vy: kind === 'rain' ? 7 + rng() * 3 : 0.5 + rng() * 0.9,
        r: 2 + rng() * 2.6, rot: rng() * 6.28, vr: (rng() - 0.5) * 0.12,
        col: kind === 'leaf' ? leafCols[Math.floor(rng() * 4)] : confCols[Math.floor(rng() * 5)],
        life: 1e9
      });
      count++;
    }
  }
  function updateParticles() {
    spawnAmbient();
    for (var i = G.particles.length - 1; i >= 0; i--) {
      var p = G.particles[i];
      p.x += p.vx; p.y += p.vy; p.rot += p.vr || 0;
      if (p.kind === 'splash') p.vy += 0.22;
      if (p.kind === 'sparkle' || p.kind === 'confetti') p.vy += 0.03;
      if (p.life < 1e8) p.life--;
      if (p.y > SG.H + 12) { p.y = -10; p.x = rng() * SG.W; }
      if (p.x < -14) p.x = SG.W + 10;
      if (p.x > SG.W + 14) p.x = -10;
      if (p.life <= 0) G.particles.splice(i, 1);
    }
    for (var j = G.floaters.length - 1; j >= 0; j--) {
      G.floaters[j].age++;
      if (G.floaters[j].age > 95) G.floaters.splice(j, 1);
    }
  }

  /* ---------- posed demo scenes for screenshots ---------- */
  function setBed(i, cropId, frac, moisture) {
    var b = G.beds[i];
    b.hoed = true; b.moisture = moisture;
    if (cropId) {
      b.crop = cropId;
      b.growth = SG.cropById(cropId).days * frac;
    } else { b.crop = null; b.growth = 0; }
  }
  function poseScene(n) {
    G.decor = { lanterns: true, scarecrow: true, beehive: true, pond: true, windmill: true, bunting: true };
    if (n === 1) {
      G.season = 0; G.day = 4; G.weather = 'sunny'; G.forecast = 'rain';
      G.festival = true; G.rainbow = true; G.coins = 246; G.water = 8;
      G.sprinklers = [true, false, true];
      setBed(0, 'sunberry', 1, 88); setBed(1, 'lettuce', 0.55, 74);
      setBed(2, 'star', 1, 90); setBed(3, 'sunberry', 0.8, 82);
      setBed(4, 'lettuce', 1, 86); setBed(5, 'sunberry', 0.3, 70);
      setBed(6, 'star', 0.55, 78); setBed(7, 'pepper', 0.3, 72);
      setBed(8, 'sunberry', 0.08, 92); setBed(9, 'lettuce', 0.8, 84);
      setBed(10, 'star', 1, 88); setBed(11, null, 0, 66);
      G.harvest = { sunberry: 3, lettuce: 2, star: 1 };
      G.seeds = { sunberry: 4, lettuce: 3, pepper: 2, star: 2, melon: 1 };
      G.quests[0].progress = Math.min(G.quests[0].n - 1, 3);
      G.gardener.x = 470; G.gardener.y = 400;
      burst(470, 220, 'confetti', 40, ['#e23b3b', '#ffb703', '#7ed957', '#4aa3df', '#f4a7c3']);
    } else if (n === 2) {
      G.season = 1; G.day = 3; G.weather = 'rain'; G.forecast = 'sunny';
      G.coins = 183; G.water = 10; G.sprinklerFx = 200;
      G.sprinklers = [true, true, true];
      setBed(0, 'pepper', 1, 98); setBed(1, 'melon', 0.55, 96);
      setBed(2, 'pepper', 0.8, 97); setBed(3, 'sunberry', 1, 95);
      setBed(4, 'melon', 0.3, 96); setBed(5, 'pepper', 0.55, 98);
      setBed(6, 'star', 1, 94); setBed(7, 'melon', 0.8, 96);
      setBed(8, 'pepper', 0.08, 99); setBed(9, 'melon', 1, 95);
      setBed(10, 'lettuce', 0.8, 97); setBed(11, 'pepper', 0.3, 96);
      G.harvest = { pepper: 2, melon: 1 };
      G.seeds = { pepper: 3, melon: 2, sunberry: 2, star: 1 };
      G.gardener.x = 330; G.gardener.y = 520;
    } else if (n === 3) {
      G.season = 2; G.day = 5; G.weather = 'sunny'; G.forecast = 'cloudy';
      G.coins = 412; G.water = 7;
      G.sprinklers = [true, true, false];
      setBed(0, 'pumpkin', 1, 80); setBed(1, 'wheat', 1, 76);
      setBed(2, 'pumpkin', 1, 82); setBed(3, 'wheat', 0.8, 74);
      setBed(4, 'wheat', 1, 78); setBed(5, 'pumpkin', 0.8, 80);
      setBed(6, 'star', 1, 84); setBed(7, 'pumpkin', 1, 79);
      setBed(8, 'wheat', 0.55, 72); setBed(9, 'pea', 0.3, 70);
      setBed(10, 'pumpkin', 0.55, 77); setBed(11, 'wheat', 1, 81);
      G.harvest = { pumpkin: 5, wheat: 6, pepper: 2, star: 3 };
      G.seeds = { pumpkin: 2, wheat: 4, pea: 3, star: 1 };
      G.gardener.x = 610; G.gardener.y = 430;
    } else if (n === 4) {
      G.season = 3; G.day = 6; G.weather = 'snow'; G.forecast = 'sunny';
      G.dusk = true; G.coins = 158; G.water = 5;
      G.decor.beehive = false;
      G.sprinklers = [false, true, false];
      setBed(0, 'pea', 1, 86); setBed(1, 'pea', 0.55, 82);
      setBed(2, 'star', 0.8, 84); setBed(3, 'pea', 0.3, 80);
      setBed(4, 'pea', 0.8, 85); setBed(5, 'lettuce', 0.3, 78);
      setBed(6, 'pea', 1, 88); setBed(7, 'star', 0.55, 83);
      setBed(8, 'pea', 0.08, 90); setBed(9, 'pea', 0.8, 84);
      setBed(10, null, 0, 76); setBed(11, 'pea', 0.55, 82);
      G.harvest = { pea: 3, star: 1 };
      G.seeds = { pea: 4, star: 2, lettuce: 1 };
      G.gardener.x = 400; G.gardener.y = 470;
    }
    G.gardener.tx = G.gardener.x; G.gardener.ty = G.gardener.y;
  }
  function poseDemo() {
    G.coins = 96; G.day = 3; G.weather = 'sunny'; G.forecast = 'rain';
    G.decor = { lanterns: true, beehive: true };
    G.sprinklers = [true, false, false];
    setBed(0, 'sunberry', 1, 84); setBed(1, 'lettuce', 0.55, 72);
    setBed(2, 'star', 0.3, 78); setBed(3, null, 0, 60);
    setBed(4, 'sunberry', 0.8, 80); setBed(5, 'lettuce', 0.08, 90);
    setBed(6, null, 0, 55); setBed(7, 'pepper', 0.3, 70);
    G.beds[8].hoed = false; G.beds[9].hoed = false; G.beds[10].hoed = false; G.beds[11].hoed = false;
    G.harvest = { lettuce: 1 };
  }

  /* ---------- main loop ---------- */
  function frame(t) {
    var g = G.gardener;
    if (g.moving) {
      var dx = g.tx - g.x, dy = g.ty - g.y;
      var dist = Math.hypot(dx, dy);
      if (dist < 4) {
        g.moving = false;
        if (g.pending === 'refill') {
          G.water = G.waterMax;
          sfx.water();
          floater(772, 320, 'Can refilled!', '#2b6ea8');
          refresh();
        } else if (typeof g.pending === 'number') {
          applyTool(g.pending);
        }
        g.pending = null;
      } else {
        g.x += (dx / dist) * 3.4;
        g.y += (dy / dist) * 3.4;
      }
    }
    if (g.toolFx > 0) g.toolFx--;
    if (G.sprinklerFx > 0) G.sprinklerFx--;
    updateParticles();
    SG.drawBackground(ctx, G, t);
    SG.drawBeds(ctx, G, t);
    SG.drawForeground(ctx, G, t);
    if (!window.__ready) window.__ready = true;
    requestAnimationFrame(frame);
  }

  seedQuests();
  SG.buildUI(actions);
  if (sceneNo >= 1 && sceneNo <= 4) poseScene(sceneNo);
  else if (demo) poseDemo();
  refresh();
  requestAnimationFrame(frame);
})();
