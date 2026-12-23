# Printing an image in Answer

## Read the print

In Kevin T. Ngo’s short-film collection, _Answer_ shows a tiny aquarium through an opening at about 3.5 seconds. The jellyfish is bright even in the deep blue. Around 14.9 seconds a wolf sings into a much larger opening. Notice the bare edges, the screens on the sky and the way a whole landscape can read inside a small circle.

The original `answer.html` defines each picture with `plate(name, meta, draw)`. Its `Sep` objects record monochrome coverage. A separate pass tints the drums, offsets them and multiplies them over paper. The clock is 24 fps at 120 beats per minute. `boil(frame, id)` reseeds a mark every two display frames. The masks can move on every frame. These decisions and the 42 plate recipes come from the film code. The moving fish, jellyfish action, butterfly and wolf-to-aurora edit are examples made for this kit.

## Find the right code

- Start in [draw.mjs](../assets/draw.mjs). The [sheet](plate.webp) shows `scene` 21, `subject` 13, `fish` 19 and `butterfly` 0, read across the rows. For the ring reveal use `echo`.
- The [print index](library.webp) labels all 42 stills. For example, `--mode print-wave` makes an opaque print. In [hand.mjs](../assets/hand.mjs), search for `plate(` and the name without `print-`. In code, `h.printNow('wave', { bs })` returns a canvas. The plate metadata describes the intended light and subject. Generate only the prints you need and cache the finished canvases for a moving reveal.
- For a new picture search for `class Sep`, `LIVE` and `bell`. Use `swim` or `fish` from the scene code for articulated subjects. `printButterfly` shows how to erase a highlight from all three inks.

## Work at the size of the page

Use 1080 × 1080 design units, origin top left, y down. Angles are in radians. Print yellow `#ffe800` at 0.79, pink `#ff48b0` at 1.31 and blue `#0078bf` at 0.26. The angles are the defaults for `tint`. With a cell size of 7–10 units the paper remains visible between dots.

Try this rising sun inside a new branch of `draw(g, h, f, m)`. The helper `press` is in the same module.

```js
const bs = g.canvas.width / 1080;
const L = h.LIVE.begin(bs);
const R = h.Rng(17);
const y = 655 - 230 * Math.sin((Math.PI * f) / spec.frames);
const sun = h.circ(540, y, 176);
g.drawImage(h.paperFor(bs), 0, 0, 1080, 1080);
L.yellow.fill(R, sun);
L.pink.tint(R, sun, h.toneLin(540, y - 168, 540, y + 171, 0.02, 0.94), { cell: 8 });
L.blue.line(
  R,
  [
    [72, 735],
    [988, 735],
  ],
  { w: 9, dry: 0.4 },
);
press(g, h, f);
```

`LIVE.begin` clears the masters. Call it once per frame. To bring a light subject forward, remove its silhouette with `L.same(h.DRUMS, (s, r) => s.fill(r, path, { erase: true }), R)`, then draw the new masks. Leave out paper for transparency. `press` compensates for the device-sized masks before printing them onto the scaled canvas.

## Animate and check

Keep length in the jellyfish’s tentacles. Start each at the moving bell rim and integrate a direction over equal-length segments. Delay the turn down the strand. In `echo`, the opening masks the incoming sky, and the trailing rings follow an earlier sample of the same radius curve. Test the small opening before the wide shot. If a highlight muddies, examine the masks before changing the ink colors. Fine halftones can alias in small previews and compressed video. Judge the final PNG at 100%.
