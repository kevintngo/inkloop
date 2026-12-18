---
name: rune
description: >-
  Use Inkloop Rune for Gothic Storybook illustration, ornamental lettering, icons, websites,
  interfaces, animation and games. Use when the user asks for Rune, medieval storybook art,
  illuminated borders, heraldic creatures or a hand-inked fantasy look.
license: MIT
metadata:
  title: Rune
  summary: Gothic Storybook
---

# Rune · Gothic Storybook

Think of a medieval bestiary. An uneven dark contour holds the silhouette. Jewel colors sit between bands of tarnished gold. Thorny stems, pointed arches and small stars repeat across a page. Give the subject a recognizable gesture and leave room for the eye to rest.

## Start with the requested medium

- **Illustration or lettering.** Establish the page, the subject and the direction of light. Let a border grow around the silhouette. Keep counters in letters open. For a transparent asset, leave the area outside the silhouette clear. Study the [illuminated initial](assets/illustration/initial.js).
- **Icon or emblem.** Sketch the smallest use first. Keep one distinctive edge, a dark core and a light cut. Add ornament as the size increases. See the [lantern](assets/illustration/lantern.js).
- **Web or interface.** Make a layout with real text and focusable controls. Use illustration at the masthead, section breaks or key actions. Keep the reading column quiet. Compare the [equipment panel](references/plates/wardrobe.webp) at full size and thumbnail scale.
- **Animation.** Draw separate parts around their joints. Fix the grain to each part with a stable seed. Use the [moth](assets/illustration/moth.js) to see how two wings share an anchor. Check the first, last and most extended poses. See [motion](references/motion.md).
- **Games.** Separate characters, rewards and hazards by silhouette and value. Keep a clear path through busy scenery. Check [the village](references/plates/village.webp) for landmarks, [silhouettes](references/plates/rulers.webp) for character design and [combat](references/plates/battle.webp) for effects.

## Draw one finished example

1. Pick the dominant silhouette, a secondary detail and a repeated motif. Change them for the brief. A brass latch, a rose leaf and a moth's antenna should each have a different line.
2. Choose dark ink, warm paper, one jewel color and a bright accent. Put the strongest contrast around the focal point. Reserve small ivory gaps for light.
3. Use the [drawing recipes](references/drawing.md) for line weights, hatching and material changes. Compare one finished example at delivery size before expanding the set.
4. Check clear space, contrast and texture using the [review guide](references/review.md). For motion, verify the loop and reduced motion. For interaction, check pointer, keyboard, small screens and the complete task.

## Use the kit when it fits

For browser work, the [pen](assets/rune/pen.js) and [paper](assets/rune/paper.js) work independently. Keep existing tools and project conventions when extending a project. For other media or engines, translate the visual principles and use the examples as references.

To start a new browser project, replace `<skill>` with the folder containing this file. Run these commands from the destination's parent.

```sh
node "<skill>/scripts/create.mjs" my-art illustration
python3 -m http.server 8000 --bind 127.0.0.1 --directory my-art
```

Open [localhost](http://127.0.0.1:8000/). Use `blank` for a clean surface, `bellpath` for discrete movement, `reef-post` for continuous movement or `starwright` for a dial puzzle. The [Canvas guide](references/canvas.md) covers integration, capture and offline HTML.

Deliver the requested format. Remove unused sample elements, keep copied code with its [license](assets/rune/LICENSE), and ensure the result works without the installed skill. For a still, inspect the exported image at actual size. For an interactive result, include the controls and the checks you ran.
