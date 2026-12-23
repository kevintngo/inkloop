import { writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { discover } from '../tools/collection.mjs';
import { inlineKit, viewer } from '../skills/inkloop/scripts/create.mjs';

export const films = ['answer', 'dew', 'honey-bearer', 'watermelon', 'still-here', 'orizuru'];

// Only the six film studies share the butterfly comparison. Other styles
// can keep their own gallery or opt into the single-kit viewer.
export async function comparison(gallery = false) {
  const styles = await discover();
  const kits = [];
  for (const id of films) {
    const style = styles.find((s) => s.name === id);
    if (!style) throw Error('Missing comparison style ' + id);
    kits.push(await inlineKit(fileURLToPath(new URL('assets/', style.skill)), style.title));
  }
  return viewer(kits, gallery, 'inkloop');
}

export async function buildGallery({ skill, output }) {
  const selector = basename(fileURLToPath(skill));
  const html =
    selector === 'inkloop'
      ? await comparison(true)
      : await viewer([await inlineKit(fileURLToPath(new URL('assets/', skill)))], true, selector);
  await writeFile(new URL('index.html', output), html);
}
