# Inkloop Rune

[![Inkloop Rune — a red dragon guarding a floating star](media/rune.webp)](https://kevintngo.github.io/inkloop-rune-demo/)

[**Open the live gallery**](https://kevintngo.github.io/inkloop-rune-demo/) · [Skill instructions](skills/inkloop-rune/SKILL.md) · [Canvas guide](skills/inkloop-rune/references/canvas.md)

Inkloop Rune teaches coding agents to draw original games in the ink and colored-pencil style of _The Briar King_. A small Canvas 2D kit draws the paper, contours and pencil strokes. The marks move with each character, right down to the spinning propeller on a mail submarine.

## Install

With Node.js 22.20 or later and npm, run this from the repository root to install Rune for your account.

```sh
npx skills add . --skill inkloop-rune --global
```

For one project, run `npx skills add ../inkloop-rune --skill inkloop-rune` from a folder next to this checkout. The [skills CLI](https://github.com/vercel-labs/skills) also accepts `owner/inkloop-rune` in place of the path for a copy hosted on GitHub.

Start a new session with your coding agent and try a brief like this one.

> Use $inkloop-rune to make a game about a moth who lights the windows of a sleeping village. Give her a brass lantern and wings like stained glass. Let me steer with the arrow keys or a finger. Show me a playable first street, then test it on a phone-sized screen.

## Play the examples

| [Bellpath](https://kevintngo.github.io/inkloop-rune-demo/bellpath.html) | [Reef Post](https://kevintngo.github.io/inkloop-rune-demo/reef-post.html) | [The Starwright](https://kevintngo.github.io/inkloop-rune-demo/starwright.html) |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![A mouse on a path of sinking stones](media/bellpath.webp)             | ![A cat steering a submarine through a coral reef](media/reef-post.webp)  | ![An astronomer beside three linked rings of stars](media/starwright.webp)      |
| Plan a route and ring every bell.                                       | Dodge fish and rescue lost mail.                                          | Align the stars to repair a telescope.                                          |

## The Briar King

Three screenshots and a character study from the original game guide the skill. Open an image to inspect the linework.

| Combat and attack patterns                                                                          | Paths through Thornwick                                                                        |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| ![The Briar King casting a spiral of thorns](skills/inkloop-rune/references/plates/battle.webp)     | ![Shop signs and stone paths in Thornwick](skills/inkloop-rune/references/plates/village.webp) |
| **Character silhouettes**                                                                           | **Equipment and icons**                                                                        |
| ![Six rulers with distinct shapes and materials](skills/inkloop-rune/references/plates/rulers.webp) | ![The Bone Archer and the inventory grid](skills/inkloop-rune/references/plates/wardrobe.webp) |

## Start from code

From the repository root, create a new folder and serve it locally. The examples have no runtime dependencies.

```sh
node skills/inkloop-rune/scripts/create.mjs ../my-game bellpath
python3 -m http.server 8000 --bind 127.0.0.1 --directory ../my-game
```

Open [localhost](http://127.0.0.1:8000/). Substitute `reef-post` or `starwright`, or omit the example name for a blank scene. The guides cover [drawing](skills/inkloop-rune/references/drawing.md), [motion](skills/inkloop-rune/references/motion.md), [frame review](skills/inkloop-rune/references/review.md) and [offline HTML](skills/inkloop-rune/references/canvas.md#offline-file).

## Develop the gallery

Run `npm ci` and `npm run check` to check formatting, test the rules, build the site and play through the games in headless Chrome. Install Chrome or point `CHROME_PATH` at a Chromium executable. Use `npm run build` to generate the static gallery and three standalone games in `dist/`.

[MIT License](LICENSE) · Inkloop Rune contributors
