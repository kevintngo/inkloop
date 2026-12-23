# Folding and lighting an Orizuru drawing

## Read the film

Watch the page change from flat to folded during the first ten seconds of _Orizuru_ in Kevin T. Ngo’s short-film collection. Around 31 seconds a live crane moves its wing in sections. Near 48 seconds the folded bird floats among lotuses. Its reflection moves with the keel, and the pink mark returns in the opened sheet near the end.

The original code uses 24 fps, 72 beats per minute and 20 frames per beat. `30-fold` stores a sequence of 23 operations. `32-crane` poses and lights the resulting faces. `34-room`, `56-sky`, `58-river` and `60-home` contain the room, birds, water and unfolded page. The kit adapts their drawing functions. The crane following a carp, isolated folding view and hinged butterfly are new studies.

## Pose a sheet

The [illustration sheet](plate.webp) shows `scene` 22, `subject` 14, `tancho` 9 and `butterfly` 0. In [draw.mjs](../assets/draw.mjs), start with `foldPose`, `pond` or `foldedButterfly`. In [hand.mjs](../assets/hand.mjs), search for `FD`, `craneFaces`, `drawPaper` or `floater`.

The paper square spans −1 to +1 on each axis. Each face has a polygon `P` in the original sheet, edge types `E`, a stable `id` and a rigid transform `T`. Local v goes up. `h.FD.ap(face.T, u, v)` gives a point in 3D. `h.paperProject(view)` maps it to the 1080-square page, y down. View scale `s` is pixels per model unit. Rotations are radians.

Try a single wing stroke inside a transparent branch of `draw(g, h, f, m)`.

```js
h.begin(f, false, g.canvas.width / 1080);
const flap = -0.32 * Math.sin((2 * Math.PI * f) / 40);
const F = h.craneFaces({ spread: 0.91, flap, neck: 0.08 });
const v = { x: 535, y: 556, s: 505, pitch: 0.43, yaw: -0.59, c: [0, -0.19, h.CR.zm] };
h.drawPaper(g, F, v, paperLook(h));
```

`spread` opens the wings from 0 to 1. Positive `flap` beats down. To fold or unfold, traverse `h.paperAt(T)` with fractional operation numbers, or use `h.foldT(beat)` to follow the original clock. The `fold` study starts after the strip has been torn away. For new hinged figures, transform the crease endpoints by the parent face first. Rotate the child around that transformed edge. Keep the petal in material coordinates with `h.PETAL_AT`.

## Put it in a world

- `h.river.floater(pose)` builds one posed set of faces around a waterline. Draw `reflect`, then `paper`, then `foot`. The reflection mirrors the parts above water. The last pass covers the submerged parts. Project rings into ellipses with the same viewing angle.
- Use `h.sky.mkCam` with `h.sky.tancho` for a perspective bird. `u` counts wing cycles. The outer wing lags the shoulder. Use `h.river.dragonfly` for counter-moving pairs of wings.
- Check a fold halfway through and just before it settles. Measure `h.paperBounds(F, v)` at the greatest extension. Depth sorting is approximate for overlapping faces. Inspect edge-on poses and turn the view if edges swap visibly.

A new hinged figure is an illustration. If physical foldability matters, test that its facets could be cut from a single sheet and that they clear one another through the fold.
