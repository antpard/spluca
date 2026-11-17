// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from "@tailwindcss/vite";
import cloudflare from '@astrojs/cloudflare';
import rehypeExternalLinks from 'rehype-external-links';
import { lastmodByPath, thinTagSlugs } from './src/lib/content-tags.mjs';

// Resolved once at config load: the sitemap runs outside Vite, so it cannot use
// the site's own `import.meta.glob` content loaders.
const thinTags = await thinTagSlugs();
const lastmod = await lastmodByPath();

/** Tag archives with too little content are kept out of the sitemap. */
const isThinTagPage = (url) => {
  const match = new URL(url).pathname.match(/^\/tags\/([^/]+)\/?$/);
  return match ? thinTags.has(match[1]) : false;
};

// https://astro.build/config
export default defineConfig({
  site: 'https://spluca.org',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !isThinTagPage(page),
      serialize: (item) => {
        const date = lastmod.get(new URL(item.url).pathname);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],
  markdown: {
    processor: unified({
      rehypePlugins: [[
        rehypeExternalLinks,
        { target: '_blank', rel: ['noopener', 'noreferrer'] },
      ]],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
  adapter: cloudflare({
    // Optimize images with sharp at build time -> static files, no runtime /_image endpoint
    imageService: 'compile',
    platformProxy: {
      enabled: true
    }
  }),
  vite: {
    plugins: [tailwindcss()],
  },
});
