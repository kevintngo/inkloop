// Copy an allowlist of files. Packing never imports code from the kit.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assets, readKitFile } from './create.mjs';

const scripts = fileURLToPath(new URL('./', import.meta.url));
const [kit, parent, ...rest] = process.argv.slice(2);
function need(test, message) {
  if (!test) throw Error(message);
}
need(kit && parent && !rest.length, 'Use pack.mjs kit-folder existing-parent-directory');
const data = JSON.parse(await readKitFile(kit, 'skill.json'));
function line(s, key, min, max) {
  need(
    typeof s === 'string' &&
      s.trim().length >= min &&
      s.length <= max &&
      !/[\x00-\x1f<>\u2028\u2029]/.test(s),
    'Invalid ' + key + ' (' + min + ' to ' + max + ' characters)',
  );
  return s.trim();
}
const id = line(data.name, 'name', 1, 64);
need(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && id !== 'inkloop', 'Choose a unique lower-case name');
const title = line(data.title, 'title', 1, 80);
const summary = line(data.summary, 'summary', 25, 64);
const description = line(data.description, 'description', 24, 1024);
const prompt = line(data.prompt, 'prompt', 12, 400);
need(new RegExp('\\$' + id + '(?![a-z0-9-])').test(prompt), 'Include $' + id + ' in prompt');
need(
  Array.isArray(data.rules) && data.rules.length >= 3 && data.rules.length <= 8,
  'Supply 3 to 8 concrete shape, material and motion rules',
);
const rules = data.rules.map((text) => line(text, 'rule', 12, 480));
const drawingLicense = await readKitFile(kit, 'DRAWING-LICENSE', true);
need(!!drawingLicense === !!data.license, 'Provide both DRAWING-LICENSE and license, or neither');
const license = drawingLicense ? line(data.license, 'license', 1, 100) : null;
const quote = JSON.stringify;
const header = [
  '---',
  'name: ' + quote(id),
  'description: ' + quote(description),
  ...(license ? ['license: ' + quote(license)] : []),
  'metadata:',
  '  title: ' + quote(title),
  '  summary: ' + quote(summary),
  '---',
].join('\n');
const yaml = [
  'interface:',
  '  display_name: ' + quote(title),
  '  short_description: ' + quote(summary),
  '  default_prompt: ' + quote(prompt),
  '',
].join('\n');
const md = [
  header,
  '',
  '# ' + title,
  '',
  'Open the [illustration sheet](references/plate.webp). Read the [drawing guide](references/drawing.md) for the coordinate system, shape construction, motion and evidence. Search the drawing tools for the named function. Build an original composition around the brief.',
  ...(data.library === true
    ? ['', 'Use the [visual index](references/library.webp) to find a named drawing.']
    : []),
  '',
  ...rules.map((text) => '- ' + text),
  '',
  '## Draw and check',
  '',
  '1. Start with a silhouette, the pose at contact and one material detail. Compare them with the sheet at thumbnail size and at 100%.',
  '2. Work in a fresh project. Use the [drawing tools](assets/hand.mjs) and [editable scenes](assets/draw.mjs) or translate their construction into the target medium. Reserve distinctive characters for authorized work.',
  '3. Draw a new action. Keep stroke identity and attachment points consistent through the anticipation, contact and recovery. Hide far edges behind near ones. Check the first, most extended and last frames.',
  '4. Deliver a finished still or animation and editable source. Play the export at speed or open the exported image. Check the edges on a contrasting ground for a cutout. Check the seam if a loop was requested.',
  '',
  '## Use the kit',
  '',
  'Replace `<skill>` with the directory containing this file. Use Node.js 22.20+ and a fresh destination.',
  '',
  '```sh',
  'node "<skill>/scripts/create.mjs" my-art',
  '```',
  '',
  'Open `my-art/index.html` offline. Choose a scene or a transparent drawing, scrub and save a PNG. Edit `hand.mjs` or `draw.mjs` in your copy. Serve `my-art` on localhost and open `live.html` for changes, or rebuild a fresh offline copy with `--source my-art`. The offline page contains a snapshot.',
  '',
  'For file export, run from a trusted Node project with `@napi-rs/canvas` installed. MP4 needs FFmpeg with libx264 on PATH or in `FFMPEG`. Only render reviewed modules.',
  '',
  '```sh',
  'node "<skill>/scripts/render.mjs" --source my-art --list',
  'node "<skill>/scripts/render.mjs" portrait.png --source my-art --mode subject',
  'node "<skill>/scripts/render.mjs" shot.mp4 --source my-art',
  '```',
  '',
  'Use `--frame N` for a particular still. MP4 is silent and opaque. Keep the [tool license](assets/LICENSE) with copies.' +
    (drawingLicense
      ? ' Check the [drawing terms](assets/DRAWING-LICENSE) before sharing.'
      : ' Check permissions separately for the drawings and any source material.'),
  '',
].join('\n');
async function webp(name) {
  const bytes = await readKitFile(kit, name);
  need(
    bytes.length > 16 &&
      bytes.toString('ascii', 0, 4) === 'RIFF' &&
      bytes.toString('ascii', 8, 12) === 'WEBP',
    'Render an original illustration sheet as ' + name,
  );
  return bytes;
}
need(data.library === undefined || typeof data.library === 'boolean', 'library must be true or false');
const contents = {
  'SKILL.md': md,
  'agents/openai.yaml': yaml,
  'assets/LICENSE': await readFile(join(assets, 'LICENSE')),
  'assets/viewer.html': await readFile(join(assets, 'viewer.html')),
  'scripts/create.mjs': await readFile(join(scripts, 'create.mjs')),
  'scripts/render.mjs': await readFile(join(scripts, 'render.mjs')),
  'assets/hand.mjs': await readKitFile(kit, 'hand.mjs'),
  'assets/draw.mjs': await readKitFile(kit, 'draw.mjs'),
  'references/drawing.md': await readKitFile(kit, 'drawing.md'),
  'references/plate.webp': await webp('plate.webp'),
};
if (data.library) contents['references/library.webp'] = await webp('library.webp');
if (drawingLicense) contents['assets/DRAWING-LICENSE'] = drawingLicense;
const dest = join(resolve(parent), id);
await mkdir(dest);
for (const d of ['agents', 'assets', 'scripts', 'references']) await mkdir(join(dest, d));
for (const [path, content] of Object.entries(contents)) {
  await writeFile(join(dest, path), content, { flag: 'wx' });
}
console.log('Wrote ' + dest + '. Test the installed copy on a new subject.');
