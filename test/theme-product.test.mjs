import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const themeScript = await readFile(new URL('../assets/theme.js', import.meta.url), 'utf8');
const themeStyles = await readFile(new URL('../assets/base.css', import.meta.url), 'utf8');
const productSection = await readFile(new URL('../sections/product.liquid', import.meta.url), 'utf8');

const variants = [
  { id: 1, options: ['Framed', '12x18'], price: 24500, available: true, featured_image: { src: 'https://example.com/legacy-1-5.jpg', alt: 'Artwork in the WHCC Gallery Slim black frame with 1.5-inch double-white mat' } },
  { id: 2, options: ['Framed', '16x24'], price: 39500, available: true, featured_image: { src: 'https://example.com/legacy-2.jpg', alt: 'Artwork in the WHCC Gallery Slim black frame with 2-inch double-white mat' } },
  { id: 3, options: ['Metal', '12x18'], price: 27500, available: true, featured_image: null },
  { id: 4, options: ['Gallery Wrap', '12x18'], price: 22500, available: true, featured_image: null },
  { id: 5, options: ['Metal', '16x24'], price: 40000, available: false, featured_image: null },
  { id: 6, options: ['Framed', '24x36'], price: 70000, available: true, featured_image: { src: 'https://example.com/legacy-2.jpg', alt: 'Artwork in the WHCC Gallery Slim black frame with 2-inch double-white mat' } },
  { id: 7, options: ['Gallery Wrap', '40x60'], price: 150000, available: true, featured_image: null },
  { id: 8, options: ['Paper Print - Lustre', '12x18'], price: 7500, available: true, featured_image: null },
  { id: 9, options: ['Paper Print - Photo Rag Matte', '12x18'], price: 10000, available: true, featured_image: null },
];

function option(name, values, selected) {
  return `<fieldset data-option-index data-option-name="${name}" data-option-kind="${name.toLowerCase()}">
    <span data-selected-value></span>
    ${values.map((value) => `<input type="radio" name="${name}" value="${value}" ${value === selected ? 'checked' : ''}><label>${value}</label>`).join('')}
  </fieldset>`;
}

function productFixture(productVariants = variants) {
  return `<!doctype html><html><body>
    <section data-product data-finish-option="finish" data-frame-option="frame" data-mat-option="mat" data-money-format="\${{amount}}" data-base-image-src="https://example.com/art.jpg" data-base-image-alt="Artwork">
      <script type="application/json" data-product-json>${JSON.stringify(productVariants)}</script>
      <form id="product-form" action="/cart/add">
        <input name="id" value="1">
        ${option('Finish', ['Framed', 'Metal', 'Gallery Wrap', 'Paper Print - Lustre', 'Paper Print - Photo Rag Matte'], 'Framed')}
        ${option('Size', ['12x18', '16x24', '24x36', '40x60'], '12x18')}
        <button data-add-to-cart>Add to cart</button>
      </form>
      <a href="mailto:?subject=Artwork" data-product-share data-share-title="Artwork" data-share-url="https://example.com/products/art">Send this to a Friend Who ❤️ Loves Art</a>
      <div data-price></div>
      <div class="frame-preview" data-frame-preview><img data-main-image src="https://example.com/art.jpg" alt="Artwork"></div>
      <p data-finish-caption>Finish preview</p>
      <p data-finish-note data-default-note="Frame and mat preview is for illustration. Actual finish may vary slightly.">Frame and mat preview is for illustration. Actual finish may vary slightly.</p>
      <div data-metal-lifestyle hidden></div>
      <div data-gallery-wrap-preview hidden>
        <div data-gallery-wrap-visual data-gallery-wrap-layout="room" data-gallery-wrap-orientation="landscape">
          <img class="metal-lifestyle__scene" alt="">
          <div class="gallery-room__panel"></div>
        </div>
      </div>
      <div data-framed-preview hidden>
        <div data-framed-visual data-framed-layout="wall" data-framed-orientation="landscape"><div class="framed-preview__art-panel"></div></div>
        <div data-framed-visual data-framed-layout="edge" data-framed-orientation="landscape"><div class="framed-preview__art-panel"></div></div>
        <div data-framed-visual data-framed-layout="room" data-framed-orientation="landscape"></div>
      </div>
      <button type="button" data-product-lightbox-open>Enlarge</button>
      <dialog data-product-lightbox>
        <button type="button" data-product-lightbox-close>Close</button>
        <div class="product-lightbox__image-wrap">
          <div class="frame-preview product-lightbox__preview" data-product-lightbox-preview>
            <img data-product-lightbox-image src="https://example.com/art.jpg" alt="Artwork">
          </div>
        </div>
      </dialog>
    </section>
  </body></html>`;
}

