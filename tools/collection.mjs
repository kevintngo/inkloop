import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { parse } from 'yaml';

export const root = new URL('../', import.meta.url);

export async function discover(base = root) {
  const entries = await readdir(new URL('skills/', base), { withFileTypes: true });
  const names = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
  if (!names.length) throw new Error('No skills found in skills/.');

  return Promise.all(
    names.map(async (name) => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64)
        throw new Error(`Invalid skill directory: ${name}`);
      const skill = new URL(`skills/${name}/`, base);
      const source = await readFile(new URL('SKILL.md', skill), 'utf8');
      const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
      if (!header) throw new Error(`Missing frontmatter in ${name}/SKILL.md`);
      const data = parse(header[1]);
      if (data?.name !== name)
        throw new Error(`The name in ${name}/SKILL.md must match its directory.`);
      if (
        typeof data.description !== 'string' ||
        !data.description.trim() ||
        data.description.length > 1024
      )
        throw new Error(`Provide a description of 1–1024 characters for ${name}.`);
      const title =
        data.metadata?.title ??
        name
          .split('-')
          .map((word) => word[0].toUpperCase() + word.slice(1))
          .join(' ');
      const summary = data.metadata?.summary ?? data.description;
      if (![title, summary].every((text) => typeof text === 'string' && text.trim()))
        throw new Error(`Use text for ${name}'s title and summary.`);
      const site = new URL(`site/${name}/`, base);
      const custom = existsSync(new URL('build.mjs', site));
      const gallery = custom || existsSync(new URL('index.html', site));
      const cover = existsSync(new URL('media/cover.webp', site));
      return { name, title, summary, skill, site, custom, gallery, cover };
    }),
  );
}

function escape(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function card({ name, title, summary, gallery, cover }) {
  const source = `https://github.com/kevintngo/inkloop/tree/main/skills/${name}`;
  const url = gallery ? `./${name}/` : source;
  const art = cover ? `<img src="./${name}/media/cover.webp" alt="" width="1800" height="600">` : '';
  return `<article id="${name}">
    <a class="preview" href="${url}">
      ${art}
      <div class="caption">
        <div><h2>${escape(title)}</h2><p>${escape(summary)}</p></div>
        <span class="action">${gallery ? 'Open gallery' : 'View skill'} <span aria-hidden="true">↗</span></span>
      </div>
    </a>
    <div class="command">
      <code>npx skills add kevintngo/inkloop <span>--skill</span> ${name}</code>
      <button type="button" aria-label="Copy install command for ${escape(title)}">Copy</button>
    </div>
  </article>`;
}
