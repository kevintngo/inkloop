---
name: 'watermelon'
description: 'Draw or animate in the style of the Watermelon short film. Use for ants in profile, carrying and planting gestures, curving vines, striped melons, or bright red fruit cut through to dark seeds. Reconstructed from the film and its animation notes.'
metadata:
  title: 'Watermelon'
  summary: 'Ants, sunlit fields and watermelon drawn cell by cell'
---

# Watermelon

Open the [illustration sheet](references/plate.webp). Read the [drawing guide](references/drawing.md) for the coordinate system, shape construction, motion and evidence. Search the drawing tools for the named function. Build an original composition around the brief.

- Fix the horizon and the plane beneath the feet. Size each ant about its thorax, with a narrow waist and a much heavier abdomen. Keep the antennae readable against the sky.
- Drive the walk from distance along the ground. Alternate two groups of three feet and keep a carried object attached to the turning jaw.
- Give the cut fruit a dark rind, a pale rim, irregular red pulp cells and pointed black seeds with tiny slivers of light.
- Use diagonals of pale sunlight and fine hatching for shade. Keep claims about motion and anatomy separate from what can be seen in the finished film.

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
