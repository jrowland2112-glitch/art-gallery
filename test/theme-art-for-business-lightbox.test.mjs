import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const script = readFileSync(new URL('../assets/art-for-business-spaces.js', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../assets/art-for-business.css', import.meta.url), 'utf8');

test('Art for Business image lightbox opens, closes, and returns focus', () => {
  const dom = new JSDOM(`
    <section data-b2b-lightbox-section>
      <button data-b2b-lightbox-open data-b2b-lightbox-src="https://example.com/large.jpg" data-b2b-lightbox-alt="Hotels &amp; Resorts"></button>
    </section>
    <dialog data-b2b-lightbox>
      <button data-b2b-lightbox-close>Close</button>
      <img data-b2b-lightbox-image src="" alt="">
    </dialog>
  `, { runScripts: 'outside-only' });

  const { document, Event, MouseEvent } = dom.window;
  const dialog = document.querySelector('[data-b2b-lightbox]');
  dialog.showModal = function () { this.open = true; };
  dialog.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };

  dom.window.eval(script);
  document.dispatchEvent(new Event('DOMContentLoaded'));

  const trigger = document.querySelector('[data-b2b-lightbox-open]');
  const image = document.querySelector('[data-b2b-lightbox-image]');
  trigger.click();
  assert.equal(dialog.open, true);
  assert.equal(document.documentElement.classList.contains('b2b-lightbox-open'), true);
  assert.equal(image.src, 'https://example.com/large.jpg');
  assert.equal(image.alt, 'Hotels & Resorts');

  document.querySelector('[data-b2b-lightbox-close]').click();
  assert.equal(dialog.open, false);
  assert.equal(document.documentElement.classList.contains('b2b-lightbox-open'), false);
  assert.equal(image.hasAttribute('src'), false);
  assert.equal(document.activeElement, trigger);

  trigger.click();
  dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  assert.equal(dialog.open, false);
  assert.equal(document.documentElement.classList.contains('b2b-lightbox-open'), false);
  assert.match(styles, /html\.b2b-lightbox-open[\s\S]*overflow:\s*hidden;[\s\S]*overscroll-behavior:\s*none;/);
});
