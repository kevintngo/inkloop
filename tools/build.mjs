import { build } from 'esbuild';
import { copyFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { standalone } from '../skills/inkloop-rune/scripts/pack.mjs';

const root = new URL('../', import.meta.url);
const assets = new URL('skills/inkloop-rune/assets/', root);
const dist = new URL('dist/', root);
const games = ['bellpath', 'reef-post', 'starwright'];
await mkdir(new URL('media/', dist), { recursive: true });

for (const game of games) {
  const entry = fileURLToPath(new URL(game + '.html', assets));
  const html = await standalone(entry, build);
  await writeFile(new URL(game + '.html', dist), html);
}
await copyFile(new URL('site/index.html', root), new URL('index.html', dist));
await copyFile(new URL('nib.svg', assets), new URL('nib.svg', dist));
for (const game of games) {
  const name = 'media/' + game + '.webp';
  await copyFile(new URL(name, root), new URL(name, dist));
}
await copyFile(new URL('LICENSE', root), new URL('LICENSE', dist));
await writeFile(new URL('.nojekyll', dist), '');
await build({
  entryPoints: ['site.js', 'site.css'].map((file) => fileURLToPath(new URL('site/' + file, root))),
  bundle: true,
  minify: true,
  legalComments: 'none',
  target: 'es2022',
  outdir: fileURLToPath(dist),
});
