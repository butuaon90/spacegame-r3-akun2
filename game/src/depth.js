// WHISPER ORBIT — final (varian 3D-D "Route Depth"): lapisan depth visual
// — garis rute marching-ants ke objektif, pita nebula dalam, pita jejak
// kapal, shockwave saat decoding, dan rim cahaya planet. Hanya visual.
const WO12 = window.WO || (window.WO = {});
WO12.depth = {
  drawDepth: function (ctx, cfg, state, time) {
    const cam = state.cam;
    // Pita nebula dalam: dua gumpalan warna sangat lembut di parallax jauh.
    const bands = [
      { x: 700, y: 500, r: 420, color: 'rgba(80,50,160,0.10)' },
      { x: 1900, y: 1200, r: 460, color: 'rgba(20,100,130,0.10)' }
    ];
    bands.forEach(function (b) {
      const sx = b.x - cam.x * 0.08;
      const sy = b.y - cam.y * 0.08;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, b.r);
      g.addColorStop(0, b.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    // Garis rute ke target aktif: titik-titik marching-ants.
    const target = WO.depth.currentTarget(state);
    if (target && state.mode === 'play') {
      const sx = state.ship.x - cam.x;
      const sy = state.ship.y - cam.y;
      const tx = target.x - cam.x;
      const ty = target.y - cam.y;
      ctx.strokeStyle = 'rgba(255,217,119,0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 10]);
      ctx.lineDashOffset = -time * 26;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,217,119,0.9)';
      ctx.beginPath();
      ctx.arc(tx, ty, 12 + 2 * Math.sin(time * 3), 0, Math.PI * 2);
      ctx.stroke();
    }
    // Pita jejak kapal: garis halus menyambung jejak.
    const ship = state.ship;
    if (ship.trail.length > 1) {
      ctx.strokeStyle = 'rgba(127,212,255,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ship.trail.forEach(function (t, i) {
        const px = t.x - cam.x;
        const py = t.y - cam.y;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.lineTo(ship.x - cam.x, ship.y - cam.y);
      ctx.stroke();
    }
    // Shockwave saat decoding: cincin mengembang dari sumber.
    const d = state.decoder;
    if (d.active && d.source) {
      const sx = d.source.x - cam.x;
      const sy = d.source.y - cam.y;
      for (let ring = 0; ring < 2; ring++) {
        const phase = ((time * 0.7 + ring * 0.5) % 1);
        ctx.globalAlpha = (1 - phase) * 0.5;
        ctx.strokeStyle = cfg.colors.signalRing;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 24 + phase * 120, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // Rim cahaya planet: sabit terang di satu sisi.
    state.world.planets.forEach(function (p) {
      const sx = p.x - cam.x;
      const sy = p.y - cam.y;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, p.radius + 1.5, -0.6, 1.1);
      ctx.stroke();
    });
  },
  currentTarget: function (state) {
    const ship = state.ship;
    let best = null;
    let bestD = Infinity;
    state.world.sources.forEach(function (s) {
      if (!s.revealed || s.decoded) return;
      const d = WO.ship.distance(ship.x, ship.y, s.x, s.y);
      if (d < bestD) { bestD = d; best = s; }
    });
    if (best) return best;
    if (state.fragments >= WO.config.fragmentCount) return state.world.beacon;
    return null;
  }
};
