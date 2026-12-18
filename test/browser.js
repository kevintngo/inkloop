import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { discover, root } from '../tools/collection.mjs';

const styles = await discover();
const local = new URL('dist/', root);
const base = new URL(process.env.INKLOOP_SITE || 'https://inkloop.test/inkloop/');
if (!base.pathname.endsWith('/')) base.pathname += '/';
const desktop = { width: 1280, height: 800 };
const settings = process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH }
  : { channel: 'chrome' };
const browser = await chromium.launch({ headless: true, ...settings });
const errors = [];

async function makePage() {
  const page = await browser.newPage({ viewport: desktop, hasTouch: true });
  page.setDefaultTimeout(process.env.INKLOOP_SITE ? 15000 : 6000);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(value) {
          window.copiedCommand = value;
        },
      },
    });
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  if (!process.env.INKLOOP_SITE)
    await page.route('https://inkloop.test/**', (route) => {
      const url = new URL(route.request().url());
      if (!url.pathname.startsWith(base.pathname)) return route.fulfill({ status: 404 });
      const file = url.pathname.slice(base.pathname.length);
      const path = file.endsWith('/') || !file ? file + 'index.html' : file;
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

async function checkCopy(page, element, name) {
  const command = 'npx skills add kevintngo/inkloop --skill ' + name;
  assert.equal(await element.locator('code').innerText(), command);
  await element.getByRole('button').click();
  assert.equal(await page.evaluate(() => window.copiedCommand), command);
}

try {
  const page = await makePage();
  await page.goto(base.href);
  assert.equal(await page.locator('article').count(), styles.length);
  for (const size of [{ width: 320, height: 568 }, { width: 768, height: 1024 }, desktop]) {
    await resize(page, size, false);
  }
  for (const style of styles) {
    const entry = page.locator('article[id="' + style.name + '"]');
    assert.equal(await entry.locator('h2').innerText(), style.title);
    await checkCopy(page, entry.locator('.command'), style.name);
    if (style.cover) assert.ok(await entry.locator('img').evaluate((img) => img.naturalWidth > 0));
    if (!style.gallery) continue;
    const url = new URL(style.name + '/', base);
    await entry.locator('a').click();
    await page.waitForURL(url.href);
    await resize(page, { width: 320, height: 568 }, false);
    const copy = page.locator('.command');
    if (await copy.count()) await checkCopy(page, copy, style.name);
    const test = new URL('./' + style.name + '/browser.js', import.meta.url);
    if (existsSync(test)) {
      const { checkGallery } = await import(test);
      await checkGallery({ page, base: url.href, local: new URL(style.name + '/', local), resize });
    }
    await resize(page, desktop, false);
    await page.goto(base.href);
  }
  assert.deepEqual(errors, []);
  console.log('Collection · gallery links, install commands and responsive layout');
} finally {
  if (errors.length) console.error(errors);
  await browser.close();
}
