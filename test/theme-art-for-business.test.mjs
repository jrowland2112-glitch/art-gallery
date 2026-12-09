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
