/**
 * Tag rules shared by the rendered site and the build configuration.
 *
 * This module must stay free of Node built-ins: it is bundled into the
 * Cloudflare worker that prerenders the pages, where `node:fs` and friends are
 * not usable. Disk access lives in `content-tags.mjs`, which only the Astro
 * config imports.
 */

/**
 * A tag needs to group at least this many pieces of content before its archive
 * page carries enough value to be worth indexing.
 */
export const MIN_ITEMS_FOR_INDEXABLE_TAG = 2;

/**
 * Turns a human tag label into the slug used by `/tags/[tag]`.
 * @param {string} tag
 * @returns {string}
 */
export function slugifyTag(tag) {
  return tag
    .trim()
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
