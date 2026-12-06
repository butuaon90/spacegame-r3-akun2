// WHISPER ORBIT — final: kapal (fisika thrust/drift, bahan bakar,
// lambung kapal, docking, dan status menang/kalah).
const WO4 = window.WO || (window.WO = {});
WO4.ship = {
  makeShip: function (cfg) {
    return {
      x: 300, y: 900, vx: 0, vy: 0, angle: -Math.PI / 2,
      fuel: cfg.fuelMax, hull: cfg.hullMax,
      thrusting: false, turning: 0, scrambled: false,
      docked: false, dockTimer: 0,
      trail: []
    };
  },
  distance: function (ax, ay, bx, by) {
    return Math.hypot(ax - bx, ay - by);
  },
  updateShip: function (ship, cfg, input, dt, inStorm) {
    if (input.left) ship.angle -= cfg.shipTurn * dt;
    if (input.right) ship.angle += cfg.shipTurn * dt;
    let thrust = input.thrust;
    if (inStorm && thrust) {
      // Badai mengacak arah dorong: kadang berbalik, kadang menyamping.
      ship.scrambled = true;
      const scramble = Math.sin(Date.now() / 300) > 0 ? 1 : -1;
      const a = ship.angle + (scramble > 0 ? 0 : Math.PI * 0.5);
      ship.vx += Math.cos(a) * cfg.shipThrust * dt * 0.7;
      ship.vy += Math.sin(a) * cfg.shipThrust * dt * 0.7;
    } else if (thrust) {
      ship.scrambled = false;
      ship.vx += Math.cos(ship.angle) * cfg.shipThrust * dt;
      ship.vy += Math.sin(ship.angle) * cfg.shipThrust * dt;
      ship.fuel = Math.max(0, ship.fuel - cfg.fuelThrustDrain * dt);
    } else {
      ship.scrambled = false;
      ship.fuel = Math.max(0, ship.fuel - cfg.fuelIdleDrain * dt);
    }
    const drag = Math.exp(-cfg.shipDrag * dt);
    ship.vx *= drag;
    ship.vy *= drag;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > cfg.shipMaxSpeed) {
      ship.vx = (ship.vx / speed) * cfg.shipMaxSpeed;
      ship.vy = (ship.vy / speed) * cfg.shipMaxSpeed;
    }
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(20, Math.min(cfg.worldWidth - 20, ship.x));
    ship.y = Math.max(20, Math.min(cfg.worldHeight - 20, ship.y));
    ship.thrusting = !!thrust;
    ship.trail.push({ x: ship.x, y: ship.y, life: 0.5 });
    if (ship.trail.length > 26) ship.trail.shift();
    ship.trail.forEach(function (t) { t.life -= dt; });
    ship.trail = ship.trail.filter(function (t) { return t.life > 0; });
  },
  nearestStorm: function (ship, world) {
    let best = null;
    let bestD = Infinity;
    world.storms.forEach(function (s) {
      const d = WO.ship.distance(ship.x, ship.y, s.x, s.y) - s.radius;
      if (d < bestD) { bestD = d; best = s; }
    });
    return { storm: best, edgeDistance: bestD };
  },
  insideStorm: function (ship, world) {
    return world.storms.some(function (s) {
      return WO.ship.distance(ship.x, ship.y, s.x, s.y) < s.radius;
    });
  }
};
