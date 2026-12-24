import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Just Released product badge remains limited to the five approved products', async () => {
  const product = await readFile(new URL('../sections/product.liquid', import.meta.url), 'utf8');
  const collection = await readFile(new URL('../sections/collection.liquid', import.meta.url), 'utf8');
  const productCard = await readFile(new URL('../snippets/product-card.liquid', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../assets/design.css', import.meta.url), 'utf8');
  assert.match(product, /flower-fire,small-against-eternity,where-the-light-finds-the-sea,stillness-and-motion,a-familiar-light/);
  assert.match(product, /<span class="product__release-badge">Just Released<\/span>/);
  assert.match(productCard, /flower-fire,small-against-eternity,where-the-light-finds-the-sea,stillness-and-motion,a-familiar-light/);
  assert.match(productCard, /if show_release_badge and just_released_handles contains product\.handle/);
  assert.match(productCard, /product__release-badge card__release-badge">Just Released/);
  assert.match(collection, /collection\.handle == 'all'/);
  assert.match(collection, /show_release_badge: show_gallery_release_badges/);
  assert.match(styles, /\.product__release-badge\s*\{/);
  assert.match(styles, /\.card__release-badge\s*\{/);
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

test('header omits the expired Christmas shipping cutoff', async () => {
  const [header, styles] = await Promise.all([
    text('sections/header.liquid'),
    text('assets/design.css'),
  ]);

  assert.match(header, /class="site-header__brand"/);
  assert.doesNotMatch(header, /christmas|shipping-cutoff|show_shipping_cutoff/i);
  assert.doesNotMatch(styles, /shipping-cutoff|site-header--with-cutoff/i);
});

test('editorial homepage leads with a three-room dissolve and accurate gallery claims', async () => {
  const [hero, dissolve, styles, templateSource] = await Promise.all([
    text('sections/editorial-homepage-hero.liquid'),
    text('assets/editorial-hero-dissolve.js'),
    text('assets/design.css'),
    text('templates/index.json'),
  ]);
  const template = parseShopifyJson(templateSource);
  const settings = template.sections.editorial_hero.settings;

  assert.equal(settings.product, 'frank-melville-mist');
  assert.equal(settings.image_asset, 'homepage-morning-mist-room.jpg');
  assert.equal(settings.caption_title, 'Morning Mist');
  assert.equal(settings.price_note, undefined);
  assert.equal(settings.image_asset_2, 'homepage-aspen-whispers-living-room.jpg');
  assert.equal(settings.slide_2_product, 'aspen-icm');
  assert.equal(settings.image_asset_3, 'homepage-sculpted-by-time-boardroom.jpg');
  assert.equal(settings.slide_3_product, 'lower-antelope-canyon-wide');
  assert.equal(settings.dissolve_seconds, 4);
  assert.doesNotMatch(hero, /Paper prints from \$75/);
  assert.equal((hero.match(/data-hero-dissolve-slide/g) || []).length, 3);
  assert.match(hero, /data-hero-dissolve-countdown/);
  assert.match(hero, /editorial-hero-dissolve\.js/);
  assert.match(dissolve, /setInterval/);
  assert.match(dissolve, /strokeDashoffset/);
  assert.match(dissolve, /prefers-reduced-motion/);
  assert.match(styles, /\.editorial-hero__slide\.is-active/);
  assert.match(styles, /\.editorial-hero__countdown-progress/);
  assert.match(hero, /Four museum-quality print formats/);
  assert.match(hero, /Select works available up to 40″ × 60″/);
  assert.match(styles, /\.editorial-hero\s*\{[^}]*grid-template-columns:/s);
  assert.match(styles, /@media \(max-width: 989px\)[\s\S]*?\.editorial-hero\s*\{\s*grid-template-columns:\s*1fr;/);
});

test('editorial homepage uses real products, filtered gallery paths, and live prices', async () => {
  const [feature, curated, styles, templateSource] = await Promise.all([
    text('sections/editorial-feature-story.liquid'),
    text('sections/editorial-curated-prints.liquid'),
    text('assets/design.css'),
    text('templates/index.json'),
  ]);
  const template = parseShopifyJson(templateSource);

  assert.deepEqual(template.order, [
    'editorial_hero', 'gallery_paths', 'feature_story', 'curated_prints',
    'print_formats', 'about_artist', 'business', 'journal',
  ]);
  assert.equal(template.sections.feature_story.settings.product, 'a-familiar-light');
  assert.equal(template.sections.gallery_paths.blocks.island.settings.product, 'democrat-point-bw');
  assert.equal(template.sections.gallery_paths.blocks.island.settings.link, '/collections/all/long-island');
  assert.equal(template.sections.gallery_paths.blocks.geometry.settings.link, '/collections/all/subject-cities-architecture');
  assert.deepEqual(
    template.sections.curated_prints.block_order.map((id) => template.sections.curated_prints.blocks[id].settings.product),
    ['winters-light', 'prominence', 'where-the-light-finds-the-sea'],
  );
  assert.equal(template.sections.curated_prints.blocks.wonderland.settings.subtitle, 'Setauket, Long Island');
  assert.equal(template.sections.curated_prints.settings.eyebrow, "The Collector's Edit");
  assert.equal(template.sections.curated_prints.settings.heading, 'Three photographs. Three distinct moods.');
  assert.equal(template.sections.curated_prints.settings.text, 'Selected for their light, atmosphere and sense of place—each is presented in my personal favorite format: a framed and matted print.');
  assert.equal(template.sections.curated_prints.blocks.prominence.settings.subtitle, 'Grand Teton National Park');
  assert.equal(template.sections.curated_prints.blocks.sea_light.settings.subtitle, 'Olympic National Park');
  assert.match(curated, /editorial-curated-card--featured/);
  assert.match(curated, /editorial-curated-card--supporting/);
  assert.match(curated, /editorial-curated-card--landscape/);
  assert.match(curated, /editorial-curated-card__frame/);
  assert.match(curated, /Framed &amp; matted prints from/);
  assert.doesNotMatch(curated, /if forloop\.first[^\n]*featured_label/);
  assert.match(styles, /\.editorial-curated-grid\s*\{[^}]*grid-template-columns:\s*repeat\(3,/s);
  assert.match(styles, /\.editorial-curated-card--supporting\s*\{[^}]*display:\s*block/s);
  assert.match(styles, /\.editorial-curated-card__media\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*3/s);
  assert.match(styles, /\.editorial-curated-card__media\s*\{[^}]*background:\s*transparent/s);
  assert.match(styles, /\.editorial-curated-card__copy,[\s\S]*text-align:\s*center/);
  assert.match(styles, /\.editorial-curated-card__frame\s*\{[^}]*border:/s);
  assert.match(styles, /\.editorial-curated-card__frame--portrait\s*\{[^}]*width:\s*min\(56%,\s*17rem\)/s);
  assert.match(styles, /\.editorial-curated-card__frame img,[\s\S]*border:[^;]*solid #fff/);
  assert.match(feature, /featured_product\.price_min \| money/);
  assert.match(curated, /24500 \| money/);
});

test('homepage explains all four print formats and retains artist, business, and journal paths', async () => {
  const [formats, business, journal, theme, templateSource, headerSource] = await Promise.all([
    text('sections/editorial-print-formats.liquid'),
    text('sections/editorial-business-feature.liquid'),
    text('sections/editorial-journal.liquid'),
    text('assets/theme.js'),
    text('templates/index.json'),
    text('sections/header-group.json'),
  ]);
  const template = parseShopifyJson(templateSource);
  const header = parseShopifyJson(headerSource).sections.header;
  const formatTitles = template.sections.print_formats.block_order.map(
    (id) => template.sections.print_formats.blocks[id].settings.title,
  );

  assert.deepEqual(formatTitles, ['Fine art paper', 'Framed prints', 'Gallery wraps', 'Metal prints']);
  assert.deepEqual(
    template.sections.print_formats.block_order.map((id) => template.sections.print_formats.blocks[id].settings.price),
    ['Paper starting at $75', 'Framed starting at $245', 'Gallery Wrap starting at $225', 'Metal starting at $275'],
  );
  assert.equal(template.sections.print_formats.blocks.paper.settings.image_asset, 'homepage-fine-art-paper-full-bleed.jpg');
  assert.equal(template.sections.about_artist.settings.button_link, '/pages/about');
  assert.equal(template.sections.business.settings.button_link, '/pages/art-for-business');
  assert.equal(template.sections.business.settings.image_asset, 'homepage-art-for-business-rustic-lobby.jpg');
  assert.equal(template.sections.journal.settings.blog, 'behind-the-lens');
  assert.equal(header.settings.show_cart, true);
  assert.equal(header.blocks.collections.settings.link, '/#homepage-collections');
  assert.match(formats, /routes\.all_products_collection_url/);
  assert.match(business, /Artwork shown in an illustrative interior/);
  assert.match(journal, /journal\.articles limit: 9/);
  assert.match(journal, /data-journal-track/);
  assert.match(journal, /data-journal-prev/);
  assert.match(journal, /data-journal-next/);
  assert.match(theme, /querySelectorAll\('\[data-journal-card\]'\)/);
});

test('mobile homepage stays compact, photograph-led, and fully navigable', async () => {
  const [layout, hero, feature, curated, styles, theme, templateSource] = await Promise.all([
    text('layout/theme.liquid'),
    text('sections/editorial-homepage-hero.liquid'),
    text('sections/editorial-feature-story.liquid'),
    text('sections/editorial-curated-prints.liquid'),
    text('assets/design.css'),
    text('assets/theme.js'),
    text('templates/index.json'),
  ]);
  const template = parseShopifyJson(templateSource);

  assert.match(layout, /<body class="template-\{\{ template\.name \| handle \}\}">/);
  assert.equal(template.sections.editorial_hero.settings.mobile_text, 'Bring the quiet beauty of extraordinary places home.');
  assert.match(hero, /editorial-hero__text--mobile/);
  assert.match(hero, /editorial-proof__mobile/);
  assert.match(feature, /editorial-feature__story--mobile/);
  assert.match(curated, /data-curated-track/);
  assert.match(curated, /tabindex="0" role="region"/);
  assert.match(styles, /@media \(max-width: 749px\)[\s\S]*?\.editorial-hero__visual\s*\{\s*order:\s*-1;/);
  assert.match(styles, /#homepage-collections[\s\S]*?\.editorial-paths\s*\{\s*grid-template-columns:\s*repeat\(2,/);
  assert.match(styles, /\.editorial-curated-grid\s*\{[\s\S]*?overflow-x:\s*auto;[\s\S]*?scroll-snap-type:\s*x mandatory;/);
  assert.match(styles, /\.editorial-formats\s*\{\s*grid-template-columns:\s*repeat\(2,/);
  assert.match(styles, /\.editorial-journal-section \.editorial-section__header\s*\{[\s\S]*?grid-template-columns:\s*max-content minmax\(0, 1fr\);/);
  assert.match(styles, /\.editorial-journal-section \.editorial-section__header \.editorial-journal__heading--mobile\s*\{[\s\S]*?font-size:\s*1rem;[\s\S]*?white-space:\s*nowrap;/);
  assert.match(styles, /\.editorial-journal-track\s*\{[\s\S]*?overflow-x:\s*auto;[\s\S]*?scroll-snap-type:\s*x mandatory;/);
  assert.match(styles, /\.editorial-journal-card\s*\{\s*display:\s*block;\s*flex:\s*0 0 82%;/);
  assert.match(styles, /\.template-index \.site-footer__project-inquiry\s*\{\s*display:\s*none;/);
  assert.match(theme, /function initCuratedCarousel/);
  assert.match(theme, /event\.key === 'ArrowRight'/);
  assert.match(theme, /direction \* stepWidth\(\)/);
});

test('theme tooling excludes notification templates from Shopify operations', async () => {
  const shopifyIgnore = await text('.shopifyignore');
  const themeCheck = await text('.theme-check.yml');
  assert.match(shopifyIgnore, /^email-templates$/m);
  assert.match(themeCheck, /email-templates\/\*\*/);
});

test('paper print product details promise and preview full-bleed production', async () => {
  const [templateSource, styles, theme] = await Promise.all([
    text('templates/product.json'),
    text('assets/base.css'),
    text('assets/theme.js'),
  ]);
  const template = parseShopifyJson(templateSource);
  const details = template.sections.main.blocks.details.settings.text;

  assert.match(details, /Paper prints are produced full bleed/);
  assert.doesNotMatch(details, /white border/i);
  assert.match(theme, /Paper print · 12x18 full-bleed preview/);
  assert.match(theme, /extending to every edge of the paper/);
  assert.match(styles, /\.frame-preview\.is-paper\s*\{[^}]*padding:\s*0;[^}]*background:\s*transparent;/s);
  assert.match(styles, /\.product-lightbox \.frame-preview\.is-paper\s*\{[^}]*border:\s*0;/s);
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

test('Field Journal stories use an image-led editorial reading experience', async () => {
  const [article, styles] = await Promise.all([
    text('sections/article.liquid'),
    text('assets/base.css'),
  ]);

  assert.match(article, /class="field-journal-story section"/);
  assert.match(article, /article\.excerpt/);
  assert.match(article, /Words and photographs by/);
  assert.match(article, /blog\.previous_article/);
  assert.match(article, /blog\.next_article/);
  assert.match(article, /class="article-story-footer__back link-arrow"/);
  assert.match(styles, /\.article-header h1\s*\{[\s\S]*?font-size:\s*calc\(clamp\(2\.65rem, 6\.4vw, 5\.8rem\)/);
  assert.match(styles, /\.article-reading-column\s*\{[^}]*var\(--article-measure\)/);
  assert.match(styles, /\.article__content > div\s*\{\s*width:\s*100% !important;/);
  assert.match(styles, /\.article__hero img\s*\{[^}]*height:\s*auto;[^}]*object-fit:\s*contain;/);
  assert.match(styles, /\.article__content blockquote\s*\{[\s\S]*?border-left:\s*2px solid var\(--color-accent\)/);
  assert.match(styles, /@media \(max-width: 749px\)[\s\S]*?\.article-story-nav\s*\{\s*grid-template-columns:\s*1fr;/);
});

test('Field Journal signatures remain transparent across article-authored markup', async () => {
  const styles = await text('assets/base.css');

  assert.match(styles, /img\[src\*="joseph-signature"\]\s*\{\s*background:\s*transparent !important;/);
  assert.match(styles, /:has\(> img\[src\*="joseph-signature"\]\)\s*\{\s*background:\s*transparent !important;/);
});

test('Field Journal landing page uses the mountain Behind the Lens banner', async () => {
  const blog = await text('sections/blog.liquid');

  assert.match(blog, /field-journal-behind-the-lens-mountain\.jpg/);
  assert.match(blog, /Snow-covered mountain beneath a blue sky/);
  assert.doesNotMatch(blog, /field-journal-behind-the-lens-banner\.png/);
});
