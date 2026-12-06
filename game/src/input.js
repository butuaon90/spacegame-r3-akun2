// WHISPER ORBIT — final: input keyboard + mouse.
const WO7 = window.WO || (window.WO = {});
WO7.input = {
  makeInput: function () {
    return {
      thrust: false, left: false, right: false,
      interact: false, restart: false, help: false,
      glyphPressed: -1, mouse: { x: 0, y: 0, clicked: false }
    };
  },
  bindInput: function (input, canvas, callbacks) {
    const keys = {};
    window.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      keys[e.key.toLowerCase()] = true;
      if (e.key === ' ') e.preventDefault();
      input.thrust = !!(keys['w'] || keys['arrowup']);
      input.left = !!(keys['a'] || keys['arrowleft']);
      input.right = !!(keys['d'] || keys['arrowright']);
      if (e.key.toLowerCase() === 'e') input.interact = true;
      if (e.key.toLowerCase() === 'r') input.restart = true;
      if (e.key.toLowerCase() === 'h') input.help = true;
      if (['1', '2', '3', '4'].indexOf(e.key) >= 0) {
        input.glyphPressed = parseInt(e.key, 10) - 1;
      }
      if (e.key === 'Escape' && callbacks.onEscape) callbacks.onEscape();
    });
    window.addEventListener('keyup', function (e) {
      keys[e.key.toLowerCase()] = false;
      input.thrust = !!(keys['w'] || keys['arrowup']);
      input.left = !!(keys['a'] || keys['arrowleft']);
      input.right = !!(keys['d'] || keys['arrowright']);
    });
    canvas.addEventListener('mousemove', function (e) {
      const rect = canvas.getBoundingClientRect();
      input.mouse.x = e.clientX - rect.left;
      input.mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('click', function () {
      input.mouse.clicked = true;
    });
    document.querySelectorAll('[data-glyph]').forEach(function (el) {
      el.addEventListener('click', function () {
        input.glyphPressed = parseInt(el.getAttribute('data-glyph'), 10);
      });
    });
    const startBtn = document.getElementById('start-btn');
    if (startBtn) startBtn.addEventListener('click', function () {
      if (callbacks.onStart) callbacks.onStart();
    });
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', function () {
      if (callbacks.onRestart) callbacks.onRestart();
    });
  },
  endFrame: function (input) {
    input.interact = false;
    input.restart = false;
    input.help = false;
    input.glyphPressed = -1;
    input.mouse.clicked = false;
  }
};
