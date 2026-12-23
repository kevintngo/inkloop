// Import only drawing code you trust. This script executes the two local modules.
import { createRequire } from 'node:module';
import { join, resolve, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const { positionals, values: v } = parseArgs({
  allowPositionals: true,
  options: {
    source: { type: 'string' },
    mode: { type: 'string', default: 'scene' },
    frame: { type: 'string' },
    sheet: { type: 'string' },
    scale: { type: 'string', default: '1' },
    matte: { type: 'string' },
    list: { type: 'boolean' },
    ffmpeg: { type: 'string' },
  },
});
const dir = resolve(v.source ?? fileURLToPath(new URL('../assets/', import.meta.url)));
const { spec, draw } = await import(pathToFileURL(join(dir, 'draw.mjs')));
const modes = spec.modes ?? [
  { id: 'scene', label: 'Scene' },
  { id: 'subject', label: 'Subject', transparent: true },
];
if (v.list) {
  for (const m of modes)
    console.log(
      m.id + '\t' + m.label + (m.transparent ? ' (transparent)' : '') + (m.still ? ' (still)' : ''),
    );
  process.exit(0);
}
function check(ok, message) {
  if (!ok) throw Error(message);
}
check(
  positionals.length === 1,
  'Use render.mjs new.png|new.webp|new.mp4 [--frame N] [--mode id] [--source dir] [--scale S]',
);
const dest = resolve(positionals[0]),
  ext = extname(dest).toLowerCase();
check(['.png', '.webp', '.mp4'].includes(ext), 'Choose PNG, WebP or MP4');
const isSheet = v.sheet !== undefined;
if (isSheet)
  check(
    ext !== '.mp4' && v.frame === undefined && v.mode === 'scene',
    'Use --sheet with PNG or WebP and supply the modes and frames in the sheet list',
  );
const m = modes.find((o) => o.id === v.mode);
check(m, 'Unknown mode. Use --list to see the accepted names.');
const frame = Number(v.frame ?? m.poster ?? spec.poster ?? 0);
const scale = Number(v.scale);
const { frames, fps, width, height, step = 1 } = spec;
check(
  [frames, width, height, step].every((x) => Number.isSafeInteger(x) && x > 0) && fps > 0 && fps <= 240,
  'Invalid drawing dimensions or timing',
);
check(Number.isInteger(frame) && frame >= 0 && frame < frames, 'Frame outside drawing');
const w = Math.round(width * scale),
  h = Math.round(height * scale);
check(w > 0 && h > 0 && w <= 8192 && h <= 8192, 'Invalid output size');
if (v.matte) check(/^#[\da-f]{6}$/i.test(v.matte), 'Use a six-digit hex color for the matte');
if (ext === '.mp4') {
  check(!m.still && frames > 1, 'This drawing is a still. Choose PNG or WebP.');
  check(w % 2 === 0 && h % 2 === 0, 'H.264 requires even output dimensions');
  check(v.frame === undefined, 'Use --frame for stills only');
  check(!m.transparent || v.matte, 'MP4 is opaque. Set --matte "#faf6ee" or export a transparent PNG.');
}
const tiles = [];
if (isSheet) {
  const ids = v.sheet.split(',');
  check(
    ids.length >= 2 && ids.length <= 9,
    'Choose 2 to 9 modes for the sheet, for example --sheet scene,subject@0',
  );
  for (const cell of ids) {
    const parts = cell.split('@'),
      mode = modes.find((m) => m.id === parts[0]);
    check(mode && parts.length <= 2 && parts[1] !== '', 'Invalid mode or frame in --sheet');
    const n = Number(parts[1] ?? mode.poster ?? spec.poster ?? 0);
    check(Number.isInteger(n) && n >= 0 && n < frames, 'Frame outside drawing in --sheet');
    tiles.push({ id: mode.id, n });
  }
}

const { createCanvas, DOMMatrix } = createRequire(resolve('package.json'))('@napi-rs/canvas');
const { createHand } = await import(pathToFileURL(join(dir, 'hand.mjs')));
const paper = createCanvas(w, h),
  c = paper.getContext('2d');
const hand = createHand({ canvas: createCanvas, matrix: DOMMatrix, size: w });
function paint(f, mode = v.mode) {
  c.clearRect(0, 0, w, h);
  c.save();
  c.scale(w / width, h / height);
  draw(c, hand, f, mode);
  c.restore();
  if (v.matte) {
    c.save();
    c.globalCompositeOperation = 'destination-over';
    c.fillStyle = v.matte;
    c.fillRect(0, 0, w, h);
    c.restore();
  }
}

if (ext !== '.mp4') {
  let result = paper;
  if (isSheet) {
    const cols = tiles.length === 3 || tiles.length >= 5 ? 3 : 2;
    const rows = Math.ceil(tiles.length / cols);
    check(w * cols <= 8192 && h * rows <= 8192, 'Sheet is too large. Reduce --scale.');
    result = createCanvas(w * cols, h * rows);
    const sheet = result.getContext('2d');
    sheet.fillStyle = v.matte || '#faf7ee';
    sheet.fillRect(0, 0, result.width, result.height);
    tiles.forEach(({ id, n }, i) => {
      paint(n, id);
      sheet.drawImage(paper, (i % cols) * w, Math.floor(i / cols) * h);
    });
  } else paint(frame);
  await writeFile(
    dest,
    ext === '.png' ? result.toBuffer('image/png') : result.toBuffer('image/webp', 94),
    { flag: 'wx' },
  );
} else {
  // Use a fresh scratch file. Copy exclusively so an existing output is never replaced.
  const { mkdtemp, rm, copyFile, constants, lstat } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  try {
    await lstat(dest);
    throw Error('Choose a new output file.');
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const tmp = await mkdtemp(join(tmpdir(), 'inkloop-')),
    mp4 = join(tmp, 'drawing.mp4');
  const enc = spawn(
    v.ffmpeg || process.env.FFMPEG || 'ffmpeg',
    [
      '-n',
      '-v',
      'error',
      '-f',
      'rawvideo',
      '-pixel_format',
      'rgba',
      '-video_size',
      w + 'x' + h,
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
      '-c:v',
      'libx264',
      '-crf',
      '17',
      '-movflags',
      '+faststart',
      mp4,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const end = new Promise((ok) => enc.once('close', ok));
  enc.stdin.on('error', () => {});
  try {
    await once(enc, 'spawn');
    let data;
    for (let f = 0; f < frames; f++) {
      if (f % step === 0) {
        paint(f);
        data = paper.data();
      }
      await new Promise((ok, fail) => enc.stdin.write(data, (e) => (e ? fail(e) : ok())));
    }
    enc.stdin.end();
    check((await end) === 0, 'FFmpeg failed');
    await copyFile(mp4, dest, constants.COPYFILE_EXCL);
  } finally {
    if (enc.exitCode === null) enc.kill();
    await end;
    await rm(tmp, { recursive: true, force: true });
  }
}
console.log(dest);
