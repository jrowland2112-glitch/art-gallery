(function () {
  function initialize(section) {
    if (!section || section.dataset.b2bLightboxReady === 'true') return;

    var dialog = section.nextElementSibling;
    if (!dialog || !dialog.matches('[data-b2b-lightbox]')) return;

    var image = dialog.querySelector('[data-b2b-lightbox-image]');
    var closeButton = dialog.querySelector('[data-b2b-lightbox-close]');
    var openButtons = section.querySelectorAll('[data-b2b-lightbox-open]');
    var lastTrigger = null;
    if (!image || !closeButton || !openButtons.length) return;

    section.dataset.b2bLightboxReady = 'true';

    openButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        image.src = button.dataset.b2bLightboxSrc;
        image.alt = button.dataset.b2bLightboxAlt || '';
        lastTrigger = button;
        dialog.showModal();
      });
    });

    closeButton.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      image.removeAttribute('src');
      if (lastTrigger) lastTrigger.focus();
      lastTrigger = null;
    });
  }

  function initializeAll(root) {
    if (root.matches && root.matches('[data-b2b-lightbox-section]')) initialize(root);
    root.querySelectorAll('[data-b2b-lightbox-section]').forEach(initialize);
  }

  function start() { initializeAll(document); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  document.addEventListener('shopify:section:load', function (event) { initializeAll(event.target); });
})();
