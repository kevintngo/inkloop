---
name: rune
description: >-
  Build or restyle playable games in Inkloop Rune, the pen-and-colored-pencil style of The Briar King.
  Use for Rune-style games, inked storybook characters, moving illustrations on textured paper,
  and matching game menus or effects. Includes a browser Canvas 2D kit and three playable examples.
license: MIT
metadata:
  title: Rune
  summary: Inked outlines, colored pencil and animated characters on textured paper.
---

# Inkloop Rune

Draw a game as if its figures came to life on a single sheet. The contour carries the pose. Short, broken pencil strokes describe the material. Bare paper shows the player where to act.

## Choose the starting point

- **New browser game.** From the destination's parent, run `node "<skill>/scripts/create.mjs" my-game` for a clean drawing surface. Add `bellpath` for discrete moves, `reef-post` for continuous movement or `starwright` for a dial puzzle. Replace `<skill>` with the folder containing this file. Serve the result with `python3 -m http.server 8000 --bind 127.0.0.1 --directory my-game`. Open `http://127.0.0.1:8000/`.
- **Existing game.** Keep its renderer, input conventions and simulation when practical. The [drawing kit](assets/rune/pen.js) and [paper](assets/rune/paper.js) work independently of the example games. Copy the modules with their local imports and [license](assets/rune/LICENSE) into the project. Use [Canvas integration](references/canvas.md) for the API and capture controls.
- **Other engines.** Use the visual plates and recipes as the target. Translate the strokes, seeded surface and joints into the requested engine. The bundled implementation runs in a browser.

The examples demonstrate how to draw and move unfamiliar subjects. For a new brief, design its cast, rules, props, interface and sound around that brief. Remove leftover example objects, labels, colors that carry the wrong meaning and unused controls. Keep each project independent of the installed skill path.

## Establish the look

1. **Choose a plate at the right scale.** Open [combat](references/plates/battle.webp) for moving actors and threats, [Thornwick](references/plates/village.webp) for scenery, [rulers](references/plates/rulers.webp) for detail, or [equipment](references/plates/wardrobe.webp) for menus. Compare a live frame with the relevant image. These are visual references.
2. **Pick the visual hierarchy.** Define one silhouette for the player, one for a reward and one for danger. Give each a different edge and interior mark. Choose a paper tint, dark ink, a dominant pencil and a small bright accent. Carry one motif through the world, the action and the interface.
3. **Draw a playable slice.** Put a figure, a landmark, an interaction and a readable status change on screen at shipping size. Use [the drawing recipes](references/drawing.md) for contour widths, pigment placement, figures, props and page composition. Inspect that frame before multiplying assets.
4. **Give each mark a reason to move.** Anchor the pattern to the moving part, reset its seed on each draw and pivot at a joint. Drive contacts, warnings and impacts from the simulation. See [motion and play](references/motion.md) for examples and timing.
5. **Test a complete loop.** Follow the requested rules from first input through an outcome and restart. Check real pointer and keyboard controls, small screens, reduced motion and legibility at the busiest moment. Use [frame review](references/review.md) to catch flicker, muddy silhouettes or excessive ground detail.

## What should survive a change of genre

- A lightly worn sheet runs to the edge. Give the loudest pigments and strongest outlines to what moves or matters.
- Break long outlines with restrained irregularity. Add hatching on the shadow side and leave small paper-colored cuts on the lit side. A page-wide noise filter cannot make a smooth object look drawn.
- Use coherent, authored shapes at every scale. A portrait can show the seams of a satchel. A small icon needs the flap and buckle. Keep the same construction and simplify the marks.
- Leave room for the next decision. Put decoration near a landmark or boundary, keep routes clear and redraw clean paper below type when needed.
- Let the subject change the drawing. A submarine has a riveted window, a turning shaft and a wax seal on its hull. A bell keeper has a folded scarf, planted boots and a swinging clapper. Invent equally specific marks for the new subject.

Deliver the game in the requested form. For a single offline HTML file, follow [the packing instructions](references/canvas.md#offline-file). Include how to run it, controls, the frames or tests actually checked and any limitations.
