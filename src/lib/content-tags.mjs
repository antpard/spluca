/**
 * Frontmatter reader for `astro.config.mjs`.
 *
 * The site loads content through `import.meta.glob`, which only exists inside
 * Vite. The sitemap integration runs in the config file, outside that pipeline,
 * so it needs a plain-Node way to answer two questions:
 *
 *   - which tag pages are too thin to deserve a place in the index, and
 *   - when was each page's content last published.
 *
 * This module reads from disk, so it must never be imported by a page: those
 * are prerendered inside a Cloudflare worker with no filesystem. The tag rules
 * both sides share live in `tag-slug.mjs`.
 */

import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { MIN_ITEMS_FOR_INDEXABLE_TAG, slugifyTag } from "./tag-slug.mjs";

export { MIN_ITEMS_FOR_INDEXABLE_TAG, slugifyTag };

const PAGES_DIR = fileURLToPath(new URL("../pages/", import.meta.url));

/** Content directories that produce tagged, routable pages. */
export const CONTENT_TYPES = ["blog", "projects", "services"];

/**
 * Extracts the raw frontmatter block of a Markdown file.
 * @param {string} source
 * @returns {string}
 */
function frontmatterBlock(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : "";
}

/**
 * Reads a single scalar frontmatter field, stripping optional quotes.
 * @param {string} block
 * @param {string} field
 * @returns {string | undefined}
 */
function scalarField(block, field) {
  const match = block.match(new RegExp(`^${field}:[ \\t]*(.+)$`, "m"));
  if (!match) return undefined;
  return match[1].trim().replace(/^["']|["']$/g, "");
}

/**
 * Reads the inline `tags: [...]` array from a frontmatter block.
 * @param {string} block
 * @returns {string[]}
 */
function tagsField(block) {
  const match = block.match(/^tags:[ \t]*\[(.*)\]$/m);
  if (!match) return [];
  return match[1]
    .split(",")
    .map((tag) => tag.trim().replace(/^["']|["']$/g, "").trim())
    .filter(Boolean);
}

/**
 * @typedef {object} ContentEntry
 * @property {string} type       Content directory ("blog", "projects", ...).
 * @property {string} filename   Slug declared in frontmatter.
 * @property {string} routePath  Served path, with trailing slash.
 * @property {string[]} tags     Tag labels as written by the author.
 * @property {string | undefined} timestamp
 * @property {string | undefined} updated
 */

/** @type {Promise<ContentEntry[]> | undefined} */
let cachedEntries;

/**
 * Reads every Markdown page's frontmatter once per process.
 * @returns {Promise<ContentEntry[]>}
 */
export function readContentEntries() {
  cachedEntries ??= (async () => {
    /** @type {ContentEntry[]} */
    const entries = [];

    for (const type of CONTENT_TYPES) {
      const dir = path.join(PAGES_DIR, type);
      /** @type {string[]} */
      let files;
      try {
        files = await readdir(dir);
      } catch {
        continue;
      }

      for (const file of files) {
        if (!file.endsWith(".md")) continue;

        const block = frontmatterBlock(
          await readFile(path.join(dir, file), "utf8"),
        );
        const filename = scalarField(block, "filename") ?? file.replace(/\.md$/, "");

        entries.push({
          type,
          filename,
          routePath: `/${type}/${filename}/`,
          tags: tagsField(block),
          timestamp: scalarField(block, "timestamp"),
          updated: scalarField(block, "updated"),
        });
      }
    }

    return entries;
  })();

  return cachedEntries;
}

/**
 * Counts how many pieces of content carry each tag slug.
 * @returns {Promise<Map<string, number>>}
 */
export async function tagCounts() {
  const counts = new Map();

  for (const entry of await readContentEntries()) {
    // A tag listed twice on one page must not inflate its own count.
    const slugs = new Set(entry.tags.map(slugifyTag).filter(Boolean));
    for (const slug of slugs) {
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
  }

  return counts;
}

/**
 * Tag slugs whose archive page groups too little content to be worth indexing.
 * @param {number} [minItems]
 * @returns {Promise<Set<string>>}
 */
export async function thinTagSlugs(minItems = MIN_ITEMS_FOR_INDEXABLE_TAG) {
  const thin = new Set();

  for (const [slug, count] of await tagCounts()) {
    if (count < minItems) thin.add(slug);
  }

  return thin;
}

/**
 * Last publication date per served path, for sitemap `lastmod` entries.
 * @returns {Promise<Map<string, string>>}
 */
export async function lastmodByPath() {
  const lastmod = new Map();
  /** @type {Map<string, number>} */
  const newestPerSection = new Map();


  for (const entry of await readContentEntries()) {
    const stamp = entry.updated ?? entry.timestamp;
    if (!stamp) continue;

    const date = new Date(stamp);
    if (Number.isNaN(date.getTime())) continue;

    lastmod.set(entry.routePath, date.toISOString());

    // A section index, and each tag archive, is only as fresh as its most
    // recent entry.
    const containers = [`/${entry.type}/`];
    for (const tag of entry.tags) {
      const slug = slugifyTag(tag);
      if (slug) containers.push(`/tags/${slug}/`);
    }

    for (const containerPath of containers) {
      const newest = newestPerSection.get(containerPath);
      if (newest === undefined || date.getTime() > newest) {
        newestPerSection.set(containerPath, date.getTime());
        lastmod.set(containerPath, date.toISOString());
      }
    }
  }

  return lastmod;
}
