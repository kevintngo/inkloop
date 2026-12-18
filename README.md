# Inkloop

Game art skills for coding agents. Each style brings its own drawing tools, visual references and playable examples. Install the one you want.

[**Browse the collection**](https://kevintngo.github.io/inkloop/) · [Add a style](CONTRIBUTING.md) · [MIT license](LICENSE)

## Rune

[![Inkloop Rune — a red dragon guarding a floating star](site/rune/media/cover.webp)](https://kevintngo.github.io/inkloop/rune/)

[**Play the demos**](https://kevintngo.github.io/inkloop/rune/) · [Skill instructions](skills/rune/SKILL.md) · [Canvas guide](skills/rune/references/canvas.md)

Rune teaches an agent to draw original games in the ink and colored-pencil style of _The Briar King_. Paper shows through the strokes, and the marks move with each character, right down to the spinning propeller on a mail submarine.

### Install

Run this in your project with Node.js 22.20 or later and npm.

```sh
npx skills add kevintngo/inkloop --skill rune
```

Append `--global` to use Rune across projects. For a local checkout, run `npx skills add . --skill rune --global` from the repository root. See the [skills CLI](https://github.com/vercel-labs/skills) for other options.

Start a new agent session and try a brief like this one.

> Use $rune to make a game about a moth who lights the windows of a sleeping village. Give her a brass lantern and wings like stained glass. Let me steer with the arrow keys or a finger. Show me a playable first street, then test it on a phone-sized screen.

### Play the examples

| [Bellpath](https://kevintngo.github.io/inkloop/rune/bellpath.html)    | [Reef Post](https://kevintngo.github.io/inkloop/rune/reef-post.html)               | [The Starwright](https://kevintngo.github.io/inkloop/rune/starwright.html)           |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![A mouse on a path of sinking stones](site/rune/media/bellpath.webp) | ![A cat steering a submarine through a coral reef](site/rune/media/reef-post.webp) | ![An astronomer beside three linked rings of stars](site/rune/media/starwright.webp) |
| Plan a route and ring every bell.                                     | Dodge fish and rescue lost mail.                                                   | Align the stars to repair a telescope.                                               |

### The Briar King

Three screenshots and a character study from the original game guide the skill. Open an image to inspect the linework.

| Combat and attack patterns                                                                  | Paths through Thornwick                                                                |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ![The Briar King casting a spiral of thorns](skills/rune/references/plates/battle.webp)     | ![Shop signs and stone paths in Thornwick](skills/rune/references/plates/village.webp) |
| **Character silhouettes**                                                                   | **Equipment and icons**                                                                |
| ![Six rulers with distinct shapes and materials](skills/rune/references/plates/rulers.webp) | ![The Bone Archer and the inventory grid](skills/rune/references/plates/wardrobe.webp) |

### Start from code

From the repository root, create a new folder and serve it locally. The examples have no runtime dependencies.

```sh
node skills/rune/scripts/create.mjs ../my-game bellpath
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../my-game
```

Open [localhost](http://127.0.0.1:8000/). Substitute `reef-post` or `starwright`, or omit the example name for a blank scene. The guides cover [drawing](skills/rune/references/drawing.md), [motion](skills/rune/references/motion.md), [frame review](skills/rune/references/review.md) and [offline HTML](skills/rune/references/canvas.md#offline-file).

## Development

Run `npm ci` and `npm run check` to validate the collection, build the site and play through the games in Chrome. See [Contributing](CONTRIBUTING.md) for style folders, optional galleries and test commands.

[MIT License](LICENSE) · Inkloop contributors
