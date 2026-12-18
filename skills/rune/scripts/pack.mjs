import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

function resources(html) {
  const entries = [];
  for (const [tag, name] of html.matchAll(/<(link|script)\b[^>]*>(?:\s*<\/script>)?/gi)) {
    const attrs = Object.fromEntries(
      Array.from(tag.matchAll(/\s([\w-]+)\s*=\s*(["'])(.*?)\2/g), ([, key, , value]) => [
        key.toLowerCase(),
        value,
      ]),
    );
    const style = name.toLowerCase() === 'link';
    if (style && attrs.rel !== 'stylesheet') continue;
    if (!style && !attrs.src) continue;
    if (!style && (attrs.type !== 'module' || !tag.endsWith('</script>')))
      throw new Error('Use a module script with a local entry point.');
    const file = style ? attrs.href : attrs.src;
    if (!file || /^(?:[a-z]+:|[\\/])|[?#]|(?:^|[\\/])\.\.(?:[\\/]|$)/i.test(file))
      throw new Error('Keep stylesheets and scripts in the project folder. Check ' + tag);
    entries.push({ tag, file, style });
  }
  if (!entries.some((entry) => !entry.style))
    throw new Error('Expected a local module script in the starter HTML.');
  return entries;
}

export async function standalone(entry, build) {
  const dir = dirname(entry);
  let html = await readFile(entry, 'utf8');
  if (!html.includes('</body>')) throw new Error('Missing </body> in the starter HTML.');
  for (const { tag, file, style } of resources(html)) {
    const result = await build({
      entryPoints: [resolve(dir, file)],
      bundle: true,
      write: false,
      minify: true,
      legalComments: 'none',
      target: 'es2022',
    });
    if (result.outputFiles.length !== 1) throw new Error('Keep CSS in linked stylesheets.');
    const text = result.outputFiles[0].text;
    html = html.replace(tag, () =>
      style ? `<style>${text}</style>` : `<script type="module">${text}</script>`,
    );
  }
  const license = await readFile(join(dir, 'rune/LICENSE'), 'utf8');
  return html.replace('</body>', () => `<template id="license">${license}</template>\n</body>`);
}

async function run() {
  const [source, output, ...extra] = process.argv.slice(2);
  if (!source || !output || extra.length)
    throw new Error('Usage: node pack.mjs <project-directory> <new-output.html>');
  const entry = resolve(source, 'index.html');
  let build;
  try {
    ({ build } = createRequire(entry)('esbuild'));
  } catch {
    throw new Error('Install esbuild in the project directory before packing.');
  }
  const html = await standalone(entry, build);
  try {
    await writeFile(output, html, { flag: 'wx' });
  } catch (error) {
    if (error.code === 'EEXIST')
      throw new Error('Choose a new output file. The destination already exists.');
    throw error;
  }
  console.log(`Wrote ${resolve(output)}`);
}

if (import.meta.main) {
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
