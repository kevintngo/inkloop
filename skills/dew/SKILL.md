---
name: 'dew'
description: 'Make Inkloop Dew illustrations and animation in the style of the fruit-fly short film. Use for an insect in technical pen, dark construction drawings, egg-to-adult studies, thin-film wing colors, or a sunlit window refracted inside a drop.'
metadata:
  title: 'Dew'
  summary: 'Technical pen, iridescent wings and a drop of water'
---

# Dew

Open the [illustration sheet](references/plate.webp). Read the [drawing guide](references/drawing.md) for the coordinate system, shape construction, motion and evidence. Search the drawing tools for the named function. Build an original composition around the brief.

- Build the insect from a lengthwise axis, head, thorax and banded abdomen. Use one transform for the eyes, leg roots, wing hinges and the tip of the mouth.
- Put pale construction lines beneath a fine pressure-sensitive pen. Reserve dense detail for compound eyes, bristles and the thin bands of color inside translucent wings.
- On landing, fold the wings at their roots and replace their airborne traces with a hatched contact shadow. Let a ripple start where the mouth actually touches water.
- Switch ground, pencil and ink together for a dark diagram. Keep an isolated subject free of the page grain.

## Draw and check

1. Start with a silhouette, the pose at contact and one material detail. Compare them with the sheet at thumbnail size and at 100%.
2. Work in a fresh project. Use the [drawing tools](assets/hand.mjs) and [editable scenes](assets/draw.mjs) or translate their construction into the target medium. Reserve distinctive characters for authorized work.
3. Draw a new action. Keep stroke identity and attachment points consistent through the anticipation, contact and recovery. Hide far edges behind near ones. Check the first, most extended and last frames.
4. Deliver a finished still or animation and editable source. Play the export at speed or open the exported image. Check the edges on a contrasting ground for a cutout. Check the seam if a loop was requested.

## Use the kit

Replace `<skill>` with the directory containing this file. Use Node.js 22.20+ and a fresh destination.

```sh
node "<skill>/scripts/create.mjs" my-art
```

Open `my-art/index.html` offline. Choose a scene or a transparent drawing, scrub and save a PNG. Edit `hand.mjs` or `draw.mjs` in your copy. Serve `my-art` on localhost and open `live.html` for changes, or rebuild a fresh offline copy with `--source my-art`. The offline page contains a snapshot.

For file export, run from a trusted Node project with `@napi-rs/canvas` installed. MP4 needs FFmpeg with libx264 on PATH or in `FFMPEG`. Only render reviewed modules.

```sh
node "<skill>/scripts/render.mjs" --source my-art --list
node "<skill>/scripts/render.mjs" portrait.png --source my-art --mode subject
node "<skill>/scripts/render.mjs" shot.mp4 --source my-art
```

Use `--frame N` for a particular still. MP4 is silent and opaque. Keep the [tool license](assets/LICENSE) with copies. Check permissions separately for the drawings and any source material.
