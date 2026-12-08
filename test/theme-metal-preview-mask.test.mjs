import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const css = await readFile(new URL('../assets/base.css', import.meta.url), 'utf8');
const productSection = await readFile(new URL('../sections/product.liquid', import.meta.url), 'utf8');
const themeScript = await readFile(new URL('../assets/theme.js', import.meta.url), 'utf8');

test('metal wall previews preserve hands without cutting the artwork panel', () => {
  assert.doesNotMatch(
    css,
    /\[data-metal-layout="wall"\][^{]+\.metal-lifestyle__panel\s*\{[^}]*clip-path/s,
  );
  assert.match(productSection, /metal-lifestyle__hands metal-lifestyle__hands--left/);
  assert.match(productSection, /metal-lifestyle__hands metal-lifestyle__hands--right/);
  assert.match(
    productSection,
    /assign metal_mockup_asset = 'metal-lifestyle-landscape\.jpg'/,
    'landscape previews must retain the original mockup',
  );
  assert.match(
    productSection,
    /assign metal_left_hand_asset = 'metal-lifestyle-landscape-left-hand-overlay\.png'/,
    'landscape previews must use the extracted original-hand overlay',
  );
  for (const orientation of ['landscape', 'portrait']) {
    for (const side of ['left', 'right']) {
      assert.match(productSection, new RegExp(`metal-lifestyle-${orientation}-${side}-hand-overlay\\.png`));
    }
  }
  assert.doesNotMatch(css, /\.metal-lifestyle__hands--(?:left|right)\s*\{[^}]*clip-path/s);
});

test('gallery-wrap wall previews preserve both hands above the projected artwork', () => {
  assert.doesNotMatch(
    css,
    /\[data-gallery-wrap-layout="wall"\][^{]+\.gallery-wrap__panel\s*\{[^}]*clip-path/s,
  );
  assert.match(productSection, /gallery-wrap__hands gallery-wrap__hands--left/);
  assert.match(productSection, /gallery-wrap__hands gallery-wrap__hands--right/);
  for (const orientation of ['landscape', 'portrait']) {
    for (const side of ['left', 'right']) {
      assert.match(productSection, new RegExp(`gallery-wrap-lifestyle-${orientation}-${side}-hand-overlay\\.png`));
    }
  }
  assert.doesNotMatch(css, /\.gallery-wrap__hands--(?:left|right)\s*\{[^}]*clip-path/s);
});

test('enlarged metal edge previews discard the thumbnail projection before remeasuring', () => {
  assert.match(
    themeScript,
    /function projectEnlargedMetalVisual\(visual\)[\s\S]*panel\.style\.transform = '';/,
    'the cloned thumbnail matrix must be cleared before the lightbox is measured',
  );
  assert.match(
    themeScript,
    /requestAnimationFrame\(function \(\) \{\s*requestAnimationFrame\(function \(\) \{ projectMetalVisual\(visual\); \}\);\s*\}\);/,
    'the enlarged projection must wait until the dialog has completed layout',
  );
  assert.match(
    themeScript,
    /metalLightbox\.showModal\(\);\s*projectEnlargedMetalVisual\(enlargedVisual\);/,
    'metal lightboxes must use the enlarged projection path',
  );
});
