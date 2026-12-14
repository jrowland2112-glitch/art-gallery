import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Just Released product badge remains limited to the five approved products', async () => {
  const product = await readFile(new URL('../sections/product.liquid', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../assets/design.css', import.meta.url), 'utf8');
  assert.match(product, /flower-fire,small-against-eternity,where-the-light-finds-the-sea,stillness-and-motion,a-familiar-light/);
  assert.match(product, /<span class="product__release-badge">Just Released<\/span>/);
  assert.match(styles, /\.product__release-badge\s*\{/);
});

async function text(path) {
  return readFile(new URL(`../${path}`, import.meta.url), 'utf8');
}

function parseShopifyJson(source) {
  return JSON.parse(source.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, ''));
}

test('required Shopify app embeds remain enabled in versioned settings', async () => {
  const settings = parseShopifyJson(await text('config/settings_data.json'));
  const enabledTypes = Object.values(settings.current.blocks || {})
    .filter((block) => block.disabled !== true)
    .map((block) => block.type);
  assert.ok(enabledTypes.some((type) => type.startsWith('shopify://apps/judge-me-reviews/')));
  assert.ok(enabledTypes.some((type) => type.startsWith('shopify://apps/forms/')));
});

test('brand favicon has a theme asset fallback', async () => {
  const themeLayout = await text('layout/theme.liquid');
  assert.match(themeLayout, /settings\.favicon/);
  assert.match(themeLayout, /rowland-photography-favicon\.png/);
});

test('header shows the editable Christmas shipping cutoff beside the logo', async () => {
  const [header, styles] = await Promise.all([
    text('sections/header.liquid'),
    text('assets/design.css'),
  ]);

  assert.match(header, /class="site-header__brand"/);
  assert.match(header, /show_christmas_cutoff/);
  assert.match(header, /"default": "Christmas Shipping Cutoff"/);
  assert.match(header, /"default": "Monday December 14th"/);
  assert.match(header, /"default": "Christmas Shipping Cutoff 12\/14\/26"/);
  assert.doesNotMatch(header, /icon-holly/);
  assert.match(styles, /\.site-header__shipping-cutoff\s*\{[^}]*color:\s*#a32626;/s);
  assert.match(header, /class="site-header__shipping-cutoff-mobile-bar"/);
  assert.match(styles, /@media \(max-width: 749px\)[\s\S]*?\.site-header__shipping-cutoff-mobile-bar\s*\{[^}]*display:\s*block;[^}]*width:\s*100vw;/s);
});

test('homepage slideshow shows the paper-print starting price beside each subtitle', async () => {
  const [section, styles, templateSource] = await Promise.all([
    text('sections/slideshow.liquid'),
    text('assets/design.css'),
    text('templates/index.json'),
  ]);
  const template = parseShopifyJson(templateSource);

  assert.equal(template.sections.latest.settings.price_note, '| Paper Prints starting at $75.00');
  assert.match(section, /<em class="slideshow__price-note">\{\{ section\.settings\.price_note \}\}<\/em>/);
  assert.match(section, /"id": "price_note", "label": "Price note beside each subtitle"/);
  assert.match(styles, /\.slideshow__price-note\s*\{[^}]*font-style:\s*italic;/);
});

test('homepage slideshow leads with A Familiar Light and its Montauk location', async () => {
  const template = parseShopifyJson(await text('templates/index.json'));
  const slideshow = template.sections.latest;
  const firstBlockId = slideshow.block_order[0];
  const firstSlide = slideshow.blocks[firstBlockId].settings;

  assert.equal(firstBlockId, 'a_familiar_light');
  assert.equal(firstSlide.image, 'shopify://shop_images/a-familiar-light-12b97dc80f6c.jpg');
  assert.equal(firstSlide.badge, 'Just Released');
  assert.equal(firstSlide.title, 'A Familiar Light');
  assert.equal(firstSlide.subtitle, 'Montauk Point, Long Island');
  assert.equal(firstSlide.link, 'shopify://products/a-familiar-light');
  assert.equal(slideshow.settings.price_note, '| Paper Prints starting at $75.00');
});

