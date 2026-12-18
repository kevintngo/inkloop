import { build } from 'esbuild';
import { copyFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { standalone } from '../../skills/rune/scripts/pack.mjs';

export async function buildGallery({ output, site, skill }) {
  const assets = new URL('assets/', skill);
  await mkdir(new URL('media/', output));
  for (const game of ['bellpath', 'reef-post', 'starwright']) {
    const entry = fileURLToPath(new URL(game + '.html', assets));
    const html = await standalone(entry, build);
    await writeFile(new URL(game + '.html', output), html);
    const image = 'media/' + game + '.webp';
    await copyFile(new URL(image, site), new URL(image, output));
  }
  await copyFile(new URL('index.html', site), new URL('index.html', output));
  await copyFile(new URL('nib.svg', assets), new URL('nib.svg', output));
  await build({
    entryPoints: ['site.js', 'site.css'].map((file) => fileURLToPath(new URL(file, site))),
    bundle: true,
    minify: true,
    legalComments: 'none',
    target: 'es2022',
    outdir: fileURLToPath(output),
  });
}
