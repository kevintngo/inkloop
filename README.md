# Inkloop

Art styles for coding agents.

[**Browse the collection**](https://kevintngo.github.io/inkloop/) · [Add a style](CONTRIBUTING.md) · [MIT license](LICENSE)

## Rune · Medieval Storybook

[![Inkloop Rune — a red dragon guarding a floating star](site/rune/media/cover.webp)](https://kevintngo.github.io/inkloop/rune/)

[**Explore Rune**](https://kevintngo.github.io/inkloop/rune/) · [Skill instructions](skills/rune/SKILL.md) · [Canvas guide](skills/rune/references/canvas.md)

### Install

Run this in your project with Node.js 22.20 or later and npm.

```sh
npx skills add kevintngo/inkloop --skill rune
```

Append `--global` to use Rune across projects. For a local checkout, run `npx skills add . --skill rune --global` from the repository root. See the [skills CLI](https://github.com/vercel-labs/skills) for other options.

### Try Rune

> Use $rune to design a bookplate for a moonlit garden. Frame the initial M with two poppies and a small silver moth.

> Use $rune for a weather widget. Give each forecast a heraldic emblem and animate the clouds when rain approaches.

### Illustrations

[![A rose-wrapped initial, a moon moth and a brass lantern](site/rune/media/illustrations.webp)](https://kevintngo.github.io/inkloop/rune/#illustrations)

[Save individual transparent PNGs](https://kevintngo.github.io/inkloop/rune/#illustrations) or [explore the drawing code](skills/rune/assets/illustration/studies.js).

### Games

| [Bellpath](https://kevintngo.github.io/inkloop/rune/bellpath.html)    | [Reef Post](https://kevintngo.github.io/inkloop/rune/reef-post.html)               | [The Starwright](https://kevintngo.github.io/inkloop/rune/starwright.html)           |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![A mouse on a path of sinking stones](site/rune/media/bellpath.webp) | ![A cat steering a submarine through a coral reef](site/rune/media/reef-post.webp) | ![An astronomer beside three linked rings of stars](site/rune/media/starwright.webp) |
| Plan a route and ring every bell.                                     | Dodge fish and rescue lost mail.                                                   | Align the stars to repair a telescope.                                               |

### Visual references

| Combat and attack patterns                                                                  | Village paths                                                                            |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| ![A crowned figure casting a spiral of thorns](skills/rune/references/plates/battle.webp)   | ![Shop signs and paths connecting a village](skills/rune/references/plates/village.webp) |
| **Character silhouettes**                                                                   | **Equipment and icons**                                                                  |
| ![Six rulers with distinct shapes and materials](skills/rune/references/plates/rulers.webp) | ![A character sheet and inventory grid](skills/rune/references/plates/wardrobe.webp)     |

### Start from code

From the repository root, create a new folder and serve it locally. The examples have no runtime dependencies.

```sh
node skills/rune/scripts/create.mjs ../my-art illustration
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../my-art
```

Open [localhost](http://127.0.0.1:8000/). Substitute `bellpath`, `reef-post` or `starwright`, or omit the example name for a blank scene. The guides cover [drawing](skills/rune/references/drawing.md), [motion](skills/rune/references/motion.md), [frame review](skills/rune/references/review.md) and [offline HTML](skills/rune/references/canvas.md#offline-file).

## Development

Run `npm ci` and `npm run check` to validate the collection, build the site and play through the games in Chrome. See [Contributing](CONTRIBUTING.md) for style folders, optional galleries and test commands.

[MIT License](LICENSE) · Inkloop contributors