function loadProduct({ url = 'https://example.com/products/art?variant=1', productVariants = variants, navigatorShare } = {}) {
  const dom = new JSDOM(productFixture(productVariants), { url, runScripts: 'outside-only' });
  if (navigatorShare) Object.defineProperty(dom.window.navigator, 'share', { configurable: true, value: navigatorShare });
  dom.window.requestAnimationFrame = (callback) => { callback(); return 1; };
  dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  dom.window.HTMLDialogElement.prototype.close = function () { this.open = false; };
  const lightbox = dom.window.document.querySelector('[data-product-lightbox]');
  Object.defineProperty(lightbox, 'clientWidth', { configurable: true, value: 1800 });
  Object.defineProperty(lightbox, 'clientHeight', { configurable: true, value: 900 });
  dom.window.eval(themeScript);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded', { bubbles: true }));
  return dom;
}

test('product share uses the native share sheet and retains an email fallback', async () => {
  let payload;
  const dom = loadProduct({
    navigatorShare: async (details) => { payload = details; },
  });
  const shareLink = dom.window.document.querySelector('[data-product-share]');
  const nativeEvent = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true });
  shareLink.dispatchEvent(nativeEvent);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(nativeEvent.defaultPrevented, true);
  assert.deepEqual(JSON.parse(JSON.stringify(payload)), {
    title: 'Artwork',
    text: 'I thought you might love this artwork from Rowland Photography.',
    url: 'https://example.com/products/art',
  });

  const emailDom = loadProduct();
  const emailLink = emailDom.window.document.querySelector('[data-product-share]');
  assert.equal(typeof emailDom.window.navigator.share, 'undefined');
  assert.match(emailLink.href, /^mailto:/);
  assert.match(productSection, /Send this to a Friend Who ❤️ Loves Art/);
});

function loadLegacyProduct() {
  const legacyVariants = [
    { id: 101, options: ['Paper Print - Lustre 12x18'], price: 7500, available: true, featured_image: null },
    { id: 102, options: ['Paper Print - Photo Rag Matte 12x18'], price: 10000, available: true, featured_image: null },
    { id: 103, options: ['Framed 12x18 Black'], price: 24500, available: true, featured_image: null },
    { id: 104, options: ['Metal 12x18'], price: 27500, available: true, featured_image: null },
    { id: 105, options: ['Gallery Wrap 12x18'], price: 22500, available: true, featured_image: null },
  ];
  const sourceChoices = legacyVariants.map((variant, index) => `<input type="radio" id="legacy-${index}" name="option-1" value="${variant.options[0]}" ${index === 2 ? 'checked' : ''}><label for="legacy-${index}">${variant.options[0]}</label>`).join('');
  const html = `<!doctype html><html><body>
    <section data-product data-finish-option="finish" data-frame-option="frame" data-mat-option="mat" data-money-format="\${{amount}}">
      <script type="application/json" data-product-json>${JSON.stringify(legacyVariants)}</script>
      <form id="legacy-product-form" action="/cart/add">
        <input name="id" value="103">
        <div data-whcc-picker>
          <fieldset class="option-group option-group--finish"><span data-whcc-finish-selected></span><div class="option-values" data-whcc-finishes></div></fieldset>
          <fieldset class="option-group option-group--paper-type" data-whcc-paper-type hidden><span data-whcc-paper-type-selected></span><div class="option-values" data-whcc-paper-types></div><p class="paper-print-size-note">Paper prints are currently available in 12×18 size.</p></fieldset>
          <fieldset class="option-group option-group--size" data-whcc-size-group><span data-whcc-size-selected></span><div class="option-values" data-whcc-sizes></div></fieldset>
        </div>
        <fieldset data-option-index data-option-name="Title" data-option-kind="finish" data-whcc-source hidden>${sourceChoices}</fieldset>
        <button data-add-to-cart>Add to cart</button>
      </form>
      <div data-price></div>
    </section>
  </body></html>`;
  const dom = new JSDOM(html, { url: 'https://example.com/products/glade-creek-grist-mill', runScripts: 'outside-only' });
  dom.window.requestAnimationFrame = (callback) => { callback(); return 1; };
  dom.window.eval(themeScript);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded', { bubbles: true }));
  return dom;
}

