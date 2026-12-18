# Canvas integration

The ES modules in [assets/rune](../assets/rune/pen.js) use browser APIs and relative imports. Serve a project over HTTP with no image service, build step or runtime dependencies. The optional [creator](../scripts/create.mjs) needs Node.js and writes a new folder under an existing parent. It starts with a single registration mark in a blank scene. Pass an example name to copy an illustration sheet or game.

## Still illustration

The `illustration` starter is a page of independent drawings. Each piece uses a 360 × 360 coordinate system with the origin at the center. Start in [studies.js](../assets/illustration/studies.js). Replace the examples with the requested subjects. Keep the focal mass within 150 units of the center and reserve the outer margin for detail.

Render at the desired resolution before export. For a transparent PNG, keep the background clear and use `source-atop` for any final paper flecks. For stationery or a print, draw paper first and leave the margins clear for type. See [the initial](../assets/illustration/initial.js) for a letter with an open counter, [the moth](../assets/illustration/moth.js) for paired forms and [the lantern](../assets/illustration/lantern.js) for an object built around a light source.

## First drawing

In a generated project, this code can run in a module one directory below the root. Use it on an empty canvas before adding a simulation.

```js
import { createPen } from '../rune/pen.js';
import { createPaper } from '../rune/paper.js';
import { INK, IVORY } from '../rune/pigment.js';

const ctx = document.querySelector('canvas').getContext('2d');
const pen = createPen(ctx, { enamel: ['#277b83', '#133345', '#8dd9c7'] });
const paper = createPaper(ctx, '#fff6de');
const { width, height } = ctx.canvas;
paper.draw(width, height);
pen.at(width / 2, height / 2, -0.2, () => {
  pen.seed('compass');
  pen.oval(0, 0, 36, 35, 'brass', INK, 2.4);
  pen.oval(0, 0, 30, 29, 'enamel', INK, 1.8);
  pen.hatch(-18, 12, 6, 7, 4, 4);
  pen.shape([0, -24, 9, 2, 0, 22, -9, 2], 'chalk', INK, 1.6);
  pen.shape([0, -24, 9, 2, -9, 2], 'red');
  pen.dot(0, 2, 3);
  pen.line([-27, -16, [-24, -23, -14, -27]], IVORY, 2.1);
});
paper.weather(width, height);
```

## Pen

Coordinates are local. A path starts with `[x, y]`. Append pairs of numbers for straight lines, a nested `[cx, cy, x, y]` for a quadratic or a nested `[cx1, cy1, cx2, cy2, x, y]` for a cubic. A step ends exactly at its supplied point. Add handles for the gesture, then let the pen break the trace.

| Method                                                             | Behavior                                                                                                                                  |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `seed(id)`                                                         | Reset the pen's stroke stream with a stable string or integer.                                                                            |
| `shape(path, fill, edge, width, rough, opacity)`                   | A filled shape closes. Pass `null` for an absent fill or edge. Defaults are brown-black ink, 1.54, 0.53 and 1.                            |
| `line(path, color, width, opacity, rough)`                         | Open stroke. The last two arguments are in this order. Defaults are ink, 1.25, 1 and 0.46.                                                |
| `oval(x, y, rx, ry, fill, edge, width, rough)`                     | Four imperfect curves through the given radii.                                                                                            |
| `dot(x, y, rx, ry, color)`                                         | Solid mark. Defaults to a round ink dot.                                                                                                  |
| `hatch(x, y, count, length, spacing, lean, color, opacity, width)` | Short lines with varied ends. Lean is the horizontal offset of the far end.                                                               |
| `band(x, y, u, v, width, fill, edge)`                              | Tapered strip for limbs, belts, spars and handles.                                                                                        |
| `at(x, y, radians, draw, sx, sy)`                                  | Saves and restores the transform. Supply a zero-argument callback. Scale defaults to 1, and `sy` defaults to `sx`. Use `-1, 1` to mirror. |

A pencil name such as `'red'` selects a textured tile. A CSS hex value such as `'#d52820'` is solid. See [pigment.js](../assets/rune/pigment.js) for all recipes. Adding a custom recipe with the same name overrides it for that pen. For stable scenery variation, `seeded('orchard-2')` from [random.js](../assets/rune/random.js) returns a function `roll(low, high)` with an exclusive upper bound.

## Game shell

Start with the matching entry file and its sibling directory. Keep the HTML, stylesheet and game module in sync when renaming them. Keep the license with the kit.

- [Bellpath](../assets/bellpath/main.js) accepts adjacent hops, undo and restart. Read [rules.js](../assets/bellpath/rules.js) to see how the input mapping and projection rotate together.
- [Reef Post](../assets/reef-post/main.js) passes a held direction or pointer target into [advance](../assets/reef-post/rules.js). The world is normalized so rotation preserves progress.
- [The Starwright](../assets/starwright/main.js) turns pointer angles into discrete moves. Its [drawing code](../assets/starwright/lens.js) and input share the same center and radii.

`createStage(canvas, field, { ground, draw, update, tint, colors })` in [stage.js](../assets/rune/stage.js) uses a full-page canvas behind the DOM and a separate input field between the header and footer. The two drawing callbacks receive `(pen, view)`. Use `view.width` and `view.height` in local units, `view.portrait` for layout and `view.reduced` for optional motion. Clip art to the field. Cache still scenery in `ground`. Use `draw` for actors and changing marks. The stage supplies paper and the final weather pass. Its first paint happens before the constructor returns.

`update(dt, view)` runs at 120 fixed ticks per simulated second with up to 0.1 seconds of catch-up per rendered frame. `stage.refresh()` rebuilds scenery. `stage.render()` repaints the current pose. `stage.point(event)` maps a pointer to field units. [controls.js](../assets/rune/controls.js) handles keyboard and pointer capture. Call `controls.destroy()` and `stage.destroy()` if replacing a scene within the same document.

## Offline file

For a standalone HTML delivery, install esbuild as a development dependency in the generated project if needed. Run these commands from that project. Use a new destination filename each time.

```sh
npm install --save-dev esbuild
node "<skill>/scripts/pack.mjs" . ../art.html
```

The packer bundles the starter's local module scripts and stylesheets and includes the kit's MIT license. Use quoted attributes and paths relative to the project folder. It expects code-drawn content. If you add external fonts, pictures, audio, workers or fetches, handle those assets in your own build pipeline. Verify the file offline before delivery.
