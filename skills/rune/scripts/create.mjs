import { copyFile, cp, mkdir, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [destination, example = 'blank', ...extra] = process.argv.slice(2);
const usage =
  'Usage: node create.mjs <new-directory> [blank|illustration|bellpath|reef-post|starwright]';

async function create() {
  if (
    !destination ||
    extra.length ||
    !['blank', 'illustration', 'bellpath', 'reef-post', 'starwright'].includes(example)
  )
    throw new Error(usage);
  const assets = fileURLToPath(new URL('../assets/', import.meta.url));
  const root = resolve(destination);
  try {
    await mkdir(root);
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error(`Choose a new folder. ${root} already exists.`);
    if (error.code === 'ENOENT') throw new Error('Create the parent folder first.');
    throw error;
  }
  try {
    for (const name of ['rune', example]) {
      await cp(join(assets, name), join(root, name), {
        recursive: true,
        force: false,
        errorOnExist: true,
      });
    }
    await copyFile(join(assets, example + '.html'), join(root, 'index.html'));
  } catch (error) {
    await rm(root, { recursive: true, force: true });
    throw error;
  }
  console.log(`Created ${root}\nServe this folder over HTTP and open index.html.`);
}

if (destination === '--help') console.log(usage);
else
  create().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
