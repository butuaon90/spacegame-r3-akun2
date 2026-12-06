// WHISPER ORBIT — final: audio WebAudio (bleep, chime, alarm). Semua
// dibungkus try/catch agar headless tanpa audio tetap jalan.
const WO6 = window.WO || (window.WO = {});
WO6.audio = {
  ctx: null,
  ensure: function () {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    } catch (e) {
      this.ctx = null;
    }
    return this.ctx;
  },
  tone: function (freq, dur, type, gain) {
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.18));
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (dur || 0.18));
    } catch (e) { /* audio opsional */ }
  },
  playGlyph: function (glyphIndex) {
    const freqs = [392, 494, 587, 659];
    this.tone(freqs[glyphIndex] || 440, 0.22, 'sine', 0.09);
  },
  playScan: function () { this.tone(880, 0.3, 'triangle', 0.07); },
  playDiscovery: function () {
    this.tone(523, 0.16, 'sine', 0.09);
    const self = this;
    setTimeout(function () { self.tone(784, 0.24, 'sine', 0.09); }, 130);
  },
  playAlarm: function () { this.tone(196, 0.3, 'sawtooth', 0.05); },
  playDock: function () { this.tone(660, 0.12, 'sine', 0.07); }
};