test('Art That Transcends shows product titles and the framed-print starting price', async () => {
  const [section, styles, templateSource] = await Promise.all([
    text('sections/art-transcends.liquid'),
    text('assets/design.css'),
    text('templates/index.json'),
  ]);
  const template = parseShopifyJson(templateSource);

  assert.equal(template.sections.art_transcends.settings.price_line, '12x18 Gallery Frame and Mat starting at $245');
  assert.match(section, /block\.settings\.title \| default: featured_product\.title/);
  assert.match(section, /class="art-transcends__title"/);
  assert.match(section, /class="art-transcends__price"/);
  assert.match(styles, /\.art-transcends__caption\s*\{/);
  assert.match(styles, /\.art-transcends__price\s*\{[^}]*font-style:\s*italic;/);
  assert.match(styles, /\.art-transcends__tagline\s*\{[^}]*font-size:\s*clamp\(1\.35rem,\s*2\.2vw,\s*1\.8rem\);/s);
});

test('homepage gallery announcement sits above the slideshow', async () => {
  const [section, styles, templateSource] = await Promise.all([
    text('sections/gallery-announcement.liquid'),
    text('assets/design.css'),
    text('templates/index.json'),
  ]);
  const template = parseShopifyJson(templateSource);
  const settings = template.sections.gallery_announcement.settings;

  assert.deepEqual(template.order.slice(0, 3), ['gallery_announcement', 'latest', 'journal']);
  assert.equal(settings.finish, 'Canvas Gallery Wrap');
  assert.equal(settings.heading, 'New at the Gallery');
  assert.equal(settings.text, 'Transform your space with the striking presence of gallery-wrapped canvas. Now available for nearly every photograph in the collection.');
  assert.equal(settings.price, '$1,500');
  assert.equal(settings.shipping, 'Free Shipping');
  assert.match(section, /gallery-announcement__shipping-prefix[^>]*>with</);
  assert.match(section, /<strong class="gallery-announcement__shipping">/);
  assert.match(section, /<a href="\{\{ routes\.all_products_collection_url \}\}">GALLERY<\/a>/);
  assert.match(styles, /\.gallery-announcement__text a\s*\{[^}]*text-transform:\s*uppercase;/s);
  assert.match(section, /"presets":\s*\[/);
  assert.match(section, /class="gallery-announcement__finish"/);
  assert.match(styles, /\.gallery-announcement\s*\{[^}]*background:\s*#1f1b18;/s);
  assert.match(styles, /\.gallery-announcement__message\s*\{[^}]*max-width:\s*none;/);
  assert.match(styles, /--gallery-gold:\s*#d4b483;/);
  assert.match(styles, /\.gallery-announcement-section\s*\{[^}]*padding-top:\s*clamp\(0\.65rem,\s*1\.2vw,\s*1rem\);/s);
  assert.doesNotMatch(styles, /\.gallery-announcement[^}]*var\(--color-highlight\)/s);
  assert.match(section, /gallery-announcement__heading[\s\S]*gallery-announcement__format-divider[\s\S]*gallery-announcement__featured-size/);
  assert.match(styles, /\.gallery-announcement__format\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*0\.9fr\)\s*1px\s*minmax\(0,\s*1\.1fr\)/s);
  assert.match(styles, /\.gallery-announcement__heading\s*\{[^}]*font-size:\s*clamp\(1\.1rem,\s*1\.65vw,\s*1\.45rem\);[^}]*font-weight:\s*800;/s);
  assert.match(styles, /@media \(max-width: 749px\)[\s\S]*?\.gallery-announcement\s*\{[^}]*grid-template-columns:\s*1fr;/);
});

test('theme tooling excludes notification templates from Shopify operations', async () => {
  const shopifyIgnore = await text('.shopifyignore');
  const themeCheck = await text('.theme-check.yml');
  assert.match(shopifyIgnore, /^email-templates$/m);
  assert.match(themeCheck, /email-templates\/\*\*/);
});

test('retired provider and invalid CSS variables cannot return unnoticed', async () => {
  const [theme, css, packageJson] = await Promise.all([
    text('assets/theme.js'),
    text('assets/base.css'),
    text('package.json'),
  ]);
  assert.doesNotMatch(theme, /finerworks/i);
  assert.doesNotMatch(css, /rgba\(var\(--color-/);
  assert.doesNotMatch(css, /--font-heading-family/);
  assert.doesNotMatch(packageJson, /finerworks/i);
});

test('product JSON serializes variant IDs as strings for Shopify cart safety', async () => {
  const product = await text('sections/product.liquid');
  assert.match(product, /"id":\s*\{\{\s*variant\.id\s*\|\s*append:\s*''\s*\|\s*json\s*\}\}/);
  assert.doesNotMatch(product, /data-product-json>\s*\{\{\s*product\.variants\s*\|\s*json/);
});

test('merchant descriptions stay within Google recommended length', async () => {
  const structuredData = await text('snippets/product-merchant-structured-data.liquid');
  assert.match(structuredData, /merchant_description\.size > 1000/);
  assert.match(structuredData, /truncate:\s*997,\s*''\s*\|\s*append:\s*'\.\.\.'/);
});

test('gallery filters stay compact and combinable across screen sizes', async () => {
  const [collection, css, theme] = await Promise.all([
    text('sections/collection.liquid'),
    text('assets/base.css'),
    text('assets/theme.js'),
  ]);
  assert.equal((collection.match(/data-gallery-filter/g) || []).length, 5);
  assert.match(collection, /data-gallery-filters/);
  assert.match(collection, />Location<\/label>[\s\S]*?>Subject<\/label>[\s\S]*?>Orientation<\/label>[\s\S]*?>Color<\/label>/);
  assert.match(css, /\.gallery-filters \{[\s\S]*?grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
  assert.match(css, /@media \(max-width: 749px\)[\s\S]*?\.gallery-filters \{ grid-template-columns: 1fr;/);
  assert.match(theme, /function initGalleryFilters/);
  assert.match(theme, /selects\.map\([\s\S]*?\.filter\(Boolean\)/);
});

test('legacy Title-option products retain the live frame preview', async () => {
  const product = await text('sections/product.liquid');
  assert.match(product, /data-frame-preview/);
  assert.doesNotMatch(product, /assign use_frame_preview = false/);
});

test('search result artwork does not add colored media blocks', async () => {
  const css = await text('assets/base.css');
  assert.match(css, /\.search-results__grid \.card__media \{[^}]*background: transparent;/);
});
