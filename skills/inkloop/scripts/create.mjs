// Package reviewed, standalone modules as a file that works offline.
import { mkdir, readFile, writeFile, lstat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export const assets = fileURLToPath(new URL('../assets/', import.meta.url));

export async function readKitFile(folder, name, optional = false) {
  const file = join(folder, name);
  try {
    const stat = await lstat(file);
    if (!stat.isFile() || !stat.size || stat.size > 32 * 1024 * 1024)
      throw new Error('Invalid file ' + name);
    return await readFile(file);
  } catch (e) {
    if (optional && e.code === 'ENOENT') return null;
    throw e;
  }
}

export async function inlineKit(folder, title = '') {
  const url = (data) => 'data:text/javascript;base64,' + data.toString('base64');
  const license = await readKitFile(folder, 'DRAWING-LICENSE', true);
  return {
    title,
    license: license?.toString('utf8'),
    hand: url(await readKitFile(folder, 'hand.mjs')),
    draw: url(await readKitFile(folder, 'draw.mjs')),
  };
}

export async function viewer(kits, gallery = false, selector) {
  const template = await readFile(join(assets, 'viewer.html'), 'utf8');
  const toolsLicense = await readFile(join(assets, 'LICENSE'), 'utf8');
  const pattern = /(<script type="application\/json" id="bundle">)\s*null\s*<\/script>/;
  if (!pattern.test(template)) throw Error('Missing viewer template slot');
  const data = JSON.stringify({ kits, gallery, selector, toolsLicense }).replaceAll('<', '\\u003c');
  return template.replace(pattern, (_, head) => head + data + '</script>');
}

async function main() {
  const { positionals, values } = parseArgs({
    options: { source: { type: 'string' } },
    allowPositionals: true,
  });
  if (positionals.length !== 1) throw Error('Use create.mjs new-folder [--source folder-with-modules]');
  const folder = resolve(values.source || assets),
    dest = resolve(positionals[0]);
  const kit = await inlineKit(folder);
  const files = {
    'hand.mjs': await readKitFile(folder, 'hand.mjs'),
    'draw.mjs': await readKitFile(folder, 'draw.mjs'),
    'index.html': await viewer([kit]),
    'live.html': await viewer([{ hand: './hand.mjs', draw: './draw.mjs', license: kit.license }]),
    LICENSE: await readKitFile(assets, 'LICENSE'),
  };
  if (kit.license) files['DRAWING-LICENSE'] = kit.license;
  await mkdir(dest);
  for (const [k, v] of Object.entries(files)) await writeFile(join(dest, k), v, { flag: 'wx' });
  console.log('Open ' + join(dest, 'index.html') + ' for offline playback.');
}
if (import.meta.main) await main();
