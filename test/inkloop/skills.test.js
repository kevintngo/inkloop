import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdir, mkdtemp, copyFile, readFile, writeFile, rm, readdir, symlink } from 'node:fs/promises';
import { films } from '../../site/film-gallery.mjs';
import { viewer } from '../../skills/inkloop/scripts/create.mjs';
import { discover } from '../../tools/collection.mjs';

const base = new URL('../../skills/', import.meta.url);
const common = new URL('inkloop/', base);
const script = (name) => fileURLToPath(new URL('scripts/' + name, common));
function run(tool, args, ok = true) {
  const result = spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8' });
  if (ok) assert.equal(result.status, 0, result.stderr.slice(-500));
  else assert.notEqual(result.status, 0);
  return result;
}

for (const id of films) {
  test(id + ' can be used independently and has an original subject', async () => {
    const kit = new URL(id + '/', base);
    for (const file of [
      'assets/LICENSE',
      'assets/viewer.html',
      'scripts/create.mjs',
      'scripts/render.mjs',
    ]) {
      assert.equal(
        await readFile(new URL(file, kit), 'utf8'),
        await readFile(new URL(file, common), 'utf8'),
        id + ' ' + file,
      );
    }
    const { createHand } = await import(new URL('assets/hand.mjs', kit));
    const { spec, draw } = await import(new URL('assets/draw.mjs', kit));
    assert.equal(typeof draw, 'function');
    const h = createHand();
    const modes = new Map(spec.modes.map((m) => [m.id, m]));
    assert.equal(modes.size, spec.modes.length);
    for (const m of modes.values()) {
      assert.match(m.id, /^[a-z]+(?:-[a-z]+)*$/);
      assert.ok(m.label && m.poster >= 0 && m.poster < spec.frames);
    }
    assert.ok(!modes.get('scene').transparent);
    assert.ok(modes.get('subject').transparent && modes.get('butterfly').transparent);
    if (id === 'answer') {
      assert.equal(h.PLATES.size, 42);
      for (const k of h.PLATES.keys()) assert.ok(modes.get('print-' + k).still);
    }
    if (id === 'still-here') assert.equal(spec.modes.filter((m) => m.transparent).length, 24);
  });
}

async function setup(t) {
  const tmp = await mkdtemp(join(tmpdir(), 'inkloop test '));
  t.after(() => rm(tmp, { recursive: true, force: true }));
  const source = join(tmp, 'input');
  const out = join(tmp, 'skills');
  await mkdir(source);
  await mkdir(out);
  const meta = {
    name: 'new-ink',
    title: "A bird's ink",
    summary: 'Cut paper wings with inked edges',
    description: 'Draw and animate birds in a cut paper style.',
    prompt: 'Use $new-ink to draw a bird.',
    rules: ['Hinge the wings.', 'Use flat colors.', 'Keep the edges dark.'],
  };
  const set = (x) => writeFile(join(source, 'skill.json'), JSON.stringify(x));
  await set(meta);
  for (const file of ['draw.mjs', 'hand.mjs']) {
    await writeFile(
      join(source, file),
      'throw Error("This must never run while packing or copying.");',
    );
  }
  await writeFile(join(source, 'drawing.md'), '# Drawing guide');
  await copyFile(new URL('dew/references/plate.webp', base), join(source, 'plate.webp'));
  await writeFile(join(source, 'study.json'), 'Private');
  const pack = (ok = true) => run(script('pack.mjs'), [source, out], ok);
  return { tmp, meta, source, out, set, pack };
}

test('Packaging and offline preview creation copy only reviewed inputs and never run them', async (t) => {
  const { tmp, pack, source, meta, out } = await setup(t);
  pack();
  pack(false);
  const [style] = await discover(pathToFileURL(tmp + '/'));
  assert.equal(style.title, meta.title);
  assert.ok(!(await readdir(out, { recursive: true })).some((f) => f.endsWith('study.json')));
  await rm(source, { recursive: true });
  const project = join(tmp, 'fresh project');
  const create = fileURLToPath(new URL('scripts/create.mjs', style.skill));
  run(create, [project]);
  run(create, [project], false);
  const html = await readFile(join(project, 'index.html'), 'utf8');
  const embedded = JSON.parse(html.match(/id="bundle">([\s\S]*?)<\/script>/)[1]);
  const snapshot = Buffer.from(embedded.kits[0].draw.split(',')[1], 'base64').toString();
  assert.equal(snapshot, await readFile(join(project, 'draw.mjs'), 'utf8'));
  assert.ok(embedded.toolsLicense.includes('Inkloop contributors'));
  assert.ok((await readFile(join(project, 'live.html'), 'utf8')).includes('./draw.mjs'));
  const safe = await viewer([{ title: '</script>' }]);
  assert.ok(!safe.includes('"title":"</script>'));
});

test('The packer refuses unsafe paths, missing material and invalid manifests before making a skill', async (t) => {
  const { meta, set, source, out, pack } = await setup(t);
  for (const update of [
    { name: '../other' },
    { name: 'inkloop' },
    { license: 'MIT' },
    { rules: [] },
    { library: true },
    { prompt: 'Use $new-ink-more to do this.' },
  ]) {
    await set({ ...meta, ...update });
    pack(false);
  }
  await set(meta);
  if (process.platform !== 'win32') {
    const target = join(source, 'hand.mjs');
    await rm(target);
    await symlink(join(source, 'draw.mjs'), target);
    pack(false);
  }
  assert.deepEqual(await readdir(out), []);
});

test('Renderer checks frame numbers, print modes, sheets and video transparency before loading Canvas', () => {
  const r = fileURLToPath(new URL('answer/scripts/render.mjs', base));
  assert.match(run(r, ['--list']).stdout, /print-whale.+still/);
  for (const [args, error] of [
    [['x.png', '--frame', '500'], /Frame outside/],
    [['x.mp4', '--mode', 'subject'], /MP4 is opaque/],
    [['x.mp4', '--mode', 'print-wave'], /still/],
    [['x.webp', '--sheet', 'scene,subject@-1'], /outside drawing/],
    [['x.webp', '--sheet', 'missing,subject'], /Invalid mode/],
  ])
    assert.match(run(r, args, false).stderr, error);
});
