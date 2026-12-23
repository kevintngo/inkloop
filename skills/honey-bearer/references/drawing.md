# Drawing the worker and the things she changes

## Read the film

In _Honey Bearer_ from Kevin T. Ngo’s short films, inspect the comb in the opening, the worker among the white blossoms near 23 seconds and the fruit forming near 36 seconds. Pollen travels on the hind legs. The flower nods on contact. The tree keeps the place of each visit after the bee leaves.

The 24 fps source runs at 90 beats per minute. One beat is 16 frames. `30-bee` builds the worker. `32-brood`, `34-comb` and `36-meadow` draw cells, stores, brood and flowers. `59-orchard` assigns blossom and fruit to shared world positions. The kit uses those drawing routines. Its close view of a single visit, accelerated fruiting, dance path and butterfly are new.

## Place a worker

The [illustration sheet](plate.webp) shows `scene` 32, `subject` 31, `cell` 37 and `butterfly` 0. Search [hand.mjs](../assets/hand.mjs) for `drawBee`, `beeHair`, `drawCell` or `orchard`. Start with `visit`, `dancer` or `cells` in [draw.mjs](../assets/draw.mjs).

Page coordinates are 1080 square with y down. The bee faces the top of the page at `rot: 0`. Its body is one local unit long. Multiply by `s` and rotate clockwise in radians. `h.BEE_T(p).f([u, v])` projects local coordinates into the scene. For example, try a worker inspecting her pollen in a transparent branch of `draw(g, h, f, m)`.

```js
h.begin(f, false, g.canvas.width / 1080);
h.mark(237);
const u = f / spec.frames;
h.drawBee(g, {
  x: 533,
  y: 538,
  s: 540,
  rot: -0.61,
  shadow: false,
  legs: 'groom',
  legPhase: 4 * u,
  wings: 0.1,
  pollen: 0.85,
  dust: 0.48,
  detail: 1,
  headTurn: 0.12 * Math.sin(2 * Math.PI * u),
});
```

- Animate `tan`, `fuzz`, `dust`, `pollen` and `age` between 0 and 1. The basket sits 58% along the moving tibia segment. `pollenScale` changes its radius. `waggle` turns the abdomen in radians at the waist.
- For flight set `beat` in cycles and `stroke` for amplitude. At rest omit `beat` and use `wings` or `wingL` and `wingR` from 0 to 1. Let `detail` default for distant bees.
- Key the long hairs in patches that follow the body surface. Put short catches of light on the dark bands and a little dust on the fur. See `honeyButterfly` for the same technique on a new body.

## Connect cause and effect

- For the orchard, set `h.orchard.set(centerX, centerY, zoom)`. Add `nodOf(k, beat)` to the position in `VISIT[k]` before projecting with `SP`. Solve the worker’s position backward from that target. In `visit`, the flower at index 3 receives her at frame 18. Skip time only after she clears the stamens. The fruit appears on the same spur.
- For a comb with spacing `D`, use a hex radius of `D / Math.sqrt(3)`. Give `h.drawComb` a `kind(cell)` function. `cell` shows seven kinds. Use `egg` or `grub` for isolated stages.
- For a close flower, animate `uv` in `h.drawFlower` or try `open` and `pollinated` in `h.drawAppleBlossom`. Preserve petal shape and flip only the light pattern for the ultraviolet view.

On a full scene, finish with `h.finishGrain`. Inspect the feet, baskets and petals two frames either side of contact. For a dance, draw the heading along the return curve, alternating sides. The straight leg of the path should remain legible under the waggle.
