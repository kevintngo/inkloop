# Add an Inkloop style

## 1. Create one self-contained skill

Starting from a film? The [Inkloop skill](skills/inkloop/SKILL.md) walks through a frame study, an editable Canvas drawing, and a [packer](skills/inkloop/references/kit.md) for the standalone folder. Keep the reference footage and frame captures out of the repository.

Create `skills/<name>/SKILL.md`. Use a short lowercase name with letters, digits and optional hyphens. The directory and the `name` field must match. The name becomes the install selector.

For example, a style called `example` would start with the following file. Replace the name and the art direction with your own.

```md
---
name: example
description: Create two-color linocuts. Use for carved outlines, solid shadows and printed landscapes.
license: MIT
metadata:
  title: Example
  summary: Two-color Linocut
---

# Example

Cut the main silhouette from a dark shape. Reserve the second ink for interactions. Check that the hero and hazards read clearly on a phone.
```

Only `name` and `description` are required by the [Agent Skills specification](https://agentskills.io/specification). The collection uses the folder name and description if the optional display metadata is absent.

Keep everything the agent needs inside that folder. Put reusable code in `assets/`, instructions and examples in `references/`, and optional tools in `scripts/`. Include the license with code that people will copy. Use your own artwork or material you can distribute. [Rune](skills/rune/SKILL.md) is a working example.

## 2. Add a preview if useful

The collection page discovers every skill at build time and generates its install command. There is no list to maintain.

- A skill alone gets a link to its source.
- Add a wide cover at `site/<name>/media/cover.webp`. A 3:1 image fits the shelf.
- Add `site/<name>/index.html` for a gallery at `/inkloop/<name>/`. Plain static files in that folder are copied directly. Keep links relative to the gallery.
- A custom build can instead export `async function buildGallery({ output, site, skill })` from `site/<name>/build.mjs`. These arguments are directory URLs. Write a complete gallery with an `index.html` into `output`. The [Rune builder](site/rune/build.mjs) bundles Canvas games this way.
- A style made by the packer can use the [single-film builder](site/dew/build.mjs). It embeds the two modules and a viewer that works offline. The Inkloop comparison is a separate six-film study.

Add the new style to the [README](README.md) with a screenshot, a demo link and its install command. Keep the individual style files independent.

## 3. Verify the release

Use Node.js 22.20+ and Chrome. Set `CHROME_PATH` to use a different Chromium executable.

```sh
npm ci
npm run check
npx skills add . --list
```

From a clean project next to the checkout, run `npx skills add ../inkloop --skill <name>` with the new name. Try a fresh prompt and confirm the result works without the rest of this repository.

Put style-specific tests in `test/<name>/*.test.js`. An optional `test/<name>/browser.js` can export `checkGallery({ page, base, local, resize })` for a full playthrough. The shared checks exercise the collection, gallery links and install buttons.

Run `npm run build` to recreate `dist/`. Preview with `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Publish only the contents of `dist/` on the `gh-pages` branch. After deployment, run `INKLOOP_SITE=https://kevintngo.github.io/inkloop/ npm run test:browser` to exercise the public site.
