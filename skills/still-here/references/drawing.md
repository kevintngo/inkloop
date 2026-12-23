# Drawing a living page in Still Here

## Read the film

In _Still Here_ from Kevin T. Ngo’s short films, follow the eye in the egg into the hatchling during the first five seconds. Compare the height of the little animal against the long legs near 10 seconds. Near the end, the shape of the robin recalls a much larger predator. The cheek freckles, big pupil and patches of bare paper do much of the acting.

The original film runs at 24 fps and 96 beats per minute. A beat is 15 frames. The scene functions place posed creatures, the creatures return lists of marks and `composeMarks` prepares them for `createInkwell`. Blue ballpoint and dry wax have separate stroke renderers. The kit keeps the rigs and drawing engine. The exchange of calls, illustration poses, transparent export and crayon butterfly are examples assembled for the kit.

## Pick a rig

The [sheet](plate.webp) shows `scene` 18, `subject` 7, `trex` 13 and `butterfly` 0. The [index](library.webp) labels all 24 cutout modes. In [draw.mjs](../assets/draw.mjs), `models` maps 19 animal drawings to their rig, action, position, size and sample frame. The others are `hatch`, `egg`, `eye`, `fern` and `butterfly`.

Start with `actor(h, id, frame, overrides)`. For individual controls search [hand.mjs](../assets/hand.mjs) for the creature name or inspect `Object.keys(h.robin.actions)`. Actions return pose fields. The animal function turns that pose into marks. A standing animal usually takes `x, y` at the feet, a size multiplier `s` and `flip: true` to face left. A 1080-unit page has positive y down. Dimensions at `s: 1` vary by animal. The calf is about 135 units high and the robin about 110.

Try this scene inside `draw(g, h, f, m)`. Keep one render call for the whole sheet.

```js
const bird = { ...h.robin.actions.headCock(Math.max(0, f - 12)), x: 830, y: 774, s: 2, flip: true };
const marks = [
  h.M.line(
    [
      [95, 779],
      [577, 774],
      [995, 782],
    ],
    { key: 'path', w: 3 },
  ),
  actor(h, 'calf', f, { x: 353, y: 778, s: 2.25, look: [1, 0], perk: 0.7 }),
  h.robin.robin(bird),
];
g.drawImage(h.render(marks, f), 0, 0, 1080, 1080);
```

Use `h.robin.anchors(bird).beakTip` to attach an object. Some actions include travel. `actor` suppresses `fwd` for isolated poses. When staging a jump, check `lift`, `fwd` and the scale convention of that rig. For the egg, combine a raised rim with `h.hatchling.peekAt`. Use `hideLid: true` when the baby is wearing the cap.

## Build a new creature

1. Use `h.M.line`, `loop` or `circle` for the contour. Set pressure `p`, width `w` and a stable `key`. Keep the eye, limb hinges and ground contact separate. `h.M.reveal` draws a mark along its path.
2. Default ballpoint is `#2b4190` on `#f5f0e3`. Layer two quick wax passes with `tool: 'wax'` and a name such as `teal`, `scarlet` or `marigold`. Leave gaps and some overlap. `waxButterfly` shows irregular pigment patches staying inside moving wings.
3. Keep the tooth fixed in page space. For a cutout call `h.render(marks, f, null, true)`. It estimates transparency by removing the original paper color. Bare paper and the white around highlights become clear. Test on the intended background. Use the opaque page for a faithful match to the film.
