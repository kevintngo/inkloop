import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, readFile, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { standalone } from '../../skills/rune/scripts/pack.mjs';

const skill = fileURLToPath(new URL('../../skills/rune/', import.meta.url));
const create = join(skill, 'scripts/create.mjs');
const run = (...args) => execFileSync(process.execPath, [create, ...args], { stdio: 'pipe' });

test('Templates work in a new path without the rest of the repo', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'rune test '));
  t.after(() => rm(root, { recursive: true, force: true }));
  const license = await readFile(new URL('../../LICENSE', import.meta.url), 'utf8');
  for (const name of ['blank', 'illustration', 'bellpath', 'reef-post', 'starwright']) {
    const target = join(root, name);
    run(target, ...(name === 'blank' ? [] : [name]));
    assert.deepEqual((await readdir(target)).sort(), [name, 'index.html', 'rune'].sort());
    const html = await standalone(join(target, 'index.html'), build);
    assert.ok(html.includes(license));
    assert.ok(!html.includes(root));
    assert.doesNotMatch(html, /<script[^>]+src=|rel="stylesheet"/);
    const before = await readFile(join(target, 'index.html'));
    assert.throws(() => run(target, 'reef-post'), /already exists/);
    assert.deepEqual(await readFile(join(target, 'index.html')), before);
  }
  assert.throws(() => run(join(root, 'invalid'), '../unknown'), /Usage/);
  assert.ok(!(await readdir(root)).includes('invalid'));
});

test('Packing supports reordered attributes and rejects remote and out-of-project entries', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'rune pack '));
  t.after(() => rm(root, { recursive: true, force: true }));
  const game = join(root, 'project');
  run(game);
  const file = join(game, 'index.html');
  const source = (await readFile(file, 'utf8'))
    .replace('rel="stylesheet" href="./rune/stage.css"', "href='./rune/stage.css' rel='stylesheet'")
    .replace('type="module" src="./blank/main.js"', "src='./blank/main.js' type='module'");
  await writeFile(file, source);
  const html = await standalone(file, build);
  assert.match(html, /<style>.+<\/style>/s);
  assert.doesNotMatch(html, /<script[^>]+src=|stage\.css/);
  for (const external of ['https://example.com/a.js', '../other.js', '/index.js']) {
    await writeFile(file, source.replace('./blank/main.js', external));
    await assert.rejects(standalone(file, build), /in the project folder/);
  }
});
