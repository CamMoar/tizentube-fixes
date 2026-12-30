/* ---- TizenTube (fixes): Back out of YouTube returns to Home Screen ----------
   On YouTube's home with the left menu selected, Back would leave TizenTube.
   If the Home Screen module (gh/cammoar/homescreen) is added in TizenBrew,
   switch to it instead, the way TizenBrew's own menu switches modules.
   Switching the projector on with YouTube open does the same. */
(function () {
  function atRoot() {
    var h = location.hash, guide = document.querySelector('ytlr-guide-response'), a = document.activeElement;
    return (h === '' || h === '#' || h === '#/' || /c=default|FEwhat_to_watch/.test(h)) && guide && a && guide.contains(a);
  }
  /* TizenBrew already holds the module list. Never ask it to download a new one
     (payload: true) unless its Home Screen entry is already broken: done while
     Wi-Fi is down, that turns every module into "Unknown Module" for good. */
  function home() {
    var ws, done = false, fresh = false;
    try { ws = new WebSocket('ws://127.0.0.1:8081'); } catch (x) { return; }
    ws.onopen = function () { ws.send(JSON.stringify({ type: 4 })); };
    ws.onmessage = function (m) {
      var msg = JSON.parse(m.data), mods = msg.payload || [];
      if (msg.type !== 4 || done) return;
      for (var i = 0; i < mods.length; i++) if (/(^|\/)homescreen$/i.test(String(mods[i].fullName))) {
        var mod = mods[i];
        if (!mod.appPath) {
          if (!fresh) { fresh = true; ws.send(JSON.stringify({ type: 4, payload: true })); }
          return;
        }
        done = true;
        ws.send(JSON.stringify({ type: 5, payload: mod }));
        return setTimeout(function () { location.href = mod.appPath; }, 200);
      }
    };
  }
  /* Home Screen's service (if that module is added) says when the projector was
     switched on, and passes on searches typed on a phone or laptop */
  (function next() {
    var x = new XMLHttpRequest();
    function again(ms) { setTimeout(next, ms); }
    x.open('GET', 'http://127.0.0.1:8099/next?page=youtube'); x.timeout = 40000;
    x.onload = function () {
      var c = {};
      if (x.status !== 200) return again(60000);
      try { c = JSON.parse(x.responseText); } catch (e) {}
      if (c.cmd === 'home') { home(); return again(5000); }
      if (c.cmd === 'youtube') location.hash = '#/search?q=' + encodeURIComponent(c.q);
      again(0);
    };
    x.onerror = x.ontimeout = function () { again(30000); };
    x.send();
  })();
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
