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
    var countdownTimer = null;
    var interval = Math.max(2000, Number(root.dataset.interval) || 4000);
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var countdown = root.querySelector('[data-hero-dissolve-countdown]');
    var countdownNumber = countdown && countdown.querySelector('[data-hero-dissolve-number]');
    var countdownProgress = countdown && countdown.querySelector('[data-hero-dissolve-progress]');
    var cycleStartedAt = window.performance.now();

    function updateCountdown() {
      if (!countdownNumber || !countdownProgress) return;
      var elapsed = Math.min(interval, Math.max(0, window.performance.now() - cycleStartedAt));
      var remaining = Math.max(0, interval - elapsed);
      countdownNumber.textContent = String(Math.max(1, Math.ceil(remaining / 1000)));
      countdownProgress.style.strokeDashoffset = String((elapsed / interval) * 100);
    }

    function show(index) {
      current = index;
      cycleStartedAt = window.performance.now();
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
      updateCountdown();
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      if (countdownTimer) window.clearInterval(countdownTimer);
      timer = null;
      countdownTimer = null;
    }

    function start() {
      stop();
      root.classList.toggle('is-reduced-motion', reducedMotion.matches);
      if (reducedMotion.matches) {
        show(0);
        return;
      }
      cycleStartedAt = window.performance.now();
      updateCountdown();
      timer = window.setInterval(function () {
        show((current + 1) % slides.length);
      }, interval);
      countdownTimer = window.setInterval(updateCountdown, 100);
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
