# Drawing an ant on the edge of a watermelon

## What the film establishes

This kit is a **reconstruction**. The original drawing project was unavailable. The references were the finished 1080 × 1080, 24 fps _Watermelon_ in Kevin T. Ngo’s short-film collection and written animation studies. Around 10 seconds a vine grows along a spiral. At 20–21 seconds the ant tests the top of the fruit. At 25–27 seconds two sizes of ant meet at the cut edge.

The heavy dark abdomen, small waist, elbowed antennae, cellular red fruit, black seeds, pale rind and slanting sunbeams are visible. The measurements, joint solver, timing curves and cell generator here are new. The pen and paper tools are adapted from _Dew_. The two walks, garden and butterfly show how to use them.

## Walk and carry

The [sheet](plate.webp) shows `scene` 43, `subject` 28, `slice` 0 and `butterfly` 0. Search [hand.mjs](../assets/hand.mjs) for `antRig`, `drawAnt`, `antKnee` and `pulpCells`. Use `walker` and `porter` from [draw.mjs](../assets/draw.mjs).

The page is 1080 square, y down. `x` lies under the thorax and `y` on the ground. `s` is a length in page units. `dir` is 1 to the right or −1 to the left. `pitch`, `nod`, `back`, `feel` and `bend` are joint angles in radians. `rise` lifts the body in units of `s` while the feet stay planted.

Try walking a seed to the left inside a new branch of `draw(g, h, f, m)`.

```js
h.begin(f, false, g.canvas.width / 1080);
const u = f / (spec.frames - 1);
const dx = 520 * u * u * (3 - 2 * u);
const p = walker({ start: 775, dx, y: 724, s: 284, dir: -1, carry: 1, shadow: false });
h.mark(101);
const T = h.drawAnt(g, p);
h.seed(g, ...T.grip(36), 36, p.dir * T.headAng);
```

Use positive distance for either direction. `walker` sets `walk = dx / (s * stride)`. Each stance foot moves back in body space at exactly the speed the body advances. Two sets of three feet alternate. Each knee uses the intersection of two circles. Keep the stride modest and watch the knee if the foot is stretched beyond reach. `T.jaw`, `T.eye` and `T.head([u, v])` are in page space. For a different object, offset its center from `T.jaw` by its actual support distance.

## Build the fruit

- `h.slice(g, x, y, r, { depth, squash })` centers the diameter at (x, y). The semicircle hangs below it. Nested bands leave a pale rim. Clip irregular cells to the flesh and put a few pale scratches on the top plane. Keep the seeds and cells fixed in fruit coordinates.
- `h.vine(g, x, y, r, progress)` draws a spiral and returns its growing tip. `h.melon(g, x, y, r, { rot, sy })` returns its stalk point. Grow the stalk to that point as the fruit gets heavier. See `garden`.
- For a new subject, borrow a material separately from the anatomy. `melonButterfly` packs pulp cells between a pale border and a dark green wing edge. Each seed follows the wing.

Compare the feet to a seed in the fruit before adding a camera move. Check the jaw during a turn and the clear space above the antennae. For an isolated drawing, omit the ground, contact shadow and final page grain.
