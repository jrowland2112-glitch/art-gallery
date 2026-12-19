(function () {
  var instances = new WeakMap();

  function init(root) {
    if (!root || instances.has(root)) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-hero-dissolve-slide]'));
    var captionRoot = root.parentElement && root.parentElement.querySelector('[data-hero-dissolve-captions]');
    var captions = captionRoot
      ? Array.prototype.slice.call(captionRoot.querySelectorAll('[data-hero-dissolve-caption]'))
      : [];
    if (slides.length < 2 || captions.length !== slides.length) return;

    var current = 0;
    var timer = null;
    var interval = Math.max(2000, Number(root.dataset.interval) || 4000);
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function show(index) {
      current = index;
      slides.forEach(function (slide, slideIndex) {
        var active = slideIndex === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        slide.tabIndex = active ? 0 : -1;
      });
      captions.forEach(function (caption, captionIndex) {
        var active = captionIndex === current;
        caption.classList.toggle('is-active', active);
        caption.setAttribute('aria-hidden', active ? 'false' : 'true');
        var link = caption.querySelector('a');
        if (link) link.tabIndex = active ? 0 : -1;
      });
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (reducedMotion.matches) {
        show(0);
        return;
      }
      timer = window.setInterval(function () {
        show((current + 1) % slides.length);
      }, interval);
    }

    function onMotionChange() { start(); }
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onMotionChange);
    else reducedMotion.addListener(onMotionChange);

    show(0);
    start();
    instances.set(root, { stop: stop });
  }

  function initAll(scope) {
    (scope || document).querySelectorAll('[data-hero-dissolve]').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initAll(document); });
  } else {
    initAll(document);
  }

  document.addEventListener('shopify:section:load', function (event) { initAll(event.target); });
  document.addEventListener('shopify:section:unload', function (event) {
    event.target.querySelectorAll('[data-hero-dissolve]').forEach(function (root) {
      var instance = instances.get(root);
      if (instance) instance.stop();
      instances.delete(root);
    });
  });
})();
