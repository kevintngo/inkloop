import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { route } from '../skills/inkloop-rune/assets/reef-post/rules.js';
import { layout, levels } from '../skills/inkloop-rune/assets/bellpath/rules.js';

const local = new URL('../dist/', import.meta.url);
const base = process.env.RUNE_SITE || 'https://rune.test/inkloop-rune/';
const pages = ['bellpath', 'reef-post', 'starwright'];
const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };
const settings = process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH }
  : { channel: 'chrome' };
const browser = await chromium.launch({ headless: true, ...settings });
const errors = [];

async function makePage() {
  const page = await browser.newPage({ viewport: desktop, hasTouch: true });
  page.setDefaultTimeout(6000);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  if (!process.env.RUNE_SITE)
    await page.route('https://rune.test/**', (route) => {
      const url = new URL(route.request().url());
      const path = url.pathname.slice(new URL(base).pathname.length) || 'index.html';
      return route.fulfill({ path: fileURLToPath(new URL(path, local)) });
    });
  return page;
}

async function resize(page, viewport, game = true) {
  await page.setViewportSize(viewport);
  const bounds = await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const root = document.documentElement;
    return [root.scrollWidth - innerWidth, root.scrollHeight - innerHeight];
  });
  assert.ok(
    bounds[0] <= 1 && (!game || bounds[1] <= 1),
    page.url() + ' overflows ' + viewport.width + ' by ' + bounds,
  );
}

async function still(page, game) {
  await page.goto(base + game + '.html?still');
  await page.waitForFunction(() => window.rune?.view);
  await resize(page, desktop);
  const deterministic = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const before = canvas.toDataURL();
    window.rune.render();
    return before === canvas.toDataURL();
  });
  assert.ok(deterministic, game + ' ink changed at rest');
}

const tick = (page, n) => page.evaluate((n) => window.rune.step(n), n);
const score = (page) => page.locator('#score').innerText();
const keys = (page, moves) =>
  Array.from(moves).reduce(async (pending, move) => {
    await pending;
    await page.keyboard.press({ L: 'ArrowLeft', R: 'ArrowRight', U: 'ArrowUp', D: 'ArrowDown' }[move]);
  }, Promise.resolve());

async function bellpath(page) {
  await still(page, 'bellpath');
  await resize(page, phone);
  const view = await page.evaluate(() => window.rune.view);
  const rect = await page.locator('#field').boundingBox();
  const stone = layout(levels[0], view).points[0];
  await page.touchscreen.tap(
    rect.x + (stone.x / view.width) * rect.width,
    rect.y + (stone.y / view.height) * rect.height,
  );
  await tick(page, 30);
  await page.keyboard.press('ArrowUp');
  assert.equal(await score(page), '1 / 3 bells');
  await page.keyboard.press('u');
  assert.equal(await score(page), '0 / 3 bells');
  await page.getByRole('button', { name: 'Restart' }).click();
  await resize(page, desktop);
  const paths = ['URDDRRRU', 'UURRRRDLDLDRRRUU', 'DRUUURDDRRURURD'];
  for (const [index, path] of paths.entries()) {
    await keys(page, path);
    await tick(page, 60);
    assert.ok(await page.locator('dialog').isVisible(), 'Gate did not open in garden ' + index);
    await page.locator('#next').click();
  }
  assert.equal(await score(page), '0 / 3 bells');
  console.log('Bellpath · rotation, touch, keyboard, undo, three gates, replay');
}

async function reef(page) {
  await still(page, 'reef-post');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('p');
  await tick(page, 500);
  assert.equal(await page.locator('#result').innerText(), 'On hold');
  await page.locator('#next').click();
  await page.waitForFunction(() => document.activeElement.id === 'field');
  await tick(page, 7000);
  assert.equal(await page.locator('#result').innerText(), 'Back to port');
  await page.locator('#next').click();
  await page.waitForFunction(() => document.activeElement.id === 'field');
  const rect = await page.locator('#field').boundingBox();
  for (const [i, [x, y]] of route.entries()) {
    await page.mouse.move(rect.x + rect.width * x, rect.y + rect.height * y);
    if (i === 0) await page.mouse.down();
    for (let k = 0; k < 40 && (await score(page)).startsWith(i + ' /'); k++) await tick(page, 8);
    assert.equal(await score(page), `${i + 1} / ${route.length} letters`);
  }
  await page.mouse.up();
  assert.equal(await page.locator('#result').innerText(), 'Every letter rescued');
  console.log('Reef Post · pause, resume, loss, replay and pointer-controlled win');
}

