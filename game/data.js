/* Sunpatch Garden Deluxe — static game data: crops, seasons, weather, quests, decor. */
(function () {
  'use strict';
  var SG = window.SG = window.SG || {};

  SG.SEASONS = [
    { id: 'spring', name: 'Spring', sky: '#a8d8f0', grass: '#8fce6e', tree: '#f4a7c3', dry: 32 },
    { id: 'summer', name: 'Summer', sky: '#8ecdf5', grass: '#7cc45e', tree: '#3e9e4f', dry: 46 },
    { id: 'autumn', name: 'Autumn', sky: '#b8d4e8', grass: '#a8b95e', tree: '#e07a2f', dry: 34 },
    { id: 'winter', name: 'Winter', sky: '#c3d9ec', grass: '#dfe9e4', tree: '#eef4f2', dry: 18 }
  ];
  SG.DAYS_PER_SEASON = 7;

  /* weather: id -> label, market price factor, moisture added at dawn */
  SG.WEATHER = {
    sunny:  { label: 'Sunny',  price: 1.10, soak: 0 },
    cloudy: { label: 'Cloudy', price: 1.00, soak: 6 },
    rain:   { label: 'Rain',   price: 0.95, soak: 45 },
    snow:   { label: 'Snow',   price: 1.05, soak: 16 }
  };
  SG.WEATHER_TABLE = {
    spring: [['sunny', 45], ['cloudy', 25], ['rain', 30]],
    summer: [['sunny', 60], ['cloudy', 15], ['rain', 25]],
    autumn: [['sunny', 35], ['cloudy', 35], ['rain', 30]],
    winter: [['sunny', 30], ['cloudy', 30], ['snow', 40]]
  };

  /* Eight crops. fav = favourite season id (sell bonus + star), days = growth days to ripe. */
  SG.CROPS = [
    { id: 'sunberry', name: 'Sunberry',     seed: 4, sell: 12, days: 3, fav: 'spring', leaf: '#3e9e4f', fruit: '#e23b3b', kind: 'berry' },
    { id: 'lettuce',  name: 'Cloud Lettuce', seed: 3, sell: 9,  days: 2, fav: 'spring', leaf: '#7ed957', fruit: '#b7e4a8', kind: 'leafy' },
    { id: 'pepper',   name: 'Ember Pepper',  seed: 6, sell: 20, days: 4, fav: 'summer', leaf: '#2f7d3a', fruit: '#e07a2f', kind: 'pepper' },
    { id: 'melon',    name: 'Moonmelon',     seed: 8, sell: 28, days: 5, fav: 'summer', leaf: '#4c9e57', fruit: '#9fd66e', kind: 'melon' },
    { id: 'pumpkin',  name: 'Pumpkin',       seed: 7, sell: 26, days: 5, fav: 'autumn', leaf: '#5a8f3e', fruit: '#ef7d1a', kind: 'pumpkin' },
    { id: 'wheat',    name: 'Golden Wheat',  seed: 4, sell: 13, days: 3, fav: 'autumn', leaf: '#a8b95e', fruit: '#e8b93b', kind: 'wheat' },
    { id: 'pea',      name: 'Frost Pea',     seed: 5, sell: 16, days: 3, fav: 'winter', leaf: '#5fae7a', fruit: '#8fd6a0', kind: 'pea' },
    { id: 'star',     name: 'Starflower',    seed: 6, sell: 22, days: 4, fav: 'any',    leaf: '#4c9e57', fruit: '#ffd93b', kind: 'flower' }
  ];
  SG.cropById = function (id) {
    for (var i = 0; i < SG.CROPS.length; i++) if (SG.CROPS[i].id === id) return SG.CROPS[i];
    return null;
  };

  /* Decorations: bought once, placed at fixed garden slots, each with a visible bonus. */
  SG.DECOR = [
    { id: 'lanterns', name: 'String Lanterns', cost: 25, bonus: 'Warm glow at dusk; +1 coin per sale' },
    { id: 'scarecrow', name: 'Scarecrow', cost: 30, bonus: 'Crows stay away; crops grow steadier' },
    { id: 'beehive', name: 'Beehive', cost: 45, bonus: 'Bees pollinate: bonus growth chance' },
    { id: 'pond', name: 'Lily Pond', cost: 50, bonus: 'Fish and calm water; can refills faster' },
    { id: 'windmill', name: 'Windmill', cost: 60, bonus: 'Spinning sails; +2 coins per sale' },
    { id: 'bunting', name: 'Festival Bunting', cost: 20, bonus: 'Flags for every celebration day' }
  ];
  SG.SPRINKLER_COST = 35;

  /* Quest pool. kind drives progress counting in main.js. */
  SG.QUEST_POOL = [
    { kind: 'harvest', n: 4, reward: 18, text: 'Harvest 4 crops' },
    { kind: 'harvest', n: 8, reward: 34, text: 'Harvest 8 crops' },
    { kind: 'earn', n: 60, reward: 20, text: 'Earn 60 coins from sales' },
    { kind: 'earn', n: 120, reward: 40, text: 'Earn 120 coins from sales' },
    { kind: 'water', n: 6, reward: 14, text: 'Water 6 beds' },
    { kind: 'water', n: 12, reward: 26, text: 'Water 12 beds' },
    { kind: 'plant', n: 5, reward: 14, text: 'Plant 5 seeds' },
    { kind: 'sell', n: 6, reward: 22, text: 'Sell 6 harvest items' },
    { kind: 'season', n: 3, reward: 24, text: 'Harvest 3 in-season crops' }
  ];

  SG.STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'];

  /* Small seeded RNG so posed demo scenes render the same every load. */
  SG.makeRng = function (seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };
  SG.pickWeather = function (seasonId, rnd) {
    var table = SG.WEATHER_TABLE[seasonId];
    var total = 0, i;
    for (i = 0; i < table.length; i++) total += table[i][1];
    var roll = rnd() * total;
    for (i = 0; i < table.length; i++) {
      roll -= table[i][1];
      if (roll <= 0) return table[i][0];
    }
    return table[0][0];
  };
})();
