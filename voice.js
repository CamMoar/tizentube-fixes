
/* ---- TizenTube (fixes): voice and keyboard search ---------------------------
   YouTube only shows its own mic on devices it can stream audio from, which
   TizenBrew can't. Instead: on the search screen, press Up from the top of the
   letter grid to select the search bar, then OK. That opens Samsung's own
   keyboard, which takes voice (hold the remote's mic button) or typing; Done
   searches. Back or Down returns to YouTube's keyboard. */
(function () {
  var KEY_OK = 13, KEY_UP = 38, KEY_DOWN = 40, KEY_BACK = 10009, KEY_ESC = 27,
      IME_DONE = 65376, IME_CANCEL = 65385, state = 0, ring = null, field = null;  /* 0 off, 1 bar selected, 2 typing */
  function bar() { return document.querySelector('ytlr-search-text-box'); }
  function onSearch() { return /^#\/search/.test(location.hash) && bar(); }
  function css(el, s) { for (var k in s) el.style[k] = s[k]; }
  function place(el) {
    var r = bar().getBoundingClientRect();
    css(el, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
      borderRadius: (r.height / 2) + 'px', boxSizing: 'border-box', zIndex: 2147483646 });
  }
  function mic() {
    var NS = 'http://www.w3.org/2000/svg', m = document.createElement('div'),
        svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', '1em'); svg.setAttribute('height', '1em');
    svg.setAttribute('fill', 'currentColor');
    path.setAttribute('d', 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z');
    svg.appendChild(path); m.appendChild(svg);
    css(m, { position: 'absolute', right: '0.6em', top: '50%', transform: 'translateY(-50%)', fontSize: '0.9em', lineHeight: 0 });
    return m;
  }
  function select() {
    state = 1;
    ring = document.createElement('div');
    place(ring);
    css(ring, { border: '0.18em solid #fff', boxShadow: '0 0 0 0.12em rgba(0,0,0,.5)', color: '#fff', fontSize: '2.6em', pointerEvents: 'none' });
    var hint = document.createElement('div');
    hint.textContent = 'OK to speak or type';
    css(hint, { position: 'absolute', right: '3.2em', top: '50%', transform: 'translateY(-50%)', fontSize: '0.55em', opacity: '0.75', fontFamily: 'inherit' });
    ring.appendChild(hint); ring.appendChild(mic());
    document.body.appendChild(ring);
  }
  function type() {
    state = 2;
    if (ring && ring.parentNode) ring.parentNode.removeChild(ring);
    ring = null;
    field = document.createElement('input');
    field.type = 'text';
    field.placeholder = 'Hold the mic button and speak, or type';
    place(field);
    css(field, { border: '0.12em solid #fff', background: '#3f3f3f', color: '#fff', fontSize: '2.2em', padding: '0 2.2em 0 1em', outline: 'none', fontFamily: 'inherit' });
    field.addEventListener('blur', function () { if (state === 2) setTimeout(function () { if (state === 2) close(); }, 300); });
    document.body.appendChild(field);
    field.focus();
  }
  function close() {
    state = 0;
    if (ring && ring.parentNode) ring.parentNode.removeChild(ring);
    if (field && field.parentNode) { field.blur(); field.parentNode.removeChild(field); }
    ring = field = null;
  }
  function submit() {
    var q = field ? field.value.replace(/^\s+|\s+$/g, '') : '';
    close();
    if (q) location.hash = '#/search?q=' + encodeURIComponent(q);
  }
  var held = {};                                    /* keys whose release YouTube must not see either */
  function swallow(e) { held[e.keyCode] = 1; e.preventDefault(); e.stopImmediatePropagation(); }
  function release(e) {
    if (held[e.keyCode] || state === 2) { if (held[e.keyCode]) e.preventDefault(); delete held[e.keyCode]; e.stopImmediatePropagation(); }
  }
  window.addEventListener('keyup', release, true);
  window.addEventListener('keypress', function (e) { if (state === 1) e.stopImmediatePropagation(); }, true);
  window.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (state === 2) {
      if (k === KEY_OK || k === IME_DONE) { swallow(e); submit(); }
      else if (k === KEY_BACK || k === KEY_ESC || k === IME_CANCEL) { swallow(e); close(); }
      else e.stopImmediatePropagation();          /* typing stays in the field */
      return;
    }
    if (state === 1) {
      swallow(e);
      if (k === KEY_OK) type();
      else if (k === KEY_DOWN || k === KEY_BACK || k === KEY_ESC) close();
      return;
    }
    if (k !== KEY_UP || !onSearch()) return;
    var before = document.activeElement;           /* Up that YouTube can't use: we're at the top */
    setTimeout(function () {
      if (state === 0 && onSearch() && document.activeElement === before) select();
    }, 120);
  }, true);
  window.addEventListener('hashchange', function () { if (state) close(); });
})();
