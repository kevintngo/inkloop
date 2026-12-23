# Drawing life at the scale of Dew

## Read the film

In the 27-second _Dew_ from Kevin T. Ngo’s collection, the dark egg diagram around 3–7 seconds has pale guides. The fly on the peach around 11 seconds has hatching for shade, sharp red eyes and very fine wing color. At 24–25 seconds the window bends and turns upside down inside the water.

The original `10-core`, `15-stage` and `20-paper` supply the drawing order, texture and pen. `30-fly` builds the animals. `35-hero` draws the peach and light. `62-dew` projects the window through the drop. The film runs at 24 fps and 100 beats per minute, or 14.4 frames per beat. Round absolute cue times to frames to avoid cumulative drift. The second sip, its keyed approach and the butterfly are new examples.

## Start at the hinge

The [illustration sheet](plate.webp) shows `scene` 39, `subject` 31, `lens` 13 and `butterfly` 0. In [draw.mjs](../assets/draw.mjs), read `drinkingPose` for staging and `lens` for reuse. In [hand.mjs](../assets/hand.mjs), search for `drawFly`, `wingMap`, `drawDrop` or `traceRay`.

The page is 1080 units square, y down. `s` is the full body length, excluding antennae. At zero rotation the head is at local y = −0.5, the abdomen ends at +0.5 and the wings pivot near (±0.118, −0.225). `h.FLY_T(pose).f([u, v])` maps a body point to the page. `rot` is clockwise in radians.

Try a wing test in a transparent mode of `draw(g, h, f, m)`.

```js
h.begin(f, false, g.canvas.width / 1080);
h.mark(103);
const open = 0.45 - 0.45 * Math.cos((2 * Math.PI * f) / spec.frames);
const p = { x: 530, y: 560, s: 490, rot: 0.38, wingL: open, wingR: 0.08, shadow: false };
h.dawn.underlay(g, p);
h.drawFly(g, p);
```

The body underlay keeps the background from showing through the insect. Wing membranes remain translucent. `h.mark(number)` gives a part a stable starting seed. Keep the part order fixed. Use `h.finishGrain(g, f, dark)` last on a full scene only.

## Change the life stage or surface

| Drawing              | Useful controls                                                                                                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Adult                | `wingL`, `wingR`, `unfold`, `age` and `film` run from 0 to 1. For flight, supply `beat` in cycles, `stroke` and `tuck`. Remove `beat` at touchdown. For walking use `legs: 'walk'` and `legPhase`. |
| Egg, larva, puparium | `drawEgg` takes `prog`. Give `drawLarva` a page-space centerline, width and phase. Change `tan` and `open` in `drawPupa`.                                                                          |
| Dark drawing         | See `blueprint`. Set both the frame and the insect to dark, lay down `h.NIGHT`, then animate `guides` and `prog`.                                                                                  |
| Drop                 | Give `lens` the center, radius, current frame and sip frames. The film uses an index of 1.333 and an elliptical rim with height factor 0.90. Move and scale the whole optical drawing together.    |

## Make a new subject

Lay out guide ellipses, place the joints in body coordinates and add a fine dark contour. Hatch where the feet touch. For a transparent membrane, calculate thin-film contours in wing coordinates and project them with the veins. See `dewButterfly`. Inspect the broadside and the narrowest pose. In `scene`, compare frames 32 and 51. The free side of the drop recedes while the point by the mouth stays fixed.
