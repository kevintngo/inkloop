import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { card, discover, root } from '../tools/collection.mjs';

async function fixture(t) {
  const folder = await mkdtemp(join(tmpdir(), 'inkloop test '));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const base = pathToFileURL(folder + '/');
  async function add(id, name = id) {
    const skill = new URL(`skills/${id}/`, base);
    await mkdir(skill, { recursive: true });
    await writeFile(
      new URL('SKILL.md', skill),
      `---\nname: ${name}\ndescription: 'Edges & <angles>'\n---\n\n# Sample\n`,
    );
  }
  return { base, add };
}

test('New styles get a stable install command with or without a gallery', async (t) => {
  const { base, add } = await fixture(t);
  await add('soft-ink');
  await add('cutout');
  const gallery = new URL('site/cutout/', base);
  await mkdir(gallery, { recursive: true });
  await writeFile(new URL('index.html', gallery), '<title>Cutout</title>');
  const styles = await discover(base);
  assert.deepEqual(
    styles.map((s) => s.name),
    ['cutout', 'soft-ink'],
  );
  assert.match(card(styles[0]), /href="\.\/cutout\/"/);
  assert.match(card(styles[1]), /tree\/main\/skills\/soft-ink/);
  assert.match(card(styles[1]), /Soft Ink/);
  assert.match(card(styles[1]), /Edges &amp; &lt;angles&gt;/);
  for (const style of styles) {
    const text = card(style).replace(/<[^>]*>/g, '');
    assert.ok(text.includes('npx skills add kevintngo/inkloop --skill ' + style.name));
  }
});

test('A mismatched install name fails before publication', async (t) => {
  const { base, add } = await fixture(t);
  await add('sample', 'wrong-name');
  await assert.rejects(discover(base), /match its directory/);
});

async function verifyLinks(doc, folder) {
  const md = await readFile(doc, 'utf8');
  for (const [, link] of md.matchAll(/\]\(([^)]+)\)/g)) {
    const target = new URL(link, doc);
    if (target.protocol !== 'file:') continue;
    assert.ok(
      target.href.startsWith(folder.href),
      `${doc.pathname} refers outside its folder: ${link}`,
    );
    const file = await readFile(target);
    assert.ok(file.length, link);
  }
}

test('Project documentation and screenshots resolve', async () => {
  for (const file of ['README.md', 'CONTRIBUTING.md']) await verifyLinks(new URL(file, root), root);
});

for (const { name, skill } of await discover()) {
  test(name + ' instructions and local imports stay inside the installed skill', async () => {
    for (const path of await readdir(skill, { recursive: true })) {
      const file = new URL(path, skill);
      if (path.endsWith('.md')) await verifyLinks(file, skill);
      if (!/\.m?js$/.test(path)) continue;
      const source = await readFile(file, 'utf8');
      for (const [, specifier] of source.matchAll(
        /(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.[^'"]+)['"]/g,
      )) {
        const target = new URL(specifier, file);
        assert.ok(target.href.startsWith(skill.href), path + ' imports ' + specifier);
        assert.ok((await readFile(target)).length, specifier);
      }
    }
  });
}
