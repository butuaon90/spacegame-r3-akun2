// WHISPER ORBIT — final: render kanvas (angkasa, planet, kapal, HUD,
// minimap, dan log penemuan). Revisi: panel log lebih terang, teks
// objektif + hint di atas pil gelap agar kebaca di contact sheet.
const WO8 = window.WO || (window.WO = {});
WO8.render = {
  drawPill: function (ctx, text, cx, cy, font, fg) {
    ctx.font = font;
    const w = ctx.measureText(text).width + 28;
    ctx.fillStyle = 'rgba(4, 7, 16, 0.72)';
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 15, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(text, cx, cy + 3);
  },
  drawBackground: function (ctx, cfg, world, cam, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, cfg.canvasHeight);
    grad.addColorStop(0, cfg.colors.spaceTop);
    grad.addColorStop(1, cfg.colors.spaceBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cfg.canvasWidth, cfg.canvasHeight);
    world.nebulae.forEach(function (n) {
      const sx = n.x - cam.x;
      const sy = n.y - cam.y;
      if (sx < -n.r || sx > cfg.canvasWidth + n.r || sy < -n.r || sy > cfg.canvasHeight + n.r) return;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
      g.addColorStop(0, n.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, n.r, 0, Math.PI * 2);
      ctx.fill();
    });
    world.starLayers.forEach(function (layer) {
      layer.stars.forEach(function (s) {
        const sx = (s.x - cam.x * layer.parallax) % cfg.worldWidth;
        const sy = (s.y - cam.y * layer.parallax) % cfg.worldHeight;
        const px = sx < 0 ? sx + cfg.worldWidth : sx;
        const py = sy < 0 ? sy + cfg.worldHeight : sy;
        const tw = 0.55 + 0.45 * Math.sin(time * 1.4 + s.tw);
        ctx.globalAlpha = tw;
        ctx.fillStyle = '#cdd8ff';
        ctx.beginPath();
        ctx.arc(px % cfg.canvasWidth, py % cfg.canvasHeight, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    });
  },
  drawWorld: function (ctx, cfg, world, cam, ship, time) {
    const toX = function (x) { return x - cam.x; };
    const toY = function (y) { return y - cam.y; };
    world.systems.forEach(function (s) {
      const sx = toX(s.x);
      const sy = toY(s.y);
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.starRadius * 3.2);
      glow.addColorStop(0, s.starColor);
      glow.addColorStop(0.25, s.starColor + '55');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, s.starRadius * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.starColor;
      ctx.beginPath();
      ctx.arc(sx, sy, s.starRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cfg.colors.hudText;
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.name.toUpperCase(), sx, sy + s.starRadius + 18);
    });
    world.planets.forEach(function (p) {
      const sx = toX(p.x);
      const sy = toY(p.y);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sx, sy, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(sx - p.radius * 0.3, sy - p.radius * 0.35, p.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
      if (p.scanned) {
        ctx.strokeStyle = cfg.colors.good;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, p.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = cfg.colors.hudDim;
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.name, sx, sy + p.radius + 14);
    });
    world.stations.forEach(function (st) {
      const sx = toX(st.x);
      const sy = toY(st.y);
      ctx.strokeStyle = '#9fd0ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 18, sy - 10, 36, 20);
      ctx.fillStyle = '#9fd0ff';
      ctx.fillRect(sx - 4, sy - 16, 8, 6);
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.name, sx, sy + 28);
    });
    world.sources.forEach(function (src) {
      if (!src.revealed) return;
      const sx = toX(src.x);
      const sy = toY(src.y);
      const pulse = 1 + 0.18 * Math.sin(src.pulse);
      ctx.strokeStyle = src.decoded ? cfg.colors.good : cfg.colors.signalRing;
      ctx.lineWidth = 2;
      for (let ring = 0; ring < 3; ring++) {
        ctx.globalAlpha = 0.7 - ring * 0.2;
        ctx.beginPath();
        ctx.arc(sx, sy, (14 + ring * 9) * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = src.decoded ? cfg.colors.good : '#eafff0';
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cfg.colors.hudText;
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(src.decoded ? '✓ ' + src.name : '♪ ' + src.name, sx, sy - 34);
    });
    const b = world.beacon;
    const bx = toX(b.x);
    const by = toY(b.y);
    ctx.strokeStyle = b.active ? cfg.colors.gold : 'rgba(200,180,120,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = b.active ? cfg.colors.gold : 'rgba(200,180,120,0.5)';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('◈', bx, by + 5);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(b.active ? b.name + ' — ACTIVE' : b.name + ' — LOCKED', bx, by + 40);
    world.storms.forEach(function (s) {
      const sx = toX(s.x);
      const sy = toY(s.y);
      ctx.fillStyle = cfg.colors.stormFill;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cfg.colors.stormEdge;
      ctx.setLineDash([8, 7]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cfg.colors.danger;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ SIGNAL STORM', sx, sy);
    });
  },
  drawShip: function (ctx, cfg, ship, cam) {
    const sx = ship.x - cam.x;
    const sy = ship.y - cam.y;
    ship.trail.forEach(function (t) {
      ctx.globalAlpha = Math.max(0, t.life) * 0.5;
      ctx.fillStyle = cfg.colors.thrustFlame;
      ctx.beginPath();
      ctx.arc(t.x - cam.x, t.y - cam.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ship.angle + Math.PI / 2);
    if (ship.thrusting) {
      ctx.fillStyle = cfg.colors.thrustFlame;
      ctx.beginPath();
      ctx.moveTo(-5, 12);
      ctx.lineTo(0, 26 + Math.random() * 8);
      ctx.lineTo(5, 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = cfg.colors.shipBody;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(9, 10);
    ctx.lineTo(4, 8);
    ctx.lineTo(-4, 8);
    ctx.lineTo(-9, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = cfg.colors.shipAccent;
    ctx.beginPath();
    ctx.arc(0, -4, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-9, 10);
    ctx.lineTo(-14, 14);
    ctx.moveTo(9, 10);
    ctx.lineTo(14, 14);
    ctx.stroke();
    ctx.restore();
  },
  drawHud: function (ctx, cfg, state) {
    const ship = state.ship;
    ctx.fillStyle = cfg.colors.hudPanel;
    ctx.fillRect(14, 14, 250, 86);
    ctx.strokeStyle = cfg.colors.hudLine;
    ctx.strokeRect(14, 14, 250, 86);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = cfg.colors.hudText;
    ctx.textAlign = 'left';
    ctx.fillText('RSV AURIC LISTENER', 26, 34);
    WO.render.drawBar(ctx, 26, 44, 226, 10, ship.fuel / cfg.fuelMax, '#ffb454', 'FUEL');
    WO.render.drawBar(ctx, 26, 60, 226, 10, ship.hull / cfg.hullMax, '#7dffa8', 'HULL');
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = cfg.colors.hudDim;
    ctx.fillText('FUEL ' + Math.round(ship.fuel) + '  ·  HULL ' + Math.round(ship.hull), 26, 88);
    ctx.fillStyle = cfg.colors.hudPanel;
    ctx.fillRect(14, 108, 250, 34);
    ctx.strokeStyle = cfg.colors.hudLine;
    ctx.strokeRect(14, 108, 250, 34);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = cfg.colors.gold;
    ctx.fillText('FRAGMENTS  ' + state.fragments + ' / ' + cfg.fragmentCount, 26, 129);
    for (let i = 0; i < cfg.fragmentCount; i++) {
      ctx.fillStyle = i < state.fragments ? cfg.colors.gold : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(196 + i * 11, 125, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    WO.render.drawLog(ctx, cfg, state);
    WO.render.drawMinimap(ctx, cfg, state);
    WO.render.drawPill(ctx, state.objective, cfg.canvasWidth / 2, 28, 'bold 14px system-ui, sans-serif', '#ffffff');
    if (state.stormWarning) {
      WO.render.drawPill(ctx, '⚠ SIGNAL STORM AHEAD — ' + Math.round(state.stormWarning) + 'm', cfg.canvasWidth / 2, 56, 'bold 13px system-ui, sans-serif', cfg.colors.danger);
    }
    if (state.hint) {
      WO.render.drawPill(ctx, state.hint, cfg.canvasWidth / 2, cfg.canvasHeight - 16, '13px system-ui, sans-serif', '#ffffff');
    }
  },
  drawBar: function (ctx, x, y, w, h, frac, color, label) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  },
  drawLog: function (ctx, cfg, state) {
    const x = 14;
    const y = cfg.canvasHeight - 118;
    ctx.fillStyle = 'rgba(10, 16, 34, 0.90)';
    ctx.fillRect(x, y, 470, 104);
    ctx.strokeStyle = 'rgba(170, 200, 255, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 470, 104);
    ctx.lineWidth = 1;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText('TRANSMISSION LOG', x + 12, y + 19);
    ctx.font = '13px system-ui, sans-serif';
    const entries = state.log.slice(-4);
    entries.forEach(function (line, i) {
      ctx.fillStyle = i === entries.length - 1 ? '#ffffff' : '#c4d2f2';
      ctx.fillText(line, x + 12, y + 40 + i * 17);
    });
  },
  drawMinimap: function (ctx, cfg, state) {
    const mw = 190;
    const mh = 132;
    const x = cfg.canvasWidth - mw - 14;
    const y = 14;
    ctx.fillStyle = cfg.colors.hudPanel;
    ctx.fillRect(x, y, mw, mh);
    ctx.strokeStyle = cfg.colors.hudLine;
    ctx.strokeRect(x, y, mw, mh);
    const sx = function (wx) { return x + (wx / cfg.worldWidth) * mw; };
    const sy = function (wy) { return y + (wy / cfg.worldHeight) * mh; };
    state.world.systems.forEach(function (s) {
      ctx.fillStyle = s.starColor;
      ctx.beginPath();
      ctx.arc(sx(s.x), sy(s.y), 3, 0, Math.PI * 2);
      ctx.fill();
    });
    state.world.sources.forEach(function (src) {
      if (!src.revealed) return;
      ctx.fillStyle = src.decoded ? cfg.colors.good : cfg.colors.signalRing;
      ctx.beginPath();
      ctx.arc(sx(src.x), sy(src.y), 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    state.world.storms.forEach(function (s) {
      ctx.strokeStyle = cfg.colors.danger;
      ctx.beginPath();
      ctx.arc(sx(s.x), sy(s.y), 6, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx(state.ship.x), sy(state.ship.y), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(sx(state.cam.x) - 1, sy(state.cam.y) - 1, (cfg.canvasWidth / cfg.worldWidth) * mw + 2, (cfg.canvasHeight / cfg.worldHeight) * mh + 2);
  }
};
// Final readability pass applied: brighter log, pill-backed texts.