async function starwright(page) {
  await still(page, 'starwright');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await resize(page, phone);
  await keys(page, 'LLLDRRDLL');
  await tick(page, 144);
  assert.equal(await score(page), 'Restored!');
  await page.locator('#reset').click();
  assert.equal(await score(page), '0 / 3 aligned');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  console.log('The Starwright · reduced motion, keyboard, alignment, reset');
}

async function gallery(page) {
  await page.goto(base + '?still');
  await page.waitForFunction(() => document.querySelector('#motion').title);
  for (const view of [phone, { width: 320, height: 568 }, { width: 768, height: 1024 }, desktop])
    await resize(page, view, false);
  const art = new Set();
  for (const kind of ['ember', 'grove', 'frost', 'graphite']) {
    const button = page.locator('[data-kind=' + kind + ']');
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    art.add(await page.locator('#guardian').evaluate((canvas) => canvas.toDataURL()));
  }
  assert.equal(art.size, 4);
  await page.locator('#motion').click();
  await page.waitForFunction(() => document.querySelector('#motion').title.startsWith('Pause'));
  await page.locator('#motion').click();
  const range = page.getByRole('slider');
  await range.press('End');
  assert.equal(await range.getAttribute('aria-valuetext'), '100% linework');
  await range.press('Home');
  assert.equal(await range.getAttribute('aria-valuetext'), '0% linework');
  for (const name of pages) {
    const link = page.locator(`a[href="./${name}.html"]`);
    if (name === 'starwright') await link.press('Enter');
    else await link.click();
    const frame = page.frameLocator('#play iframe');
    await frame.locator('#field').waitFor();
    assert.ok((await frame.locator('#score').innerText()).length);
    if (name === 'starwright')
      await page.waitForFunction(
        () => document.querySelector('iframe').contentDocument.activeElement.id === 'field',
      );
    if (name === 'bellpath') {
      await page.waitForFunction(() => document.activeElement.tagName === 'IFRAME');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowRight');
      assert.equal(await frame.locator('#score').innerText(), '1 / 3 bells');
    }
    for (const size of [phone, { width: 568, height: 320 }, desktop]) {
      await resize(page, size, false);
      const fits = await frame.locator('footer').evaluate((footer) => {
        const root = document.documentElement;
        return (
          root.scrollWidth <= innerWidth && footer.getBoundingClientRect().bottom <= innerHeight + 1
        );
      });
      assert.ok(fits, name + ' controls clipped in the gallery at ' + size.width);
    }
    if (name === 'starwright') await page.keyboard.press('Escape');
    else await page.getByRole('button', { name: 'Back to gallery' }).click();
    assert.ok(!(await page.locator('#play').isVisible()));
    assert.ok(await link.evaluate((el) => document.activeElement === el));
  }
  assert.ok(await page.locator('img').evaluateAll((images) => images.every((i) => i.naturalWidth > 0)));
  console.log('Gallery · 4 editions, motion, comparison, game links and keyboard focus');
}

try {
  const page = await makePage();
  await gallery(page);
  await bellpath(page);
  await reef(page);
  await starwright(page);
  for (const game of pages) {
    await page.goto(new URL(game + '.html?still', local).href);
    await page.waitForFunction(() => window.rune?.view);
    for (const viewport of [phone, { width: 320, height: 568 }, { width: 740, height: 360 }, desktop])
      await resize(page, viewport);
  }
  assert.deepEqual(errors, []);
  console.log('Offline files · three games, four viewport sizes, no browser errors');
} finally {
  if (errors.length) console.error(errors);
  await browser.close();
}
