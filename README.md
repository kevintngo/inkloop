# Inkloop

Give a coding agent a video and ask it to draw something new in the same style. Save the drawing tools, examples and instructions as a skill you can use again.

[**Video study**](skills/inkloop/SKILL.md) · [**Short films**](skills/inkloop/references/films.md) · [**Rune gallery**](https://kevintngo.github.io/inkloop/rune/) · [Add a style](CONTRIBUTING.md)

## Start with your video

Install the general skill with Node.js 22.20+ and npm.

```sh
npx skills add kevintngo/inkloop --skill inkloop
```

Attach a local clip you have permission to use. If you have the drawing code, include it with the clip. Try a request like this.

> Use $inkloop to study this short. Draw a moth landing on a lampshade in the same style. Give me a transparent PNG, a short animation and an installable skill so I can draw new things this way.

The agent inspects poses, timing, color and strokes. It writes and tests new drawing code. The [frame sampler](skills/inkloop/scripts/study.py) runs locally with Python 3, Pillow and FFmpeg 5.1+. It keeps timestamped frames and swatches in a private study folder. The [packer](skills/inkloop/references/kit.md) builds a portable skill from the reviewed drawings and instructions. No model training is involved.

## Start with a short film

The same butterfly, drawn with the tools of six different films.

[![Six butterflies in halftone ink, iridescent pen, amber and black, watermelon rind, crayon and folded paper](skills/inkloop/references/studies.webp)](skills/inkloop/references/films.md)

Each film is a separate, self-contained skill. Install just the one you want. The illustration sheets and guides are available here.

| Style                                        | Drawings                                                                                                                 | Install                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| [Answer](skills/answer/SKILL.md)             | [Three-ink sea](skills/answer/references/plate.webp) · [42 prints](skills/answer/references/library.webp)                | `npx skills add kevintngo/inkloop --skill answer`       |
| [Dew](skills/dew/SKILL.md)                   | [Fruit fly, wings and a lens made of water](skills/dew/references/plate.webp)                                            | `npx skills add kevintngo/inkloop --skill dew`          |
| [Honey Bearer](skills/honey-bearer/SKILL.md) | [Worker bee, blossom and honeycomb](skills/honey-bearer/references/plate.webp)                                           | `npx skills add kevintngo/inkloop --skill honey-bearer` |
| [Watermelon](skills/watermelon/SKILL.md)     | [Ants, seeds and fruit](skills/watermelon/references/plate.webp)                                                         | `npx skills add kevintngo/inkloop --skill watermelon`   |
| [Still Here](skills/still-here/SKILL.md)     | [Hatchling and robin](skills/still-here/references/plate.webp) · [24 cutouts](skills/still-here/references/library.webp) | `npx skills add kevintngo/inkloop --skill still-here`   |
| [Orizuru](skills/orizuru/SKILL.md)           | [Paper crane, live crane and lotus pond](skills/orizuru/references/plate.webp)                                           | `npx skills add kevintngo/inkloop --skill orizuru`      |

Five kits adapt drawing code from the short films in Kevin T. Ngo’s collection. Watermelon was reconstructed from the finished film and animation notes. Each guide identifies the source, explains the controls and gives a new drawing to try. The film files and soundtracks are outside these skills. Check permission for any characters or media you use.

### Try the drawings offline

From this checkout, create a new folder and open its `index.html` directly. Change the drawing, scrub to a pose or save a transparent PNG. The browser viewer needs no packages or network connection. Use `live.html` on a local server to see edits to the two JavaScript modules.

```sh
node skills/orizuru/scripts/create.mjs ../my-crane
```

To compare all six, run `npm ci` and `npm run build` here. Open `dist/inkloop/index.html`. The film menu keeps a shared drawing selected as you move between styles. For command-line stills and silent MP4s, see the [export instructions](skills/inkloop/references/kit.md#try-and-package).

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