function select(dom, name, value) {
  const input = [...dom.window.document.querySelectorAll(`input[name="${name}"]`)].find((candidate) => candidate.value === value);
  input.checked = true;
  input.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
}

test('product finish and size selections update mat, price, variant, and previews', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  const frame = document.querySelector('[data-frame-preview]');
  const caption = document.querySelector('[data-finish-caption]');
  const variantId = document.querySelector('input[name="id"]');
  const add = document.querySelector('[data-add-to-cart]');

  assert.equal(frame.classList.contains('mat-1-5'), true);
  assert.equal(frame.style.getPropertyValue('--mat-width'), 'clamp(14px, 3.4vw, 35px)');
  assert.equal(document.querySelector('[data-main-image]').src, 'https://example.com/art.jpg');
  assert.equal(document.querySelector('[data-framed-layout="wall"]').dataset.framedOpeningScaleX, '1.0000');
  assert.equal(document.querySelector('[data-framed-layout="wall"] .framed-preview__art-panel').style.width, '56.7%');
  assert.match(caption.textContent, /1\.5-inch double-white mat/);
  assert.equal(variantId.value, '1');
  assert.equal(document.querySelector('[data-price]').textContent, '$245');

  select(dom, 'Size', '16x24');
  assert.equal(frame.classList.contains('mat-2'), true);
  assert.equal(frame.classList.contains('mat-1-5'), false);
  assert.match(caption.textContent, /2-inch double-white mat/);
  assert.equal(variantId.value, '2');
  assert.equal(frame.style.getPropertyValue('--mat-width'), 'clamp(14px, 3.4vw, 35px)');
  assert.equal(document.querySelector('[data-main-image]').src, 'https://example.com/art.jpg');
  assert.equal(document.querySelector('[data-framed-layout="edge"]').dataset.framedOpeningScaleX, '1.0000');

  select(dom, 'Size', '24x36');
  assert.equal(variantId.value, '6');
  assert.equal(frame.style.getPropertyValue('--mat-width'), 'clamp(9.33px, 2.27vw, 23.33px)');
  assert.equal(frame.style.getPropertyValue('--frame-width'), 'clamp(5px, 0.9vw, 9px)');
  assert.equal(document.querySelector('[data-main-image]').src, 'https://example.com/art.jpg');
  assert.equal(document.querySelector('[data-framed-layout="wall"]').dataset.framedOpeningScaleX, '1.0667');
  assert.equal(document.querySelector('[data-framed-layout="wall"]').dataset.framedOpeningScaleY, '1.1111');
  assert.equal(document.querySelector('[data-framed-layout="wall"] .framed-preview__art-panel').style.width, '60.48%');
  assert.equal(document.querySelector('[data-framed-layout="edge"] .framed-preview__art-panel').style.width, '80.22%');

  select(dom, 'Size', '16x24');
  select(dom, 'Finish', 'Metal');
  assert.equal(frame.classList.contains('is-metal'), true);
  assert.equal(frame.classList.contains('has-mat'), false);
  assert.equal(document.querySelector('[data-metal-lifestyle]').hidden, false);
  assert.equal(document.querySelector('[data-framed-preview]').hidden, true);
  assert.equal(variantId.value, '5');
  assert.equal(add.disabled, true);
  assert.equal(add.textContent, 'Sold out');

  select(dom, 'Size', '12x18');
  select(dom, 'Finish', 'Gallery Wrap');
  assert.equal(frame.classList.contains('is-canvas'), true);
  assert.equal(document.querySelector('[data-gallery-wrap-preview]').hidden, false);
  assert.equal(document.querySelector('[data-metal-lifestyle]').hidden, true);
  assert.equal(variantId.value, '4');
  assert.equal(add.disabled, false);
});

test('product initialization is idempotent when Shopify reloads a section', () => {
  const dom = loadProduct();
  const root = dom.window.document.querySelector('[data-product]');
  dom.window.document.dispatchEvent(new dom.window.Event('shopify:section:load'));
  assert.equal(root.dataset.productReady, '1');
  select(dom, 'Finish', 'Metal');
  assert.equal(dom.window.document.querySelector('input[name="id"]').value, '3');
});

