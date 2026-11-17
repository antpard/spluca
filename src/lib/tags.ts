import type {
  ArticleFrontmatter,
  ProjectFrontmatter,
  ServiceFrontmatter,
} from "./types";
import {
  MIN_ITEMS_FOR_INDEXABLE_TAG,
  slugifyTag,
} from "./tag-slug.mjs";

// Re-exported so pages and the sitemap config share one slug implementation.
export { slugifyTag, MIN_ITEMS_FOR_INDEXABLE_TAG };

export type TaggableItem =
  | ArticleFrontmatter
  | ProjectFrontmatter
  | ServiceFrontmatter;

export type TagIndexInput = {
  articles: TaggableItem[];
  services: TaggableItem[];
  projects: TaggableItem[];
};

export type TagEntry = {
  label: string;
  slug: string;
  items: TagIndexInput;
};

export function displayTagLabel(tag: string): string {
  return tag.trim().toLowerCase() === "go" ? "Go programming language" : tag.trim();
}

export function createTagIndex(input: TagIndexInput): TagEntry[] {
  const entries = new Map<string, TagEntry>();

  for (const [kind, items] of Object.entries(input) as [
    keyof TagIndexInput,
    TaggableItem[],
  ][]) {
    for (const item of items) {
      for (const rawTag of item.tags ?? []) {
        const label = rawTag.trim();
        const slug = slugifyTag(label);
        if (!slug) continue;

        let entry = entries.get(slug);
        if (!entry) {
          entry = {
            label,
            slug,
            items: { articles: [], services: [], projects: [] },
          };
          entries.set(slug, entry);
        }

        if (!entry.items[kind].includes(item)) {
          entry.items[kind].push(item);
        }
      }
    }
  }

  return [...entries.values()].sort((a, b) =>
    a.label.localeCompare(b.label, undefined, { sensitivity: "base" }),
  );
}

export function getTagEntry(
  entries: TagEntry[],
  slug: string,
): TagEntry | undefined {
  const normalizedSlug = slugifyTag(slug);
  return entries.find((entry) => entry.slug === normalizedSlug);
}

/** Total number of articles, services and projects grouped under a tag. */
export function tagItemCount(entry: TagEntry): number {
  return (
    entry.items.articles.length +
    entry.items.services.length +
    entry.items.projects.length
  );
}

/**
 * A tag page is only worth indexing once it groups enough content to be more
 * useful than the pages it links to. Thinner archives stay reachable and keep
 * passing link equity, but are kept out of the index and the sitemap.
 */
export function isIndexableTag(entry: TagEntry): boolean {
  return tagItemCount(entry) >= MIN_ITEMS_FOR_INDEXABLE_TAG;
}
