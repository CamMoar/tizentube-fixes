/* ---- TizenTube (fixes): HQ thumbnail fallback -------------------------------
   hq720 doesn't exist for old uploads: YouTube answers with a 120x90 grey
   placeholder. Tiles draw thumbnails as background images, so scan for hq720
   ones, test each URL once, and point the missing ones at hqdefault (every
   video has it). */
(function () {
  var known = {}, queued = false;          /* url -> 'ok' | 'missing' | 'testing' */
  function swap(el, url) { el.style.backgroundImage = el.style.backgroundImage.replace(url, url.replace('/hq720.jpg', '/hqdefault.jpg')); }
  function scan() {
    queued = false;
    var els = document.querySelectorAll('[style*="hq720.jpg"]');
    for (var i = 0; i < els.length; i++) (function (el) {
      var m = /url\(["']?([^"')]*\/hq720\.jpg[^"')]*)/.exec(el.style.backgroundImage);
      if (!m) return;
      var url = m[1];
      if (known[url] === 'missing') return swap(el, url);
      if (known[url]) return;
      known[url] = 'testing';
      var probe = new Image();
      probe.onload = function () { known[url] = probe.naturalWidth <= 120 ? 'missing' : 'ok'; if (known[url] === 'missing') queue(); };
      probe.onerror = function () { known[url] = 'missing'; queue(); };
      probe.src = url;
    })(els[i]);
  }
  function queue() { if (!queued) { queued = true; setTimeout(scan, 1000); } }   /* at most once a second */
  function start() {
    new MutationObserver(queue).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
    queue();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
