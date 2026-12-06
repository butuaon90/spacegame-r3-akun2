// WHISPER ORBIT — final: minigame decoding sinyal (urutan glif + nada).
const WO5 = window.WO || (window.WO = {});
WO5.signal = {
  glyphs: [
    { key: '1', symbol: '▲', tone: 392, label: 'ping' },
    { key: '2', symbol: '●', tone: 494, label: 'humm' },
    { key: '3', symbol: '◆', tone: 587, label: 'chime' },
    { key: '4', symbol: '■', tone: 659, label: 'drone' }
  ],
  makeDecoder: function () {
    return {
      active: false, source: null, sequence: [],
      showing: false, showIndex: 0, showTimer: 0,
      inputIndex: 0, mistakes: 0, done: false, failed: false
    };
  },
  startDecode: function (decoder, source, cfg, rand) {
    const len = Math.min(cfg.decodeBaseLength + source.id, 7);
    const seq = [];
    for (let i = 0; i < len; i++) {
      seq.push(Math.floor(rand() * 4));
    }
    decoder.active = true;
    decoder.source = source;
    decoder.sequence = seq;
    decoder.showing = true;
    decoder.showIndex = 0;
    decoder.showTimer = 0.55;
    decoder.inputIndex = 0;
    decoder.mistakes = 0;
    decoder.done = false;
    decoder.failed = false;
  },
  updateDecode: function (decoder, dt, onShowTone) {
    if (!decoder.active || !decoder.showing) return;
    decoder.showTimer -= dt;
    if (decoder.showTimer <= 0) {
      if (decoder.showIndex < decoder.sequence.length) {
        onShowTone(decoder.sequence[decoder.showIndex]);
        decoder.showIndex++;
        decoder.showTimer = 0.55;
      } else {
        decoder.showing = false;
      }
    }
  },
  pressGlyph: function (decoder, cfg, glyphIndex, onTone) {
    if (!decoder.active || decoder.showing || decoder.done || decoder.failed) return 'idle';
    onTone(glyphIndex);
    if (decoder.sequence[decoder.inputIndex] === glyphIndex) {
      decoder.inputIndex++;
      if (decoder.inputIndex >= decoder.sequence.length) {
        decoder.done = true;
        return 'complete';
      }
      return 'right';
    }
    decoder.mistakes++;
    if (decoder.mistakes >= cfg.decodeMaxMistakes) {
      decoder.failed = true;
      return 'failed';
    }
    return 'wrong';
  },
  cancelDecode: function (decoder) {
    decoder.active = false;
    decoder.source = null;
  }
};
