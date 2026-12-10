import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('Art for Business page keeps the approved section order and inquiry fields', async () => {
  const [templateSource, formSource, headerSource] = await Promise.all([
    read('templates/page.art-for-business.json'),
    read('sections/b2b-inquiry-form.liquid'),
    read('sections/header-group.json'),
  ]);

  const template = JSON.parse(templateSource);
  assert.deepEqual(template.order, [
    'hero',
    'sense',
    'spaces',
    'craft',
    'inquiry',
    'closing',
  ]);

  for (const field of [
    'contact[name]',
    'contact[Company]',
    'contact[email]',
    'contact[phone]',
    'contact[Business type]',
    'contact[Estimated artwork quantity]',
    'contact[body]',
  ]) {
    assert.match(formSource, new RegExp(field.replace(/[\[\]]/g, '\\$&')));
  }

  assert.match(formSource, /contact\[Inquiry type\][^>]+value="Art for Business"/);

  const header = JSON.parse(headerSource);
  const navBlocks = Object.values(header.sections.header.blocks);
  const aboutIndex = navBlocks.findIndex((block) => block.settings?.label === 'About');
  const businessIndex = navBlocks.findIndex((block) => block.settings?.label === 'Art for Business');
  assert.equal(businessIndex, aboutIndex + 1);
  assert.equal(navBlocks[businessIndex].settings.link, '/pages/art-for-business');
});

test('Art for Business hero preserves the full responsive image on mobile', async () => {
  const css = await read('assets/art-for-business.css');
  const mobileRules = css.match(/@media \(max-width: 749px\) \{[\s\S]*?\n\}/)?.[0] ?? '';

  assert.match(mobileRules, /\.b2b-hero \{ min-height: 0; display: block; \}/);
  assert.match(mobileRules, /\.b2b-hero__media \{ position: relative; aspect-ratio: 16 \/ 9; \}/);
  assert.match(mobileRules, /\.b2b-hero::after \{ content: none; \}/);
});

test('Art for Business inquiry keeps the horse in frame', async () => {
  const [templateSource, section, css] = await Promise.all([
    read('templates/page.art-for-business.json'),
    read('sections/b2b-inquiry-form.liquid'),
    read('assets/art-for-business.css'),
  ]);
  const template = JSON.parse(templateSource);

  assert.equal(template.sections.inquiry.settings.position_y, 100);
  assert.match(section, /--b2b-inquiry-position-y: \{\{ section\.settings\.position_y \}\}%/);
  assert.match(section, /"id":"position_y","label":"Vertical image position"/);
  assert.match(css, /\.b2b-inquiry__media img \{ object-position: center var\(--b2b-inquiry-position-y, 50%\); \}/);
});

test('Art for Business craftsmanship cards include the approved finish descriptions', async () => {
  const [templateSource, css] = await Promise.all([
    read('templates/page.art-for-business.json'),
    read('assets/art-for-business.css'),
  ]);
  const template = JSON.parse(templateSource);
  const cards = template.sections.craft.blocks;

  assert.match(cards.framed.settings.text, /Timeless elegance with a refined, gallery-inspired presentation/);
  assert.match(cards.wrap.settings.text, /Rich texture and a frameless presentation/);
  assert.match(cards.metal.settings.text, /Exceptional clarity, luminous detail and a sleek, contemporary finish/);
  assert.match(css, /\.b2b-craft-card__text \{[^}]*font-size: \.9rem;/);
});

test('Spaces We Serve images expose an accessible lightbox', async () => {
  const [section, css] = await Promise.all([
    read('sections/b2b-spaces-served.liquid'),
    read('assets/art-for-business.css'),
  ]);

  assert.match(section, /data-b2b-lightbox-open/);
  assert.match(section, /aria-haspopup="dialog"/);
  assert.match(section, /<dialog[^>]+data-b2b-lightbox/);
  assert.match(section, /data-b2b-lightbox-close[^>]+aria-label="Close enlarged image"/);
  assert.match(section, /art-for-business-spaces\.js/);
  assert.match(css, /\.b2b-space-lightbox::backdrop/);
  assert.match(css, /\.b2b-space-lightbox__close/);
});

test('Craftsmanship images use the shared accessible lightbox', async () => {
  const section = await read('sections/b2b-craftsmanship.liquid');

  assert.match(section, /data-b2b-lightbox-section/);
  assert.match(section, /data-b2b-lightbox-open/);
  assert.match(section, /aria-haspopup="dialog"/);
  assert.match(section, /<dialog[^>]+data-b2b-lightbox/);
  assert.match(section, /data-b2b-lightbox-close[^>]+aria-label="Close enlarged image"/);
});

test('Art for Business sections use a tighter consistent vertical rhythm', async () => {
  const css = await read('assets/art-for-business.css');

  assert.match(css, /--b2b-section-space: clamp\(2\.5rem, 4vw, 3\.75rem\)/);
  assert.match(css, /\.b2b-sense \{ padding: var\(--b2b-section-space\) 0; \}/);
  assert.match(css, /\.b2b-craft \{ padding: var\(--b2b-section-space\) 0;/);
  assert.match(css, /\.b2b-inquiry \{[^}]*padding: var\(--b2b-section-space\) 0;/);
  assert.match(css, /\.b2b-page \{ --b2b-section-space: 2\.25rem; \}/);
});
