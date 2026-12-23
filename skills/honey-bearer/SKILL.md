---
name: 'honey-bearer'
description: 'Draw and animate in the style of Honey Bearer, the honeybee short. Use for furred worker bees, pollen baskets, waggle dances, engraved comb cells and brood, flowers in ultraviolet, or the sequence from a pollinated blossom to fruit.'
metadata:
  title: 'Honey Bearer'
  summary: 'Engraved bees, pollen, honeycomb and apple blossom'
---

# Honey Bearer

Open the [illustration sheet](references/plate.webp). Read the [drawing guide](references/drawing.md) for the coordinate system, shape construction, motion and evidence. Search the drawing tools for the named function. Build an original composition around the brief.

- Give the bee a dark head, a dense, hairy thorax, a narrow waist and overlapping amber bands. Keep paired wings finer and paler than the fur.
- Anchor every pollen basket to its moving hind leg. Rotate the abdomen about the waist during a waggle. Turn the whole bee only when its path changes.
- Build six-sided wax cells with light on the rim, darker facets below and distinct marks for stores or brood. Size the grid before placing a bee.
- Make contact visible. A flower nods, dust catches on the fur and the fruit appears at the visited flower’s own attachment point.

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
