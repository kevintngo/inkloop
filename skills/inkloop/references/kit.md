# Build a standalone drawing skill

Use a short, distinct selector. Work in a new `kit/` folder. Keep the reference video and frame study elsewhere. The two modules below must be independent plain ES modules. Use an existing bundler first if your working project has several imports.

## What to author

| File              | Contents                                                                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `skill.json`      | Trigger, example request, public title, short summary and three to eight concrete drawing rules.                                                                                                                                |
| `hand.mjs`        | Export `createHand(options = {})`. Return reusable mark, shape and pose functions.                                                                                                                                              |
| `draw.mjs`        | Export `spec` and `draw(context, hand, frame, mode)`. Include a new scene and a separate drawing on transparency.                                                                                                               |
| `drawing.md`      | Give a recipe for making new work, including code entry points, parameter units, valid poses, timing, evidence and limitations. Refer to the final skill's files with relative links. This document will live in `references/`. |
| `plate.webp`      | An original illustration sheet showing the full scene and isolated poses. List the illustrated modes and frame numbers in the guide.                                                                                            |
| `library.webp`    | Optional. For a large collection, render a visual index labeled with mode IDs and set `"library": true` in `skill.json`.                                                                                                        |
| `DRAWING-LICENSE` | Optional. Supply together with a short `license` field in the JSON only if you have permission to specify terms.                                                                                                                |

An example manifest for a hypothetical study of a linocut bird follows. Replace the values from your own evidence.

```json
{
  "name": "cut-wing",
  "title": "Cut Wing",
  "summary": "Two-color linocut birds with hinged wings",
  "description": "Create Cut Wing illustrations and short animations. Use for carved black birds, broken red edges and clean silhouettes on cream stock.",
  "prompt": "Use $cut-wing to draw a sleepy wren opening one wing under a red moon.",
  "rules": [
    "Carve three long gaps from the shoulder toward the wingtip.",
    "Lay the red plate beneath the black and offset it by one notch width.",
    "Let the outer feathers lag the shoulder for two drawings. Keep the claw fixed on its branch."
  ]
}
```

Use a 1–64 character lowercase selector with single hyphens, a 25–64 character summary and a prompt containing `$name`. The description should name the technique and the requests that select it. Use unique triggers for otherwise similar kits.

## Drawing interface

This fragment illustrates the contract. Supply the actual drawing and pose functions in your kit. Choose the dimensions, exposure and number of frames from the brief.

```js
export const spec = {
  title: 'Cut Wing',
  summary: 'One wing opens as the light changes.',
  width: 960,
  height: 720,
  fps: 24,
  frames: 84,
  poster: 36,
  step: 2,
  modes: [
    { id: 'scene', label: 'Red moon' },
    { id: 'subject', label: 'Wren', transparent: true },
  ],
};

export function draw(g, hand, frame, mode = 'scene') {
  const n = frame - (frame % spec.step);
  const pose = hand.pose(n);
  if (mode === 'scene') hand.branch(g);
  hand.bird(g, pose);
}
```

- The caller clears and saves the canvas, scales it to the design coordinates, draws, then restores state. Frames run from zero through `frames - 1`. Specify `step: 1` if any element moves on every frame. Add as many named modes as the drawings need. Each can override `poster` and set a menu `group`. A single image can have one frame. In a mixed kit, set `still: true` on a static mode, make it independent of time, and export as PNG or WebP.
- Derive everything from input and frame. Name joints and separate the object's trajectory from any camera transform. If an agent can change only position and color, expand the controls. Key strokes to stable parts. Avoid `Math.random()`, network requests, page state and the wall clock.
- If the hand needs offscreen layers, prefer `options.canvas(width, height)` in Node. In a browser, make a canvas element and assign its size. Use `options.matrix ?? globalThis.DOMMatrix` if needed. The caller passes `options.size` as output width. Don't depend on browser APIs in the Node path.
- Keep both modules free of imports, including imports of each other. The viewer passes the hand into the drawing. Use the platform's Canvas 2D API. Avoid unlicensed fonts, inline source footage and encoded image sequences.
- Draw the scene edge to edge. In transparent modes, allow space for stroke ends, wings and shadows on every side. The checkerboard belongs to the preview alone.

## Try and package

Replace `<inkloop>` with the installed Inkloop directory. Use Node.js 22.20+ and new output paths. **Review both modules before rendering or opening a preview.** They are executable JavaScript.

```sh
node "<inkloop>/scripts/create.mjs" test-art --source kit
```

Open `test-art/index.html` directly. It embeds a snapshot and runs offline. Use the scene menu and frame slider. Save each proof as a PNG. For edits, change the originals in `kit` and generate another preview. Alternatively edit the copied modules and serve `live.html` on localhost. Copy the final edits back into the kit.

The file renderer needs `@napi-rs/canvas` in the current project. Install it there if needed. MP4 needs FFmpeg with libx264. `FFMPEG` or `--ffmpeg` can point to a local executable. The video renderer writes silent H.264.

```sh
node "<inkloop>/scripts/render.mjs" proof.png --source kit --mode subject --frame 36
node "<inkloop>/scripts/render.mjs" scene.webp --source kit
node "<inkloop>/scripts/render.mjs" kit/plate.webp --source kit --sheet scene,subject,subject@0,scene@70
node "<inkloop>/scripts/render.mjs" shot.mp4 --source kit
```

Choose 2–9 views for `--sheet`. Each item is a mode ID optionally followed by `@frame`. Pick frame numbers within the kit’s range. The sheet uses the default pose when no frame is given. Use `--scale 2` for large PNGs. For transparent drawings in an opaque MP4, choose an explicit color such as `--matte "#faf6ee"`. Keep width and height even for H.264.

```sh
mkdir -p skills
node "<inkloop>/scripts/pack.mjs" kit skills
node "skills/cut-wing/scripts/create.mjs" proof-from-skill
```

The [packer](../scripts/pack.mjs) writes a new `skills/<name>` with `SKILL.md`, agent metadata, the two modules, sheet, guide, [viewer](../assets/viewer.html), [project creator](../scripts/create.mjs) and [renderer](../scripts/render.mjs). It refuses existing destinations. It checks the manifest and file presence, copies the Inkloop tool license and leaves other inputs behind.

Before sharing, test the installed copy by itself and review all shipped text, imports, art and license terms. The tool license covers the Inkloop utilities. It does not give permission to publish someone else's material. In an Inkloop checkout, follow its contribution checks and add a gallery and a 3:1 cover when useful.