test('paper print choices use the 12x18 bordered-paper preview and correct variant', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  const paperButton = document.querySelector('[data-paper-finish-button]');
  assert.equal(paperButton.querySelector('strong').textContent, 'Paper');
  assert.equal(paperButton.querySelector('small').textContent, 'Archival & Classic');
  assert.equal(paperButton, document.querySelector('[data-option-kind="finish"] .option-choice-button'));
  paperButton.click();
  assert.equal(document.querySelector('input[name="id"]').value, '8');
  assert.equal(paperButton.getAttribute('aria-pressed'), 'true');
  assert.equal(document.querySelector('[data-paper-type-group]').hidden, false);
  assert.equal(document.querySelector('[data-paper-type-group] .option-group__step').textContent, '02');
  assert.equal(document.querySelector('[data-paper-type-group] .option-group__title').textContent, 'Choose your type');
  assert.equal(document.querySelector('[data-paper-finish-value="Paper Print - Lustre"] small').textContent, 'Rich Color & Clarity');
  assert.equal(document.querySelector('[data-paper-finish-value="Paper Print - Photo Rag Matte"] small').textContent, 'Museum Quality Elegance');
  assert.equal(document.querySelector('[data-option-kind="size"]').hidden, true);
  assert.match(document.querySelector('.paper-print-size-note').textContent, /currently available in 12\u00d718 size/);
  assert.equal(document.querySelector('[data-frame-preview]').classList.contains('is-paper'), true);
  assert.match(document.querySelector('[data-finish-caption]').textContent, /white border preview/);
  assert.match(document.querySelector('[data-finish-note]').textContent, /approximately ⅜-inch or wider white border/);
  assert.deepEqual([...document.querySelector('[data-mobile-size-select]').options].map((option) => option.value), ['12x18']);

  document.querySelector('[data-paper-finish-value="Paper Print - Photo Rag Matte"]').click();
  assert.equal(document.querySelector('input[name="id"]').value, '9');
  assert.equal(document.querySelector('[data-price]').textContent, '$100');
  assert.equal(document.querySelector('[data-paper-type-selected]').textContent, 'Photo Rag Matte');

  select(dom, 'Finish', 'Framed');
  assert.equal(document.querySelector('[data-paper-type-group]').hidden, true);
  assert.equal(document.querySelector('[data-option-kind="size"]').hidden, false);
});

test('paper Lustre is the default only when paper is offered and no variant link is supplied', () => {
  const paperDom = loadProduct({ url: 'https://example.com/products/art' });
  const paperDocument = paperDom.window.document;
  assert.equal(paperDocument.querySelector('input[name="id"]').value, '8');
  assert.equal(paperDocument.querySelector('[data-price]').textContent, '$75');
  assert.equal(paperDocument.querySelector('[data-paper-finish-button]').getAttribute('aria-pressed'), 'true');
  assert.equal(paperDocument.querySelector('[data-paper-type-group]').hidden, false);
  assert.equal(paperDocument.querySelector('[data-paper-type-selected]').textContent, 'Lustre');
  assert.equal(paperDocument.querySelector('[data-option-kind="size"]').hidden, true);

  const framedDom = loadProduct({
    url: 'https://example.com/products/art',
    productVariants: variants.filter((variant) => !/Paper Print/.test(variant.options[0])),
  });
  assert.equal(framedDom.window.document.querySelector('input[name="id"]').value, '1');
  assert.equal(framedDom.window.document.querySelector('[data-price]').textContent, '$245');
});

test('legacy combined-title products group paper finishes before the size selector', () => {
  const dom = loadLegacyProduct();
  const document = dom.window.document;
  const finishLabels = [...document.querySelectorAll('[data-whcc-finishes] label strong')].map((node) => node.textContent);
  assert.deepEqual(finishLabels, ['Paper', 'Framed', 'Metal', 'Gallery Wrap']);
  assert.equal(document.querySelector('input[name="id"]').value, '101');
  assert.equal(document.querySelector('[data-paper-finish-button]'), null);
  assert.equal(document.querySelector('[data-whcc-paper-type]').hidden, false);
  assert.equal(document.querySelector('[data-whcc-size-group]').hidden, true);
  assert.deepEqual([...document.querySelectorAll('[data-whcc-paper-types] label strong')].map((node) => node.textContent), ['Lustre', 'Photo Rag Matte']);
  assert.equal(document.querySelector('[data-whcc-paper-types] label small').textContent, 'Rich Color & Clarity');

  const photoRag = [...document.querySelectorAll('[data-whcc-paper-types] input')].find((input) => input.value === 'Photo Rag Matte');
  photoRag.click();
  assert.equal(document.querySelector('input[name="id"]').value, '102');
  assert.equal(document.querySelector('[data-whcc-paper-type-selected]').textContent, 'Photo Rag Matte');

  const framed = [...document.querySelectorAll('[data-whcc-finishes] input')].find((input) => input.value === 'Framed');
  framed.click();
  assert.equal(document.querySelector('[data-whcc-paper-type]').hidden, true);
  assert.equal(document.querySelector('[data-whcc-size-group]').hidden, false);
  assert.equal(document.querySelector('input[name="id"]').value, '103');
});

