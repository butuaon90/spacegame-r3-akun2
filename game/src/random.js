// WHISPER ORBIT — final: RNG deterministik (mulberry32) dan helper acak.
const WO2 = window.WO || (window.WO = {});
WO2.rng = {
  mulberry32: function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  range: function (rand, min, max) {
    return min + rand() * (max - min);
  },
  pick: function (rand, list) {
    return list[Math.floor(rand() * list.length)];
  },
  shuffle: function (rand, list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
};
