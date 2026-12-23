import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const sampler = fileURLToPath(new URL('../../skills/inkloop/scripts/study.py', import.meta.url));
test('Sampling a portrait clip preserves time, aspect and consecutive drawings', async (t) => {
  const ffmpeg = process.env.FFMPEG || 'ffmpeg';
  const args = { encoding: 'utf8', timeout: 30000 };
  const probe = spawnSync(ffmpeg, ['-version'], args);
  if (probe.error?.code === 'ENOENT' && !process.env.FFMPEG) return t.skip('FFmpeg 5.1+ required');
  assert.equal(probe.status, 0);
  const version = /ffmpeg version n?(\d+)\.(\d+)/.exec(probe.stdout);
  if (version && (+version[1] < 5 || (+version[1] === 5 && +version[2] < 1)))
    return t.skip('FFmpeg 5.1+ required');
  if (spawnSync('python3', ['-c', 'import PIL'], args).status !== 0)
    return t.skip('Python 3 and Pillow required');
  const dir = await mkdtemp(join(tmpdir(), 'inkloop clip '));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const movie = join(dir, 'source.mp4'),
    out = join(dir, 'study');
  // Black for one second followed by white. The study starts partway through the first shot.
  const encoded = spawnSync(
    ffmpeg,
    [
      '-n',
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=black:s=144x216:r=25:d=2',
      '-vf',
      "drawbox=color=white:t=fill:enable='gte(n,25)'",
      '-c:v',
      'mpeg4',
      movie,
    ],
    args,
  );
  assert.equal(encoded.status, 0, encoded.stderr);
  const study = () =>
    spawnSync(
      'python3',
      [
        sampler,
        movie,
        out,
        '--start',
        '0.4',
        '--length',
        '1.48',
        '--motion',
        '0.8',
        '--count',
        '7',
        '--size',
        '108',
      ],
      args,
    );
  const result = study();
  assert.equal(result.status, 0, result.stderr);
  const log = JSON.parse(await readFile(join(out, 'study.json'), 'utf8'));
  assert.deepEqual(log.source.display_pixels, [144, 216]);
  assert.equal(log.source.reported_fps, 25);
  assert.equal(log.overview.length, 7);
  assert.ok(log.cut_candidates.some((c) => Math.abs(c.seconds - 1) < 0.01));
  const strip = log.motion['motion-1'];
  assert.equal(strip.length, 12);
  strip.forEach((row, n) => assert.ok(Math.abs(row.seconds - (0.8 + n / 25)) < 0.001));
  assert.ok(strip[5].mean_rgb_change_0_255 > 230);
  const png = await readFile(join(out, strip[5].path));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [72, 108]);
  assert.notEqual(study().status, 0, 'An existing study must stay untouched');
});