test('cart form preserves Shopify variant IDs larger than JavaScript safe integers', () => {
  const exactId = '69183620120945';
  const largeIdVariants = variants.map((variant) => variant.id === 1 ? { ...variant, id: exactId } : variant);
  const dom = loadProduct({
    url: `https://example.com/products/art?variant=${exactId}`,
    productVariants: largeIdVariants,
  });
  assert.equal(dom.window.document.querySelector('input[name="id"]').value, exactId);
});

test('finish-specific sizes stay selectable without exposing unsupported combinations', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  const size40 = [...document.querySelectorAll('input[name="Size"]')].find((input) => input.value === '40x60');

  assert.equal(size40.disabled, true);
  assert.equal(size40.nextElementSibling.hidden, true);
  assert.equal(size40.nextElementSibling.classList.contains('is-incompatible'), true);
  const mobileSelect = document.querySelector('[data-mobile-size-select]');
  assert.deepEqual([...mobileSelect.options].map((option) => option.value), ['12x18', '16x24', '24x36']);

  select(dom, 'Finish', 'Gallery Wrap');
  assert.equal(size40.disabled, false);
  assert.equal(size40.nextElementSibling.hidden, false);
  assert.equal(size40.nextElementSibling.classList.contains('is-incompatible'), false);
  assert.deepEqual([...mobileSelect.options].map((option) => option.value), ['12x18', '40x60']);
  select(dom, 'Size', '40x60');
  assert.equal(document.querySelector('input[name="id"]').value, '7');
  assert.equal(document.querySelector('[data-price]').textContent, '$1500');
  assert.equal(document.querySelector('[data-gallery-wrap-layout="room"]').style.getPropertyValue('--gallery-room-art-width'), '59.500%');

  select(dom, 'Finish', 'Metal');
  assert.equal(document.querySelector('input[name="id"]').value, '3');
  assert.equal([...document.querySelectorAll('input[name="Size"]')].find((input) => input.checked).value, '12x18');
  assert.equal(size40.disabled, true);
  assert.equal(size40.nextElementSibling.hidden, true);
  assert.equal(size40.nextElementSibling.classList.contains('is-incompatible'), true);
  assert.equal(mobileSelect.value, '12x18');
});

test('gallery wrap room preview retains portrait proportions when cloned into the lightbox', () => {
  assert.match(
    themeStyles,
    /\[data-gallery-wrap-orientation="portrait"\]\s+\.gallery-room__panel\s*\{[^}]*aspect-ratio:\s*2\s*\/\s*3;/s,
  );
  assert.match(
    themeStyles,
    /\[data-gallery-wrap-orientation="landscape"\]\s+\.gallery-room__panel\s*\{\s*aspect-ratio:\s*3\s*\/\s*2;/,
  );
});

test('portrait gallery wrap artwork reaches every front-face corner', () => {
  assert.match(
    themeScript,
    /else if \(isPortrait\) points = \[\[0\.2814, 0\.0848\], \[0\.7036, 0\.0241\], \[0\.7036, 0\.8643\], \[0\.2814, 0\.8205\]\];/,
  );
});

test('portrait gallery wrap mockup follows the visible canvas face without covering hands', () => {
  assert.match(
    themeScript,
    /else if \(isPortrait\) points = \[\[0\.2832, 0\.0866\], \[0\.7036, 0\.0259\], \[0\.7036, 0\.8652\], \[0\.2832, 0\.8196\]\];/,
  );
});

test('oversized portrait gallery wrap leaves wall space above the artwork', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  const roomVisual = document.querySelector('[data-gallery-wrap-layout="room"]');
  roomVisual.dataset.galleryWrapOrientation = 'portrait';

  select(dom, 'Finish', 'Gallery Wrap');
  select(dom, 'Size', '40x60');

  assert.equal(roomVisual.hasAttribute('data-gallery-wrap-oversized-portrait'), true);
  assert.equal(roomVisual.style.getPropertyValue('--gallery-room-art-width'), '26.000%');
  assert.match(
    themeStyles,
    /\[data-gallery-wrap-oversized-portrait\]\s+\.gallery-room__panel\s*\{[^}]*top:\s*1\.5%;[^}]*bottom:\s*auto;/s,
  );

  select(dom, 'Size', '12x18');
  assert.equal(roomVisual.hasAttribute('data-gallery-wrap-oversized-portrait'), false);
  assert.equal(roomVisual.style.getPropertyValue('--gallery-room-art-width'), '11.900%');
});

