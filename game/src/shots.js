// WHISPER ORBIT — final: staging deterministik untuk screenshot
// (?shot=start|play|decode|end). Hanya mengubah status, tanpa RNG baru.
const WO10 = window.WO || (window.WO = {});
WO10.shots = {
  applyShot: function (state, name) {
    const cfg = WO.config;
    const W = state.world;
    if (name === 'start') {
      state.mode = 'title';
      return;
    }
    state.mode = 'play';
    if (name === 'play') {
      W.sources[0].decoded = true;
      W.sources[0].revealed = true;
      W.sources[1].decoded = true;
      W.sources[1].revealed = true;
      W.sources[2].revealed = true;
      state.fragments = 2;
      state.objective = 'Find Slow Bell near Ostran';
      state.ship.x = W.sources[2].x - 120;
      state.ship.y = W.sources[2].y + 60;
      state.ship.angle = 0.5;
      state.ship.fuel = 72;
      state.ship.hull = 88;
      state.ship.trail = [
        { x: state.ship.x - 90, y: state.ship.y - 30, life: 0.4 },
        { x: state.ship.x - 60, y: state.ship.y - 18, life: 0.45 },
        { x: state.ship.x - 30, y: state.ship.y - 8, life: 0.5 }
      ];
      state.log = [
        '> Anchorage control: find the six lost transmissions.',
        '> DECODED: First Humm (Caelum) — fragment 1/6.',
        '> DECODED: Glass Choir (Veyra) — fragment 2/6.',
        '> Slow Bell hums near Ostran. Fly close, press E to listen.'
      ];
      state.cam.x = Math.max(0, Math.min(cfg.worldWidth - cfg.canvasWidth, state.ship.x - cfg.canvasWidth / 2));
      state.cam.y = Math.max(0, Math.min(cfg.worldHeight - cfg.canvasHeight, state.ship.y - cfg.canvasHeight / 2));
      return;
    }
    if (name === 'decode') {
      W.sources[0].decoded = true;
      W.sources[1].decoded = true;
      W.sources[2].revealed = true;
      state.fragments = 2;
      state.objective = 'Find Slow Bell near Ostran';
      state.ship.x = W.sources[2].x - 100;
      state.ship.y = W.sources[2].y + 40;
      state.ship.angle = 0.4;
      state.ship.fuel = 72;
      state.ship.hull = 88;
      WO.signal.startDecode(state.decoder, W.sources[2], cfg, WO.rng.mulberry32(99));
      state.decoder.sequence = [0, 1, 2, 3, 1, 0];
      state.decoder.showing = false;
      state.decoder.inputIndex = 2;
      state.decoder.mistakes = 0;
      state.log = [
        '> DECODED: First Humm (Caelum) — fragment 1/6.',
        '> DECODED: Glass Choir (Veyra) — fragment 2/6.',
        '> Listening to Slow Bell… repeat the pattern.'
      ];
      state.cam.x = Math.max(0, Math.min(cfg.worldWidth - cfg.canvasWidth, state.ship.x - cfg.canvasWidth / 2));
      state.cam.y = Math.max(0, Math.min(cfg.worldHeight - cfg.canvasHeight, state.ship.y - cfg.canvasHeight / 2));
      return;
    }
    if (name === 'end') {
      W.sources.forEach(function (s) { s.decoded = true; s.revealed = true; });
      W.beacon.active = true;
      state.fragments = 6;
      state.objective = 'All six decoded — reach the Heart Beacon';
      state.ship.x = W.beacon.x - 90;
      state.ship.y = W.beacon.y + 30;
      state.ship.fuel = 41;
      state.ship.hull = 76;
      state.log = [
        '> DECODED: Twin Static (Pell) — fragment 4/6.',
        '> DECODED: Long Winter (Nyx Veil) — fragment 5/6.',
        '> DECODED: Heart Verse — fragment 6/6.',
        '> The Chorus answers. The Heart Beacon is open.'
      ];
      state.mode = 'won';
      state.result = {
        won: true,
        reason: 'All six transmissions decoded. The Chorus answers.',
        time: 487, fuel: 41, hull: 76, fragments: 6
      };
      state.cam.x = Math.max(0, Math.min(cfg.worldWidth - cfg.canvasWidth, state.ship.x - cfg.canvasWidth / 2));
      state.cam.y = Math.max(0, Math.min(cfg.worldHeight - cfg.canvasHeight, state.ship.y - cfg.canvasHeight / 2));
    }
  }
};
