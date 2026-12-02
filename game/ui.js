/* Sunpatch Garden Deluxe — DOM top bar and side panel (tools, seeds, harvest, quests, decor). */
(function () {
  'use strict';
  var SG = window.SG;
  var A = null; /* actions supplied by main.js */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, cls, fn, disabled) {
    var b = el('button', cls, text);
    b.disabled = !!disabled;
    b.addEventListener('click', fn);
    return b;
  }

  SG.sellPrice = function (G, crop) {
    var season = SG.SEASONS[G.season];
    var price = crop.sell * SG.WEATHER[G.weather].price;
    var inSeason = crop.fav === 'any' || crop.fav === season.id;
    if (inSeason) price *= 1.5;
    price += (G.decor.lanterns ? 1 : 0) + (G.decor.windmill ? 2 : 0);
    return Math.max(1, Math.round(price));
  };
  SG.inSeason = function (G, crop) {
    return crop.fav === 'any' || crop.fav === SG.SEASONS[G.season].id;
  };

  SG.buildUI = function (actions) {
    A = actions;
    var top = document.getElementById('topbar');
    top.innerHTML = '';
    var title = el('div', 'title');
    title.appendChild(document.createTextNode('Sunpatch Garden Deluxe'));
    title.appendChild(el('small', null, 'Seasons · Bees · Festival'));
    top.appendChild(title);
    top.appendChild(el('span', 'pill', ''));
    top.lastChild.id = 'coins-pill';
    top.appendChild(el('span', 'pill', ''));
    top.lastChild.id = 'water-pill';
    var cal = el('div', 'cal');
    cal.id = 'calendar';
    top.appendChild(cal);
    document.getElementById('panel').innerHTML = '';
  };

  function renderTop(G) {
    var season = SG.SEASONS[G.season];
    document.getElementById('coins-pill').textContent = 'Coins: ' + G.coins;
    document.getElementById('water-pill').textContent =
      'Watering can: ' + G.water + ' / ' + G.waterMax;
    var cal = document.getElementById('calendar');
    cal.innerHTML = '';
    cal.appendChild(el('span', 'season', season.name + ' · Day ' + G.day + ' of ' + SG.DAYS_PER_SEASON));
    var pips = el('span', 'pips');
    for (var i = 1; i <= SG.DAYS_PER_SEASON; i++) {
      var pip = el('span', 'pip' + (i < G.day ? ' done' : i === G.day ? ' today' : ''));
      pips.appendChild(pip);
    }
    cal.appendChild(pips);
    cal.appendChild(el('span', 'wx',
      'Today: ' + SG.WEATHER[G.weather].label + ' · Tomorrow: ' + SG.WEATHER[G.forecast].label));
  }

  function card(title) {
    var c = el('div', 'card');
    c.appendChild(el('h3', null, title));
    return c;
  }

  SG.refreshUI = function (G) {
    renderTop(G);
    var panel = document.getElementById('panel');
    panel.innerHTML = '';
    var i, crop, row;

    if (G.festival) {
      panel.appendChild(el('div', null, 'Bloom Festival today — sales earn bonus coins!')).id = 'festival-banner';
    }

    /* Tools */
    var tools = card('Tools (keys 1-3)');
    var grid = el('div', 'tools');
    grid.appendChild(btn('Hoe [1]', G.tool === 'hoe' ? 'sel' : '', function () { A.tool('hoe'); }));
    grid.appendChild(btn('Watering Can [2]', G.tool === 'can' ? 'sel' : '', function () { A.tool('can'); }));
    grid.appendChild(btn('Basket [3]', G.tool === 'basket' ? 'sel' : '', function () { A.tool('basket'); }));
    grid.appendChild(btn('Plant Seeds [4]', G.tool === 'seed' ? 'sel' : '', function () { A.tool('seed'); }));
    tools.appendChild(grid);
    row = el('div', 'row');
    row.appendChild(el('span', 'name', 'Can water'));
    var meter = el('div', 'meter');
    var fill = el('div');
    fill.style.width = Math.round((G.water / G.waterMax) * 100) + '%';
    meter.appendChild(fill);
    row.appendChild(meter);
    row.appendChild(el('span', null, G.water + '/' + G.waterMax));
    tools.appendChild(row);
    tools.appendChild(el('div', 'sub', 'Click the well in the garden to refill the can.'));
    panel.appendChild(tools);

    /* Seeds */
    var seeds = card('Seeds — buy, then Plant');
    for (i = 0; i < SG.CROPS.length; i++) {
      crop = SG.CROPS[i];
      (function (c) {
        row = el('div', 'row');
        var left = el('span', 'grow');
        var star = SG.inSeason(G, c) ? ' ★' : '';
        left.appendChild(el('span', 'name', c.name + star));
        left.appendChild(el('div', 'sub',
          c.days + ' days · sells ' + SG.sellPrice(G, c) + 'c' + (star ? ' (in season!)' : '') + ' · have ' + (G.seeds[c.id] || 0)));
        row.appendChild(left);
        row.appendChild(btn('Buy ' + c.seed + 'c', '', function () { A.buySeed(c.id); }, G.coins < c.seed));
        row.appendChild(btn('Plant', G.tool === 'seed' && G.selectedSeed === c.id ? 'sel' : '',
          function () { A.selectSeed(c.id); }, !(G.seeds[c.id] > 0)));
        seeds.appendChild(row);
      })(crop);
    }
    panel.appendChild(seeds);

    /* Harvest */
    var harv = card('Harvest — sell for coins');
    var anyHarvest = false;
    for (i = 0; i < SG.CROPS.length; i++) {
      crop = SG.CROPS[i];
      if (!(G.harvest[crop.id] > 0)) continue;
      anyHarvest = true;
      (function (c) {
        row = el('div', 'row');
        var left = el('span', 'grow');
        left.appendChild(el('span', 'name', c.name + ' × ' + G.harvest[c.id]));
        left.appendChild(el('div', 'sub', SG.sellPrice(G, c) + ' coins each today'));
        row.appendChild(left);
        row.appendChild(btn('Sell 1', 'sell', function () { A.sell(c.id, 1); }));
        row.appendChild(btn('Sell all', 'sell', function () { A.sell(c.id, G.harvest[c.id]); }));
        harv.appendChild(row);
      })(crop);
    }
    if (!anyHarvest) harv.appendChild(el('div', 'sub', 'Nothing harvested yet. Ripe crops glow gold — click them with the Basket.'));
    panel.appendChild(harv);

    /* Quests */
    var quests = card('Quests — finish 3 for the Bloom Festival');
    for (i = 0; i < G.quests.length; i++) {
      (function (q) {
        var box = el('div', 'quest');
        box.appendChild(el('div', 'qtext', q.text + '  (' + Math.min(q.progress, q.n) + '/' + q.n + ')'));
        var m = el('div', 'meter quest');
        var f = el('div');
        f.style.width = Math.round(Math.min(1, q.progress / q.n) * 100) + '%';
        m.appendChild(f);
        box.appendChild(m);
        box.appendChild(el('div', 'qrew', 'Reward: ' + q.reward + ' coins'));
        quests.appendChild(box);
      })(G.quests[i]);
    }
    quests.appendChild(el('div', 'sub', 'Quests completed: ' + G.questsDone + ' · Festival goal: 3'));
    panel.appendChild(quests);

    /* Decorations + sprinklers */
    var decor = card('Garden upgrades');
    for (i = 0; i < SG.DECOR.length; i++) {
      (function (d) {
        row = el('div', 'row');
        var left = el('span', 'grow');
        left.appendChild(el('span', 'name', d.name));
        left.appendChild(el('div', 'sub', d.bonus));
        row.appendChild(left);
        if (G.decor[d.id]) row.appendChild(el('span', 'owned', 'Placed ✓'));
        else row.appendChild(btn('Buy ' + d.cost + 'c', '', function () { A.buyDecor(d.id); }, G.coins < d.cost));
        decor.appendChild(row);
      })(SG.DECOR[i]);
    }
    for (i = 0; i < 3; i++) {
      (function (r) {
        row = el('div', 'row');
        var left = el('span', 'grow');
        left.appendChild(el('span', 'name', 'Sprinkler — row ' + (r + 1)));
        left.appendChild(el('div', 'sub', 'Auto-waters this row every morning'));
        row.appendChild(left);
        if (G.sprinklers[r]) row.appendChild(el('span', 'owned', 'Installed ✓'));
        else row.appendChild(btn('Buy ' + SG.SPRINKLER_COST + 'c', '', function () { A.buySprinkler(r); }, G.coins < SG.SPRINKLER_COST));
        decor.appendChild(row);
      })(i);
    }
    panel.appendChild(decor);

    /* Day controls */
    var dayCard = card('Day');
    dayCard.appendChild(btn('Sleep — end the day [Enter]', 'big', function () { A.sleep(); }));
    row = el('div', 'row');
    row.appendChild(btn('How to play', '', function () { A.help(); }));
    row.appendChild(btn(G.muted ? 'Sound: off' : 'Sound: on', '', function () { A.mute(); }));
    dayCard.appendChild(row);
    panel.appendChild(dayCard);
  };

  SG.showHelp = function (show) {
    var h = document.getElementById('help');
    h.hidden = !show;
    if (!show) return;
    h.innerHTML = '';
    var box = el('div', 'box');
    box.appendChild(el('h2', null, 'How to play Sunpatch Garden Deluxe'));
    var lines = [
      '1. Hoe a grassy bed to open the soil. 2. Plant a seed. 3. Water it (refill the can at the well). 4. Sleep — watered crops grow one stage a day: Seed, Sprout, Leafy, Budding, Ripe. 5. Harvest glowing ripe crops with the Basket and sell them for coins.',
      'Seasons last 7 days: Spring, Summer, Autumn, Winter. Each crop has a favourite season — in-season harvests sell for 50% more (look for the star). Rain soaks every bed; summer soil dries fastest.',
      'Finish quests to earn coins. Complete 3 quests and the Bloom Festival begins: bunting, petals and bonus coins on every sale that day.',
      'Upgrades: sprinklers water a whole row each morning, bees pollinate for bonus growth, lanterns and the windmill raise sale prices, and the pond refills your can faster.',
      'Controls: click beds to work them, click the well to refill. Keys: 1 Hoe, 2 Can, 3 Basket, 4 Plant, Space work nearest bed, Enter sleep.'
    ];
    for (var i = 0; i < lines.length; i++) box.appendChild(el('p', null, lines[i]));
    box.appendChild(btn('Back to the garden', 'big', function () { SG.showHelp(false); }));
    h.appendChild(box);
    h.addEventListener('click', function (ev) { if (ev.target === h) SG.showHelp(false); });
  };
})();
