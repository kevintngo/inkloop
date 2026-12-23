---
name: 'orizuru'
description: 'Draw and animate in the style of the Orizuru short film. Use for a folded paper crane, an original hinged paper figure, a red-crowned crane in flight, sunlit lotus water, a red dragonfly, or a sheet that unfolds with its markings intact.'
metadata:
  title: 'Orizuru'
  summary: 'Hinged origami, flying cranes and inked reflections'
---

# Orizuru

Open the [illustration sheet](references/plate.webp). Read the [drawing guide](references/drawing.md) for the coordinate system, shape construction, motion and evidence. Search the drawing tools for the named function. Build an original composition around the brief.

- Make each paper face a rigid polygon. Turn it around a real crease and carry child hinges with their parent. Keep the face ID and original paper coordinates.
- Attach the petal, stains and grid to the paper. Turn the light across the facets and hide rear edges as the wings cross.
- Separate motion of the whole figure from the angle of its neck and wings. For a live bird, offset the outer feathers from the shoulder stroke.
- Build a water reflection from the same posed faces. Break it into horizontal strokes. Draw the waterline over the submerged keel.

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
