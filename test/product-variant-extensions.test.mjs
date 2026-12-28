import test from 'node:test';
import assert from 'node:assert/strict';

import {
  GALLERY_WRAP_40X60,
  PAPER_PRINT_12X18,
  PAPER_PRINT_LUSTRE_12X18,
  PAPER_PRINT_PHOTO_RAG_12X18,
  PRODUCT_VARIANT_EXTENSIONS,
  variantsForProduct,
} from '../scripts/lib/product-variant-extensions.mjs';

test('40x60 gallery wrap extension is limited to explicitly approved products', () => {
  assert.deepEqual(Object.keys(PRODUCT_VARIANT_EXTENSIONS).sort(), [
    'a-familiar-light',
    'a-garden-forged-in-fire',
    'a-landscape-twice-told',
    'an-elegy-in-amber',
    'ascending-toward-the-light',
    'aspen-icm',
    'bandon-beach-sunset',
    'bass-harbor-lighthouse',
    'bear-in-water-looking-at-me-vertical-for-frame',
    'bermuda-sunset',
    'between-the-sun-and-moon',
    'bird-on-pier-color',
    'brooklyn-bridge-wires',
    'canoes-on-lake-moraine',
    'capitola-wharf',
    'christine-falls',
    'close-up-mill-10-20-26',
    'columns-of-commerce',
    'couple-under-sunset-robert-moses-2-21-26',
    'dance-of-the-banff-birches',
    'democrat-point-bw',
    'enchantment-wide',
    'energy-abstract',
    'fallingwater',
    'fire-and-light',
    'flight-of-the-pelicans',
    'frank-melville-mist',
    'galadriel-s-path',
    'gamecock-cottage',
    'glade-creek-grist-mill',
    'grand-canyon-layers',
    'grand-central-moment',
    'harmony',
    'imagine',
    'jenne-farm-classic',
    'life-finds-a-way',
    'light',
    'lower-antelope-canyon-wide',
    'montauk-point-bw',
    'moonrise-over-yosemite-valley',
    'mountain-light',
    'natural-bridges-long-exposure',
    'path-into-the-woods',
    'plane-and-sunburst',
    'ponytail-falls',
    'prominence',
    'quiet-defiance',
    'reeds-against-sky',
    'ricketts-glen-waterfall-vertical',
    'river-hdr',
    'stillness-and-motion',
    'stream-in-woods',
    'sunrise-at-wonderland',
    'suns-first-kiss',
    'sunset-reflections',
    'the-architecture-of-eternity',
    'the-geometry-of-light',
    'the-mall-nyc',
    'the-poetry-of-water-and-stone',
    'the-unhurried-west',
    'through-the-window-of-time',
    'times-square',
    'vertical-sailboat',
    'washington-monument-framed',
    'we-are-star-stuff',
    'west-meadow-fire-sunset',
    'whale-tail',
    'where-the-light-finds-the-sea',
    'where-the-wind-can-wait',
    'winters-light',
  ]);
  assert.deepEqual(variantsForProduct([], 'winters-light'), [...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]);
  assert.deepEqual(variantsForProduct([], 'imagine'), [...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]);
  assert.deepEqual(variantsForProduct([], 'harmony'), [...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]);
  assert.deepEqual(variantsForProduct([], 'energy-abstract'), [...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]);
  assert.deepEqual(variantsForProduct([], 'light'), [...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['a-familiar-light'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['a-garden-forged-in-fire'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['aspen-icm'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['a-landscape-twice-told'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['bass-harbor-lighthouse'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['bear-in-water-looking-at-me-vertical-for-frame'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['bermuda-sunset'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['between-the-sun-and-moon'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['brooklyn-bridge-wires'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['capitola-wharf'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['christine-falls'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['close-up-mill-10-20-26'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['columns-of-commerce'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['couple-under-sunset-robert-moses-2-21-26'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['river-hdr'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['reeds-against-sky'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['jenne-farm-classic'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['life-finds-a-way'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['lower-antelope-canyon-wide'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['suns-first-kiss'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['an-elegy-in-amber'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['ascending-toward-the-light'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-geometry-of-light'][0], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['plane-and-sunburst'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['ponytail-falls'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['prominence'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['dance-of-the-banff-birches'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['democrat-point-bw'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['enchantment-wide'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['fallingwater'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['fire-and-light'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['frank-melville-mist'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['sunset-reflections'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['west-meadow-fire-sunset'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['stream-in-woods'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['sunrise-at-wonderland'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-architecture-of-eternity'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['where-the-wind-can-wait'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['where-the-light-finds-the-sea'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['gamecock-cottage'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['quiet-defiance'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['ricketts-glen-waterfall-vertical'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['canoes-on-lake-moraine'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['flight-of-the-pelicans'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['galadriel-s-path'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['times-square'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['vertical-sailboat'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['moonrise-over-yosemite-valley'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['natural-bridges-long-exposure'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['path-into-the-woods'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-mall-nyc'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-poetry-of-water-and-stone'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-unhurried-west'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['glade-creek-grist-mill'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['grand-canyon-layers'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['washington-monument-framed'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['whale-tail'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['through-the-window-of-time'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['mountain-light'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['bandon-beach-sunset'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['stillness-and-motion'][2], GALLERY_WRAP_40X60);
  assert.equal(variantsForProduct([], 'unapproved-product').length, 0);
});

test('12x18 paper-print extension is limited to the approved products', () => {
  for (const handle of ['bird-on-pier-color', 'grand-central-moment', 'montauk-point-bw', 'we-are-star-stuff']) {
    assert.equal(PRODUCT_VARIANT_EXTENSIONS[handle], PAPER_PRINT_12X18);
  }
  assert.equal(PAPER_PRINT_LUSTRE_12X18.price, '75.00');
  assert.equal(PAPER_PRINT_LUSTRE_12X18.requiresVariantSource, true);
  assert.equal(PAPER_PRINT_PHOTO_RAG_12X18.price, '100.00');
  assert.equal(PAPER_PRINT_PHOTO_RAG_12X18.requiresVariantSource, true);
  assert.equal(PAPER_PRINT_LUSTRE_12X18.whccSelections.surface, 'lustre');
  assert.equal(PAPER_PRINT_PHOTO_RAG_12X18.whccSelections.paper, 'photo_rag_matte');
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['a-familiar-light'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['a-garden-forged-in-fire'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['ascending-toward-the-light'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['aspen-icm'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['a-landscape-twice-told'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['bass-harbor-lighthouse'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['bear-in-water-looking-at-me-vertical-for-frame'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['bermuda-sunset'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['between-the-sun-and-moon'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['brooklyn-bridge-wires'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['capitola-wharf'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['christine-falls'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['close-up-mill-10-20-26'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['columns-of-commerce'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['couple-under-sunset-robert-moses-2-21-26'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['river-hdr'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['reeds-against-sky'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['jenne-farm-classic'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['life-finds-a-way'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['lower-antelope-canyon-wide'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['suns-first-kiss'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['moonrise-over-yosemite-valley'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['natural-bridges-long-exposure'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['path-into-the-woods'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['an-elegy-in-amber'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['plane-and-sunburst'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['ponytail-falls'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['prominence'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['dance-of-the-banff-birches'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['democrat-point-bw'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['enchantment-wide'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['fallingwater'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['fire-and-light'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['frank-melville-mist'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['sunset-reflections'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['west-meadow-fire-sunset'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['stream-in-woods'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['sunrise-at-wonderland'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['the-architecture-of-eternity'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['where-the-wind-can-wait'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['where-the-light-finds-the-sea'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['gamecock-cottage'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['quiet-defiance'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['ricketts-glen-waterfall-vertical'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['canoes-on-lake-moraine'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['flight-of-the-pelicans'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['galadriel-s-path'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['times-square'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['vertical-sailboat'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['the-mall-nyc'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['the-poetry-of-water-and-stone'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['the-unhurried-west'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['glade-creek-grist-mill'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['grand-canyon-layers'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['washington-monument-framed'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['whale-tail'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['through-the-window-of-time'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['mountain-light'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['bandon-beach-sunset'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['stillness-and-motion'].slice(0, 2), PAPER_PRINT_12X18);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['glade-creek-grist-mill'].length, 3);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['washington-monument-framed'].length, 3);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['grand-central-moment'].length, 2);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['grand-central-moment'].includes(GALLERY_WRAP_40X60), false);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['montauk-point-bw'].length, 2);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['montauk-point-bw'].includes(GALLERY_WRAP_40X60), false);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['we-are-star-stuff'].length, 2);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['we-are-star-stuff'].includes(GALLERY_WRAP_40X60), false);
});

test('40x60 extension preserves the approved WHCC configuration and price', () => {
  assert.equal(GALLERY_WRAP_40X60.price, '1500.00');
  assert.deepEqual(GALLERY_WRAP_40X60.whccSelections, {
    size: '40x60',
    canvas_type: 'premium_fine_art',
    depth: '2_1_2in',
    protection: 'semi_gloss',
    gallery_wrap_edge: 'black_edge',
    all_hanging_hardware: 'sawtooth_hangers_bumpers_paper_backing',
  });
});
