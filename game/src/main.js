// WHISPER ORBIT — final: loop utama, mesin status, interaksi,
// overlay DOM, dan staging untuk screenshot.
const WO9 = window.WO || (window.WO = {});
WO9.game = {
  state: null,
  canvas: null,
  ctx: null,
  input: null,
  lastTime: 0,
  startGame: function () {
    const cfg = WO.config;
    const state = {
      mode: 'title',
      world: WO.world.buildWorld(cfg),
      ship: WO.ship.makeShip(cfg),
      decoder: WO.signal.makeDecoder(),
      rand: WO.rng.mulberry32(cfg.seed + 77),
      fragments: 0,
      log: [
        '> Anchorage control: find the six lost transmissions.',
        '> First signal hums near Caelum. Fly close, press E to listen.'
      ],
      objective: 'Find the First Humm near Caelum',
      hint: 'W / ↑ thrust · A D steer · E interact · H help',
      stormWarning: 0,
      cam: { x: 0, y: 0 },
      time: 0,
      startedAt: 0,
      elapsed: 0,
      result: null
    };
    this.state = state;
    return state;
  },
  reset: function () {
    const state = this.startGame();
    state.mode = 'play';
    state.startedAt = performance.now();
    this.syncOverlays();
    return state;
  },
  nearestSource: function (state) {
    let best = null;
    let bestD = Infinity;
    state.world.sources.forEach(function (s) {
      if (!s.revealed || s.decoded) return;
      const d = WO.ship.distance(state.ship.x, state.ship.y, s.x, s.y);
      if (d < bestD) { bestD = d; best = s; }
    });
    return { source: best, distance: bestD };
  },
  nearestPlanet: function (state) {
    let best = null;
    let bestD = Infinity;
    state.world.planets.forEach(function (p) {
      if (p.scanned) return;
      const d = WO.ship.distance(state.ship.x, state.ship.y, p.x, p.y);
      if (d < bestD) { bestD = d; best = p; }
    });
    return { planet: best, distance: bestD };
  },
  nearestStation: function (state) {
    let best = null;
    let bestD = Infinity;
    state.world.stations.forEach(function (st) {
      const d = WO.ship.distance(state.ship.x, state.ship.y, st.x, st.y);
      if (d < bestD) { bestD = d; best = st; }
    });
    return { station: best, distance: bestD };
  },
  update: function (state, input, dt) {
    const cfg = WO.config;
    state.time += dt;
    if (state.mode === 'play') state.elapsed += dt;
    WO.world.updateStorms(state.world, cfg, dt, state.time);
    if (state.mode !== 'play') return;
    const inStorm = WO.ship.insideStorm(state.ship, state.world);
    if (inStorm) {
      state.ship.hull = Math.max(0, state.ship.hull - cfg.stormHullDrain * dt);
      if (Math.random() < dt * 2) WO.audio.playAlarm();
    }
    const decoding = state.decoder.active;
    const drive = decoding
      ? { thrust: false, left: false, right: false }
      : input;
    WO.ship.updateShip(state.ship, cfg, drive, dt, inStorm);
    const near = this.nearestSource(state);
    const nearPlanet = this.nearestPlanet(state);
    const nearStation = this.nearestStation(state);
    state.hint = '';
    if (near.source && near.distance < cfg.scanRange && state.time >= near.source.quietUntil) {
      state.hint = 'Press E to listen to ' + near.source.name;
    } else if (nearPlanet.planet && nearPlanet.distance < cfg.scanRange) {
      state.hint = 'Press E to chart ' + nearPlanet.planet.name + ' (+fuel)';
    } else if (nearStation.station && nearStation.distance < cfg.dockRange) {
      state.hint = 'Docked at ' + nearStation.station.name + ' — refuelling…';
    } else if (state.fragments >= cfg.fragmentCount) {
      state.hint = 'Heart Beacon is active — fly to it and press E';
    }
    if (input.interact) {
      if (near.source && near.distance < cfg.scanRange && state.time >= near.source.quietUntil && !decoding) {
        WO.signal.startDecode(state.decoder, near.source, cfg, state.rand);
        WO.audio.playScan();
        this.syncOverlays();
      } else if (nearPlanet.planet && nearPlanet.distance < cfg.scanRange) {
        nearPlanet.planet.scanned = true;
        state.ship.fuel = Math.min(cfg.fuelMax, state.ship.fuel + cfg.planetScanFuel);
        state.log.push('> Charted ' + nearPlanet.planet.name + ' — solar scoop +8 fuel.');
        WO.audio.playScan();
      } else if (state.fragments >= cfg.fragmentCount &&
        WO.ship.distance(state.ship.x, state.ship.y, state.world.beacon.x, state.world.beacon.y) < cfg.scanRange) {
        this.finish(state, true);
      }
    }
    if (nearStation.station && nearStation.distance < cfg.dockRange && state.ship.fuel < cfg.fuelMax) {
      state.ship.fuel = Math.min(cfg.fuelMax, state.ship.fuel + cfg.refuelRate * dt);
      state.ship.docked = true;
    } else {
      state.ship.docked = false;
    }
    if (state.decoder.active) {
      WO.signal.updateDecode(state.decoder, dt, function (gi) {
        WO.audio.playGlyph(gi);
        WO.game.flashGlyph(gi);
      });
      if (input.glyphPressed >= 0) {
        const res = WO.signal.pressGlyph(state.decoder, cfg, input.glyphPressed, function (gi) {
          WO.audio.playGlyph(gi);
        });
        if (res === 'complete') {
          const src = state.decoder.source;
          src.decoded = true;
          state.fragments++;
          const next = state.world.sources[src.id + 1];
          if (next) {
            next.revealed = true;
            state.objective = 'Find ' + next.name + ' near ' + next.system;
          } else {
            state.world.beacon.active = true;
            state.objective = 'All six decoded — reach the Heart Beacon';
          }
          state.log.push('> DECODED: ' + src.name + ' (' + src.system + ') — fragment ' + state.fragments + '/' + cfg.fragmentCount + '.');
          WO.audio.playDiscovery();
          WO.signal.cancelDecode(state.decoder);
          this.syncOverlays();
        } else if (res === 'failed') {
          const src = state.decoder.source;
          src.quietUntil = state.time + 10;
          state.log.push('> ' + src.name + ' goes quiet… try again in 10s.');
          WO.signal.cancelDecode(state.decoder);
          this.syncOverlays();
        } else {
          this.syncOverlays();
        }
      }
    }
    const stormInfo = WO.ship.nearestStorm(state.ship, state.world);
    state.stormWarning = stormInfo.edgeDistance < 420 ? Math.max(0, stormInfo.edgeDistance) : 0;
    if (state.ship.fuel <= 0) this.finish(state, false, 'STRANDED — out of fuel among the quiet stars.');
    if (state.ship.hull <= 0) this.finish(state, false, 'LOST — the storm tore the Listener apart.');
    state.cam.x = Math.max(0, Math.min(cfg.worldWidth - cfg.canvasWidth, state.ship.x - cfg.canvasWidth / 2));
    state.cam.y = Math.max(0, Math.min(cfg.worldHeight - cfg.canvasHeight, state.ship.y - cfg.canvasHeight / 2));
  },
  finish: function (state, won, reason) {
    state.mode = won ? 'won' : 'lost';
    state.result = {
      won: won,
      reason: won ? 'All six transmissions decoded. The Chorus answers.' : reason,
      time: Math.round(state.elapsed),
      fuel: Math.round(state.ship.fuel),
      hull: Math.round(state.ship.hull),
      fragments: state.fragments
    };
    this.syncOverlays();
  },
  flashGlyph: function (gi) {
    const el = document.querySelector('[data-glyph="' + gi + '"]');
    if (!el) return;
    el.classList.add('lit');
    setTimeout(function () { el.classList.remove('lit'); }, 420);
  },
  syncOverlays: function () {
    const state = this.state;
    if (!state) return;
    const title = document.getElementById('title-screen');
    const end = document.getElementById('end-screen');
    const panel = document.getElementById('decode-panel');
    if (title) title.classList.toggle('hidden', state.mode !== 'title');
    if (end) {
      end.classList.toggle('hidden', !(state.mode === 'won' || state.mode === 'lost'));
      if (state.result) {
        document.getElementById('end-title').textContent = state.mode === 'won' ? 'THE CHORUS ANSWERS' : 'SIGNAL LOST';
        document.getElementById('end-text').textContent = state.result.reason;
        document.getElementById('end-stats').textContent =
          'Fragments ' + state.result.fragments + '/6 · Time ' + state.result.time + 's · Fuel ' + state.result.fuel + ' · Hull ' + state.result.hull;
      }
    }
    if (panel) {
      const d = state.decoder;
      panel.classList.toggle('hidden', !d.active);
      if (d.active && d.source) {
        document.getElementById('decode-source').textContent = 'DECODING — ' + d.source.name + ' (' + d.source.system + ')';
        const seqEl = document.getElementById('decode-seq');
        seqEl.innerHTML = '';
        d.sequence.forEach(function (gi, i) {
          const span = document.createElement('span');
          span.className = 'seq-glyph' + (i < d.inputIndex ? ' done' : '') + (d.showing && i === d.showIndex - 1 ? ' lit' : '');
          span.textContent = WO.signal.glyphs[gi].symbol;
          seqEl.appendChild(span);
        });
        document.getElementById('decode-progress').textContent =
          d.showing ? 'Listen…' : 'Repeat the pattern — keys 1–4 or click the glyphs';
        document.getElementById('decode-mistakes').textContent =
          'Mistakes: ' + d.mistakes + '/' + WO.config.decodeMaxMistakes;
      }
    }
  },
  frame: function (now) {
    const state = this.state;
    if (!state) return;
    const dt = Math.min(0.05, (now - (this.lastTime || now)) / 1000 || 0.016);
    this.lastTime = now;
    this.update(state, this.input, dt);
    if (this.input.help) {
      const help = document.getElementById('help-panel');
      if (help) help.classList.toggle('hidden');
    }
    if (this.input.restart && state.mode !== 'title') {
      this.reset();
    }
    WO.render.drawBackground(this.ctx, WO.config, state.world, state.cam, state.time);
    WO.render.drawWorld(this.ctx, WO.config, state.world, state.cam, state.ship, state.time);
    WO.render.drawShip(this.ctx, WO.config, state.ship, state.cam);
    if (WO.depth) WO.depth.drawDepth(this.ctx, WO.config, state, state.time);
    WO.render.drawHud(this.ctx, WO.config, state);
    WO.input.endFrame(this.input);
    requestAnimationFrame(this.frame.bind(this));
  },
  init: function () {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.input = WO.input.makeInput();
    this.startGame();
    WO.input.bindInput(this.input, this.canvas, {
      onStart: function () {
        WO.game.state.mode = 'play';
        WO.game.state.startedAt = performance.now();
        WO.game.syncOverlays();
      },
      onRestart: function () { WO.game.reset(); },
      onEscape: function () {
        const d = WO.game.state.decoder;
        if (d.active) { WO.signal.cancelDecode(d); WO.game.syncOverlays(); }
      }
    });
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot && WO.shots) {
      WO.shots.applyShot(this.state, shot);
      this.syncOverlays();
    }
    this.syncOverlays();
    requestAnimationFrame(this.frame.bind(this));
  }
};
document.addEventListener('DOMContentLoaded', function () { WO.game.init(); });
