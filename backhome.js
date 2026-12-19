/* ---- TizenTube (fixes): Back out of YouTube returns to Home Screen ----------
   On YouTube's home with the left menu selected, Back would leave TizenTube.
   If the Home Screen module (gh/cammoar/homescreen) is added in TizenBrew,
   switch to it instead, the way TizenBrew's own menu switches modules.
   Waking the projector from standby with YouTube open does the same. */
(function () {
  function atRoot() {
    var h = location.hash, guide = document.querySelector('ytlr-guide-response'), a = document.activeElement;
    return (h === '' || h === '#' || h === '#/' || /c=default|FEwhat_to_watch/.test(h)) && guide && a && guide.contains(a);
  }
  function home(e) {
    var ws, done = false;
    try { ws = new WebSocket('ws://127.0.0.1:8081'); } catch (x) { return; }
    ws.onopen = function () { ws.send(JSON.stringify({ type: 4, payload: true })); };
    ws.onmessage = function (m) {
      var msg = JSON.parse(m.data), mods = msg.payload || [];
      if (msg.type !== 4 || done) return;
      for (var i = 0; i < mods.length; i++) if (/(^|\/)homescreen$/i.test(String(mods[i].fullName))) {
        done = true;
        var mod = mods[i];
        ws.send(JSON.stringify({ type: 5, payload: mod }));
        return setTimeout(function () { location.href = mod.appPath; }, 200);
      }
    };
  }
  /* standby freezes the page; a timer that fires minutes late means it just woke
     (hidden pages are throttled to a minute, so allow well past that) */
  var tick = Date.now();
  setInterval(function () {
    var now = Date.now(), gap = now - tick;
    tick = now;
    if (gap > 150000) home();
  }, 10000);
  var held = false;
  window.addEventListener('keydown', function (e) {
    if ((e.keyCode === 10009 || e.keyCode === 27) && atRoot()) {
      held = true; e.preventDefault(); e.stopImmediatePropagation(); home();
    }
  }, true);
  window.addEventListener('keyup', function (e) {
    if (held && (e.keyCode === 10009 || e.keyCode === 27)) { held = false; e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
})();
