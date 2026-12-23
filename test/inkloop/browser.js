import assert from 'node:assert/strict';
import { films } from '../../site/film-gallery.mjs';

export async function checkGallery({ page, resize }) {
  const menu = page.locator('#mode'),
    styles = page.locator('#collectionSelect');
  const play = page.locator('#play');
  const ready = () =>
    page.waitForFunction(
      () => !document.querySelector('#save').disabled || document.querySelector('#error').textContent,
    );
  const check = async () => assert.equal(await page.locator('#error').innerText(), '');
  const seek = (f) =>
    page.locator('#frame').evaluate((el, n) => {
      el.value = String(n);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, f);
  // Sample a separate canvas so readback doesn't change the live drawing context.
  const proof = () =>
    page.locator('#art').evaluate((source) => {
      const img = document.createElement('canvas');
      const n = 240;
      img.width = img.height = n;
      const g = img.getContext('2d', { willReadFrequently: true });
      g.drawImage(source, 0, 0, n, n);
      const pixels = g.getImageData(0, 0, n, n).data;
      let ink = 0,
        border = 0;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          if (pixels[4 * (y * n + x) + 3] > 8) {
            ink++;
            if (!x || !y || x === n - 1 || y === n - 1) border++;
          }
        }
      return { ink, border, image: img.toDataURL() };
    });

  await ready();
  assert.equal(await styles.locator('option').count(), films.length);
  assert.equal(await menu.inputValue(), 'butterfly');
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  assert.equal(await page.locator('#art').getAttribute('data-mat'), 'night');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save PNG' }).click();
  const file = await download;
  assert.equal(file.suggestedFilename(), 'answer-butterfly-0.png');
  assert.equal(await file.failure(), null);
  await file.delete();
  await page.getByRole('button', { name: 'Paper', exact: true }).click();
  await menu.selectOption('print-pond');
  await check();
  assert.ok(await play.isDisabled());
  assert.ok(await page.locator('#frame').isDisabled());
  assert.equal(await page.locator('#clock').innerText(), 'Still image');
  await page.getByRole('button', { name: 'Previous drawing' }).click();
  assert.equal(await menu.inputValue(), 'butterfly');
  const drawings = new Set();
  for (const [j, name] of films.entries()) {
    await styles.selectOption(String(j));
    await ready();
    await check();
    assert.equal(await menu.inputValue(), 'butterfly', name + ' lost the common subject');
    await resize(page, { width: 320, height: 568 }, false);
    const poster = await proof();
    assert.ok(poster.ink > 80 && poster.border === 0, name + ' empty or clipped');
    drawings.add(poster.image);
    await seek(8);
    assert.ok((await proof()).image !== poster.image, name + ' frozen');
    await seek(0);
    assert.ok((await proof()).image === poster.image, name + ' changed on seek');
    await menu.selectOption('subject');
    await check();
    assert.equal((await proof()).border, 0);
    await menu.selectOption('scene');
    await check();
    assert.ok((await proof()).ink >= 240 * 240 - 2, name + ' scene does not fill the canvas');
    await menu.selectOption('butterfly');
  }
  assert.equal(drawings.size, films.length);
  await resize(page, { width: 900, height: 660 }, false);
  await play.click();
  await page.waitForFunction(() => Number(document.querySelector('#frame').value) > 3);
  await play.click();
  assert.equal(await play.innerText(), 'Play');
  await check();
  console.log('Inkloop · six drawing tools, seeking, playback and offline PNG export');
}
