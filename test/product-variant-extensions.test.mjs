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
    'ascending-toward-the-light',
    'aspen-icm',
    'bird-on-pier-color',
    'democrat-point-bw',
    'flight-of-the-pelicans',
    'glade-creek-grist-mill',
    'the-geometry-of-light',
    'the-poetry-of-water-and-stone',
    'the-unhurried-west',
  ]);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['aspen-icm'][0], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['ascending-toward-the-light'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-geometry-of-light'][0], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['flight-of-the-pelicans'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-poetry-of-water-and-stone'][2], GALLERY_WRAP_40X60);
  assert.equal(PRODUCT_VARIANT_EXTENSIONS['the-unhurried-west'][2], GALLERY_WRAP_40X60);
  assert.equal(variantsForProduct([], 'unapproved-product').length, 0);
});

test('12x18 paper-print extension is limited to the approved products', () => {
  for (const handle of ['glade-creek-grist-mill', 'bird-on-pier-color', 'democrat-point-bw']) {
    assert.equal(PRODUCT_VARIANT_EXTENSIONS[handle], PAPER_PRINT_12X18);
  }
  assert.equal(PAPER_PRINT_LUSTRE_12X18.price, '75.00');
  assert.equal(PAPER_PRINT_LUSTRE_12X18.requiresVariantSource, true);
  assert.equal(PAPER_PRINT_PHOTO_RAG_12X18.price, '100.00');
  assert.equal(PAPER_PRINT_PHOTO_RAG_12X18.requiresVariantSource, true);
  assert.equal(PAPER_PRINT_LUSTRE_12X18.whccSelections.surface, 'lustre');
  assert.equal(PAPER_PRINT_PHOTO_RAG_12X18.whccSelections.paper, 'photo_rag_matte');
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['ascending-toward-the-light'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['flight-of-the-pelicans'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['the-poetry-of-water-and-stone'].slice(0, 2), PAPER_PRINT_12X18);
  assert.deepEqual(PRODUCT_VARIANT_EXTENSIONS['the-unhurried-west'].slice(0, 2), PAPER_PRINT_12X18);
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
