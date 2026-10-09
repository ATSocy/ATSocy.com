import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Per-page `lastmod` for the sitemap. `@astrojs/sitemap` cannot read page
 * source, so this reads the frontmatter dates from the content collections.
 * Only `updatedDate` and `pubDate` are read, one line each.
 */

const COLLECTIONS = [
  { dir: 'news', prefix: '' },
  { dir: 'kya', prefix: '/kya' },
  { dir: 'guides', prefix: '/guides' },
] as const;

const contentRoot = fileURLToPath(new URL('../../content/', import.meta.url));

function frontmatterDate(source: string, key: string): Date | undefined {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const raw = frontmatter.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1];
  if (!raw) return undefined;
  const date = new Date(raw.trim().replace(/^['"]|['"]$/g, ''));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function newest(dates: readonly Date[]): Date | undefined {
  return dates.reduce<Date | undefined>(
    (latest, date) => (!latest || date > latest ? date : latest),
    undefined,
  );
}

/** Map of URL pathname (no trailing slash) to ISO `lastmod`. */
export function buildLastmodMap(): Map<string, string> {
  const map = new Map<string, string>();
  const newestByCollection = new Map<string, Date>();

  for (const { dir, prefix } of COLLECTIONS) {
    const dates: Date[] = [];

    for (const file of readdirSync(`${contentRoot}${dir}`)) {
      const match = file.match(/^(.+)\.mdx?$/);
      if (!match || match[1] === 'template') continue;

      const source = readFileSync(`${contentRoot}${dir}/${file}`, 'utf8');
      const date = frontmatterDate(source, 'updatedDate') ?? frontmatterDate(source, 'pubDate');
      if (!date) continue;

      map.set(`${prefix}/${match[1].toLowerCase()}`, date.toISOString());
      dates.push(date);
    }

    const latest = newest(dates);
    if (latest) newestByCollection.set(dir, latest);
  }

  const index = (dir: string) => newestByCollection.get(dir);
  const set = (path: string, date: Date | undefined) => {
    if (date) map.set(path, date.toISOString());
  };

  set('/news', index('news'));
  set('/kya', index('kya'));
  set('/guides', index('guides'));
  set('', newest([index('news'), index('kya')].filter((d): d is Date => Boolean(d))));

  return map;
}
