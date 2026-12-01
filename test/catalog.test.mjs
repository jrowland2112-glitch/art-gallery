import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProductRecord, parseCombinedVariantTitle, slugify, titleFromFilename, variantsFromShopifyProduct } from '../scripts/lib/catalog.mjs';
import { parseArgs } from '../scripts/bulk-products.mjs';
import { productSetInput } from '../scripts/lib/shopify.mjs';

test('derives titles and handles from filenames', () => {
  assert.equal(titleFromFilename('Mountain_Light.jpg'), 'Mountain Light');
  assert.equal(slugify('Mountain Light'), 'mountain-light');
});

test('parses existing combined WHCC-style variant titles', () => {
  assert.deepEqual(parseCombinedVariantTitle('Framed 12x18 Black'), { finish: 'Framed', size: '12x18' });
  assert.deepEqual(parseCombinedVariantTitle('Metal 24×36'), { finish: 'Metal', size: '24x36' });
  assert.deepEqual(parseCombinedVariantTitle('Gallery Wrap 16x24'), { finish: 'Gallery Wrap', size: '16x24' });
  assert.deepEqual(parseCombinedVariantTitle('Paper Print - Lustre 12x18'), { finish: 'Paper Print - Lustre', size: '12x18' });
  assert.deepEqual(parseCombinedVariantTitle('Paper Print - Photo Rag Matte 12x18'), { finish: 'Paper Print - Photo Rag Matte', size: '12x18' });
});

test('copies prices from a source product with a Title option', () => {
  const variants = variantsFromShopifyProduct({ variants: { nodes: [
    {
      title: 'Framed 12x18 Black', price: '225.00', selectedOptions: [{ name: 'Title', value: 'Framed 12x18 Black' }],
      whccMapping: { value: JSON.stringify({ productRef: 'framed-print', selections: { moulding: 'slim_black' }, finish: 'Framed', size: '12x18' }) },
    },
    {
      title: 'Metal 12x18', price: '200.00', selectedOptions: [{ name: 'Title', value: 'Metal 12x18' }],
      whccMapping: { value: JSON.stringify({ productRef: 'metal-print', selections: { surface: 'white_high_gloss' }, finish: 'Metal', size: '12x18' }) },
    },
  ] } });
  assert.deepEqual(variants.map(({ finish, size, price }) => ({ finish, size, price })), [
    { finish: 'Framed', size: '12x18', price: '225.00' },
    { finish: 'Metal', size: '12x18', price: '200.00' },
  ]);
});

test('builds a Draft product record without changing the source file', () => {
  const variants = [{ finish: 'Metal', size: '12x18', price: '200.00' }];
  const record = buildProductRecord('E:/SHots/Mountain Light.jpg', variants, new Map(), 'Mountain Light');
  assert.equal(record.title, 'Mountain Light');
  assert.equal(record.handle, 'mountain-light');
  assert.equal(record.filename, 'E:/SHots/Mountain Light.jpg');
});

test('requires exactly one price source', () => {
  assert.throws(() => parseArgs(['--image', 'photo.jpg']), /exactly one/);
  assert.throws(() => parseArgs(['--image', 'photo.jpg', '--prices', 'p.csv', '--copy-from', 'source']), /exactly one/);
  assert.equal(parseArgs(['--image', 'photo.jpg', '--prices', 'p.csv']).prices, 'p.csv');
});

test('Shopify input is always Draft with Finish and Size options', () => {
  const record = {
    filename: 'Mountain Light.jpg',
    title: 'Mountain Light',
    handle: 'mountain-light',
    altText: 'Mountain Light',
    tags: ['Photography', 'Print'],
    descriptionHtml: '',
    variants: [
      { finish: 'Framed', size: '12x18', price: '225.00', whccProductRef: 'framed-print', whccSelections: { moulding: 'slim_black' } },
      { finish: 'Metal', size: '12x18', price: '200.00', whccProductRef: 'metal-print', whccSelections: { surface: 'white_high_gloss' } },
    ],
  };
  const image = {
    checksum: 'abc123',
    source: { width: 5504, height: 8256, format: 'jpeg' },
    resourceUrl: 'https://shopify.example/staged.jpg',
  };
  const input = productSetInput(record, image, null, true);
  assert.equal(input.status, 'DRAFT');
  assert.deepEqual(input.productOptions.map((option) => option.name), ['Finish', 'Size']);
  assert.deepEqual(input.variants.map((variant) => variant.price), ['225.00', '200.00']);
  assert.equal(input.files[0].alt, 'Mountain Light');
});

test('rejects a future framed product that is not Gallery Slim Black', () => {
  const record = {
    filename: 'Mountain Light.jpg', title: 'Mountain Light', handle: 'mountain-light', altText: 'Mountain Light', tags: [], descriptionHtml: '',
    variants: [{ finish: 'Framed', size: '12x18', price: '225.00', whccProductRef: 'framed-print', whccSelections: { moulding: 'academie_black' } }],
  };
  const image = { checksum: 'abc123', source: { width: 5504, height: 8256, format: 'jpeg' }, resourceUrl: 'https://shopify.example/staged.jpg' };
  assert.throws(() => productSetInput(record, image, null, true), /Gallery Slim Black/);
});

test('adds a private source override only to a variant that needs a different production file', () => {
  const record = {
    filename: 'Glade Creek.jpg', title: 'Glade Creek', handle: 'glade-creek', altText: 'Glade Creek', tags: [], descriptionHtml: '',
    variants: [
      { finish: 'Framed', size: '12x18', price: '245.00', whccProductRef: 'framed-print', whccSelections: { moulding: 'slim_black' } },
      { finish: 'Paper Print - Lustre', size: '12x18', price: '75.00', whccProductRef: 'photo-print', whccSelections: { surface: 'lustre' }, sourceObjectKey: 'print-ready/bordered/glade.jpg' },
    ],
  };
  const image = { checksum: 'abc123', source: { width: 9000, height: 6000, format: 'jpeg' }, resourceUrl: 'https://shopify.example/staged.jpg' };
  const input = productSetInput(record, image, { key: 'print-ready/master/glade.jpg' }, true);
  assert.equal(input.variants[0].metafields.length, 1);
  assert.equal(input.variants[1].metafields.find((field) => field.key === 'source_object_key').value, 'print-ready/bordered/glade.jpg');
});
