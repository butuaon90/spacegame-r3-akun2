// WHISPER ORBIT — final: pembangunan dunia (sistem bintang, planet,
// sumber sinyal, stasiun, badai, dan lapisan bintang latar).
const WO3 = window.WO || (window.WO = {});
WO3.world = {
  buildWorld: function (cfg) {
    const rand = WO.rng.mulberry32(cfg.seed);
    const systems = [
      { name: 'Caelum', x: 520, y: 480, starColor: '#ffd977', starRadius: 34 },
      { name: 'Veyra', x: 1120, y: 360, starColor: '#9fd0ff', starRadius: 28 },
      { name: 'Ostran', x: 1720, y: 560, starColor: '#ffb08a', starRadius: 40 },
      { name: 'Pell', x: 2120, y: 1180, starColor: '#ffe9b0', starRadius: 30 },
      { name: 'Nyx Veil', x: 1480, y: 1450, starColor: '#c9a8ff', starRadius: 36 }
    ];
    const glyphNames = ['First Humm', 'Glass Choir', 'Slow Bell', 'Twin Static', 'Long Winter', 'Heart Verse'];
    const sources = systems.map(function (s, i) {
      const ang = WO.rng.range(rand, 0, Math.PI * 2);
      const dist = WO.rng.range(rand, 150, 210);
      return {
        id: i,
        name: glyphNames[i],
        system: s.name,
        x: s.x + Math.cos(ang) * dist,
        y: s.y + Math.sin(ang) * dist,
        decoded: false,
        revealed: i === 0,
        quietUntil: 0,
        pulse: WO.rng.range(rand, 0, Math.PI * 2)
      };
    });
    const planets = [];
    systems.forEach(function (s, si) {
      const count = si === 2 ? 2 : 1;
      for (let k = 0; k < count; k++) {
        const ang = WO.rng.range(rand, 0, Math.PI * 2);
        const dist = WO.rng.range(rand, 90, 130);
        planets.push({
          name: s.name + ' ' + ['I', 'II'][k],
          x: s.x + Math.cos(ang) * dist,
          y: s.y + Math.sin(ang) * dist,
          radius: WO.rng.range(rand, 16, 26),
          color: WO.rng.pick(rand, ['#7fa8d8', '#c98a5e', '#8ac9a0', '#b08ac9', '#d8c07f']),
          scanned: false,
          band: WO.rng.range(rand, 0, Math.PI)
        });
      }
    });
    const stations = [
      { name: 'Home Anchorage', x: 300, y: 900, home: true },
      { name: 'Outpost Kite', x: 900, y: 1330, home: false },
      { name: 'Outpost Lantern', x: 1960, y: 380, home: false }
    ];
    const storms = [];
    for (let i = 0; i < cfg.stormCount; i++) {
      storms.push({
        x: WO.rng.range(rand, 500, 2100),
        y: WO.rng.range(rand, 400, 1400),
        vx: WO.rng.range(rand, -cfg.stormSpeed, cfg.stormSpeed),
        vy: WO.rng.range(rand, -cfg.stormSpeed, cfg.stormSpeed),
        radius: cfg.stormRadius + WO.rng.range(rand, -20, 30),
        seed: WO.rng.range(rand, 0, Math.PI * 2)
      });
    }
    const starLayers = [0.15, 0.35, 0.6].map(function (par, li) {
      const stars = [];
      const n = [90, 70, 50][li];
      for (let i = 0; i < n; i++) {
        stars.push({
          x: rand() * cfg.worldWidth,
          y: rand() * cfg.worldHeight,
          r: WO.rng.range(rand, 0.6, 1.6 + li * 0.5),
          tw: WO.rng.range(rand, 0, Math.PI * 2)
        });
      }
      return { parallax: par, stars: stars };
    });
    const nebulae = [];
    for (let i = 0; i < 7; i++) {
      nebulae.push({
        x: rand() * cfg.worldWidth,
        y: rand() * cfg.worldHeight,
        r: WO.rng.range(rand, 180, 380),
        color: WO.rng.pick(rand, [cfg.colors.nebulaA, cfg.colors.nebulaB, cfg.colors.nebulaC])
      });
    }
    return {
      systems: systems,
      sources: sources,
      planets: planets,
      stations: stations,
      storms: storms,
      starLayers: starLayers,
      nebulae: nebulae,
      beacon: { name: 'Heart Beacon', x: 2360, y: 880, active: false }
    };
  },
  updateStorms: function (world, cfg, dt, time) {
    world.storms.forEach(function (s) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 150 || s.x > cfg.worldWidth - 150) s.vx *= -1;
      if (s.y < 150 || s.y > cfg.worldHeight - 150) s.vy *= -1;
      s.seed += dt;
    });
    world.sources.forEach(function (src) { src.pulse += dt * 1.6; });
  }
};
