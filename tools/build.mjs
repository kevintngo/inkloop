import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { discover, card, root } from './collection.mjs';

const styles = await discover();
// Put the tool for building styles before the alphabetized collection.
const start = styles.findIndex((style) => style.name === 'inkloop');
if (start > 0) styles.unshift(...styles.splice(start, 1));
const dist = new URL('dist/', root);
const site = new URL('site/', root);
await rm(dist, { recursive: true, force: true });
await mkdir(dist);

for (const style of styles) {
  const output = new URL(style.name + '/', dist);
  if (style.custom) {
    await mkdir(output);
    const { buildGallery } = await import(new URL('build.mjs', style.site));
    await buildGallery({ output, site: style.site, skill: style.skill });
  } else if (style.gallery) {
    await cp(style.site, output, {
      recursive: true,
      filter: (path) => !basename(path).startsWith('.'),
    });
  }
  if (style.cover && (style.custom || !style.gallery)) {
    await mkdir(new URL('media/', output), { recursive: true });
    await copyFile(new URL('media/cover.webp', style.site), new URL('media/cover.webp', output));
  }
  console.log(`Built ${style.name}${style.gallery ? ' with gallery' : ''}`);
}

const template = await readFile(new URL('index.html', site), 'utf8');
await writeFile(
  new URL('index.html', dist),
  template.replace('{{styles}}', () => styles.map(card).join('\n')),
);
for (const name of ['catalog.css', 'copy.js', 'nib.svg'])
  await copyFile(new URL(name, site), new URL(name, dist));
await copyFile(new URL('LICENSE', root), new URL('LICENSE', dist));
await writeFile(new URL('.nojekyll', dist), '');