test('mobile size dropdown selects the same Shopify variant as desktop controls', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  select(dom, 'Finish', 'Gallery Wrap');
  const mobileSelect = document.querySelector('[data-mobile-size-select]');
  mobileSelect.value = '40x60';
  mobileSelect.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  assert.equal(document.querySelector('input[name="id"]').value, '7');
  assert.equal(document.querySelector('[data-price]').textContent, '$1500');
  assert.equal([...document.querySelectorAll('input[name="Size"]')].find((input) => input.checked).value, '40x60');
});

test('enlarged framed preview scales mat and frame to the selected physical size', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  const open = document.querySelector('[data-product-lightbox-open]');
  const preview = document.querySelector('[data-product-lightbox-preview]');
  const image = document.querySelector('[data-product-lightbox-image]');

  open.click();
  const firstMat = parseFloat(preview.style.getPropertyValue('--mat-width'));
  const firstFrame = parseFloat(preview.style.getPropertyValue('--frame-width'));
  const firstHeight = parseFloat(image.style.height);
  assert.ok(Math.abs((firstMat / firstHeight) - (1.5 / 12)) < 0.0001);
  assert.ok(Math.abs((firstFrame / firstHeight) - (0.5625 / 12)) < 0.0001);

  select(dom, 'Size', '24x36');
  open.click();
  const largeMat = parseFloat(preview.style.getPropertyValue('--mat-width'));
  const largeFrame = parseFloat(preview.style.getPropertyValue('--frame-width'));
  const largeHeight = parseFloat(image.style.height);
  assert.ok(Math.abs((largeMat / largeHeight) - (2 / 24)) < 0.0001);
  assert.ok(Math.abs((largeFrame / largeHeight) - (0.5625 / 24)) < 0.0001);
  assert.ok(largeHeight > firstHeight);
});

test('enlarged paper preview mirrors the minimum half-inch white border in the 12x18 print file', () => {
  const dom = loadProduct();
  const document = dom.window.document;
  document.querySelector('[data-paper-finish-button]').click();
  document.querySelector('[data-product-lightbox-open]').click();

  const preview = document.querySelector('[data-product-lightbox-preview]');
  const image = document.querySelector('[data-product-lightbox-image]');
  const borderX = parseFloat(preview.style.getPropertyValue('--paper-border-x'));
  const borderY = parseFloat(preview.style.getPropertyValue('--paper-border-y'));
  const imageWidth = parseFloat(image.style.width);
  const imageHeight = parseFloat(image.style.height);

  assert.equal(preview.classList.contains('is-paper'), true);
  assert.ok(Math.abs((borderY / imageHeight) - (0.5 / 11)) < 0.0001);
  assert.ok(Math.abs((borderX / imageWidth) - (0.75 / 16.5)) < 0.0001);
  assert.match(themeStyles, /\.frame-preview\.is-paper[\s\S]*background:\s*#fff/);
  assert.match(themeStyles, /padding:\s*var\(--paper-border-y[\s\S]*var\(--paper-border-x/);
  assert.match(themeStyles, /\.product-lightbox\s+\.frame-preview\.is-paper[\s\S]*padding:\s*0/);
  assert.match(themeStyles, /border-color:\s*#fff/);
  assert.match(themeStyles, /border-width:\s*var\(--paper-border-y[\s\S]*var\(--paper-border-x/);
  assert.equal(preview.style.getPropertyValue('--frame-color'), '#fff');
  assert.equal(preview.style.getPropertyValue('--mat-color'), '#fff');
});
