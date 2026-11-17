import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

import {
  absoluteUrl,
  breadcrumbSchema,
  faqPageSchema,
  itemListSchema,
  pageUrl,
  sameAsLinks,
} from "../src/lib/seo.ts";
import { createTagIndex, isIndexableTag, slugifyTag, tagItemCount } from "../src/lib/tags.ts";
import { lastmodByPath, thinTagSlugs } from "../src/lib/content-tags.mjs";

test("itemListSchema exposes service names and canonical URLs", () => {
  assert.deepEqual(itemListSchema({
    path: "/services",
    items: [
      { title: "Cloud Architecture", filename: "cloud-architecture" },
      { title: "Backend Development", filename: "backend-development" },
    ],
  }), {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Cloud Architecture, Backend & Linux Services",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Cloud Architecture",
        url: "https://spluca.org/services/cloud-architecture/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Backend Development",
        url: "https://spluca.org/services/backend-development/",
      },
    ],
  });
});

test("itemListSchema supports project and article collection names", () => {
  assert.equal(itemListSchema({
    name: "Projects and Code",
    path: "/projects",
    items: [{ title: "Mikrom", filename: "mikrom" }],
  }).name, "Projects and Code");

  assert.equal(itemListSchema({
    name: "Technical Articles",
    path: "/blog",
    items: [{ title: "MicroVMs", filename: "micro-virtual-machines" }],
  }).itemListElement[0].url, "https://spluca.org/blog/micro-virtual-machines/");
});

test("absoluteUrl normalizes site paths without trailing slashes", () => {
  assert.equal(absoluteUrl("/blog/example"), "https://spluca.org/blog/example");
  assert.equal(absoluteUrl("/"), "https://spluca.org");
  assert.equal(absoluteUrl("https://example.com/page"), "https://example.com/page");
});

test("sameAsLinks excludes empty social profiles", () => {
  assert.deepEqual(sameAsLinks(), [
    "https://github.com/antpard",
    "https://www.linkedin.com/in/antpard",
  ]);
});

test("services page contains international positioning and internal conversion links", async () => {
  const page = await readFile("src/pages/services/index.astro", "utf8");

  assert.match(page, /Cloud, Backend &(?:amp;|&) Linux Engineering Services/);
  assert.match(page, /Where I can contribute/);
  assert.match(page, /href="\/projects"/);
  assert.match(page, /href="\/blog"/);
  assert.match(page, /href="\/contact"/);
});

test("core pages use grounded, collaborative positioning", async () => {
  const [variables, about, services, projects, backend, linux] = await Promise.all([
    readFile("src/lib/variables.ts", "utf8"),
    readFile("src/pages/about.astro", "utf8"),
    readFile("src/pages/services/index.astro", "utf8"),
    readFile("src/pages/projects/index.astro", "utf8"),
    readFile("src/pages/services/backend-development.md", "utf8"),
    readFile("src/pages/services/linux-system-administration.md", "utf8"),
  ]);

  assert.match(variables, /I help teams make sense of complex systems\./);
  assert.match(about, /I work on cloud infrastructure, Linux platforms, backend services, and developer tools, drawing on nearly 25 years of experience across those areas\./);
  assert.match(services, /I work with international teams on cloud infrastructure, backend systems, Linux, Kubernetes, and platform engineering problems\./);
  assert.match(projects, /Projects and systems I have worked on, with an emphasis on learning, reliability, and practical operations\./);
  assert.doesNotMatch(services, /Why work with me/);
  assert.doesNotMatch(backend, /blazing-fast|\*\*Best for:\*\*/);
  assert.doesNotMatch(linux, /\*\*Best for:\*\*/);
});

test("services include focused Kubernetes work without duplicate backend pages", async () => {
  const [kubernetesPage, backendPage, serviceFiles] = await Promise.all([
    readFile("src/pages/services/kubernetes-platform-engineering.md", "utf8"),
    readFile("src/pages/services/backend-development.md", "utf8"),
    readdir("src/pages/services"),
  ]);

  assert.match(kubernetesPage, /title: "Kubernetes Platform Engineering/);
  assert.match(kubernetesPage, /reliable Kubernetes platform/);
  assert.match(backendPage, /title: "Backend Development — Ruby, Go & Rust/);
  assert.equal(serviceFiles.filter((file) => file.includes("backend-development")).length, 1);
});

test("project pages expose evidence-based case studies with service links", async () => {
  const mpaka = await readFile("src/pages/projects/mpaka.md", "utf8");

  assert.match(mpaka, /## Case study: designing a boundary before a sandbox/);
  assert.match(mpaka, /\]\(\/services\/cloud-architecture\)/);
  assert.match(mpaka, /\]\(\/services\/backend-development\)/);
});

test("service layout provides a descriptive contact conversion link", async () => {
  const layout = await readFile("src/layouts/ServiceLayout.astro", "utf8");

  assert.match(layout, /href="\/contact"/);
  assert.match(layout, /discuss your infrastructure needs/);
});

test("project case studies provide a descriptive contact link", async () => {
  const mpaka = await readFile("src/pages/projects/mpaka.md", "utf8");

  assert.match(mpaka, /\]\(\/contact\)/);
});

test("project detail layout presents a case study at a glance", async () => {
  const layout = await readFile("src/layouts/ProjectLayout.astro", "utf8");

  assert.match(layout, /At a glance/);
  assert.match(layout, /frontmatter\.description/);
  assert.match(layout, /Project focus/);
  assert.match(layout, /View repository/);
  assert.match(layout, /Open live product/);
});

test("footer uses a stable professional signoff", async () => {
  const footer = await readFile("src/components/Footer.astro", "utf8");

  assert.match(footer, /Building reliable systems/);
  assert.match(footer, /All rights reserved/);
  assert.doesNotMatch(footer, /const quotes =/);
  assert.doesNotMatch(footer, /getElementById\("quote"\)/);
});

test("article details expose safe related reading and sequence navigation", async () => {
  const layout = await readFile("src/layouts/BlogLayout.astro", "utf8");
  const discovery = await readFile("src/components/ArticleDiscovery.astro", "utf8");

  assert.doesNotMatch(layout, /from ["']\.\.\/lib\/list["']/);
  assert.match(layout, /ArticleDiscovery/);
  assert.match(discovery, /relatedArticles/);
  assert.match(discovery, /Previous article/);
  assert.match(discovery, /Next article/);
});

test("about page explains the working relationship and next step", async () => {
  const page = await readFile("src/pages/about.astro", "utf8");

  assert.match(page, /How I work/);
  assert.match(page, /What teams can expect/);
  assert.match(page, /href="\/contact"/);
});

test("SEO articles target focused infrastructure questions and link to relevant services", async () => {
  const articles = await Promise.all([
    readFile("src/pages/blog/designing-a-reliable-kubernetes-platform.md", "utf8"),
    readFile("src/pages/blog/rust-vs-go-for-infrastructure-backends.md", "utf8"),
    readFile("src/pages/blog/microvms-vs-containers-for-multitenant-workloads.md", "utf8"),
  ]);

  assert.match(articles[0], /title: "Designing a Reliable Kubernetes Platform for Small Teams"/);
  assert.match(articles[0], /\]\(\/services\/kubernetes-platform-engineering\)/);
  assert.match(articles[1], /title: "Rust vs Go for Infrastructure Backends"/);
  assert.match(articles[1], /\]\(\/services\/backend-development\)/);
  assert.match(articles[2], /title: "MicroVMs vs Containers for Multi-Tenant Workloads"/);
  assert.match(articles[2], /\]\(\/services\/cloud-architecture\)/);
});

test("articles keep their emoji section headings below the page H1", async () => {
  const articles = await Promise.all([
    readFile("src/pages/blog/designing-a-reliable-kubernetes-platform.md", "utf8"),
    readFile("src/pages/blog/rust-vs-go-for-infrastructure-backends.md", "utf8"),
    readFile("src/pages/blog/microvms-vs-containers-for-multitenant-workloads.md", "utf8"),
  ]);

  for (const article of articles) {
    assert.match(article, /^## \p{Extended_Pictographic}/mu);
  }
});

test("home article section limits the list to five and links to the full blog", async () => {
  const homeArticles = await readFile("src/components/home/FeaturedArticles.astro", "utf8");

  assert.match(homeArticles, /featuredArticles\.slice\(0, 5\)/);
  assert.match(homeArticles, /<Anchor url="\/blog"/);
});

test("home article data includes all blog posts before the display limit", async () => {
  const featuredData = await readFile("src/lib/featured.ts", "utf8");
  const articleBlock = featuredData.slice(featuredData.indexOf("export const featuredArticles"));

  assert.doesNotMatch(articleBlock, /\.filter\(\(project\) => project\.featured\)/);
  assert.match(articleBlock, /\.sort\(\(a, b\) =>/);
});

test("home exposes both conversion and proof paths", async () => {
  const [home, hero] = await Promise.all([
    readFile("src/pages/index.astro", "utf8"),
    readFile("src/components/home/Hero.astro", "utf8"),
  ]);

  assert.match(home, /url="\/contact"/);
  assert.match(hero, /GLOBAL\.heroEyebrow/);
  assert.match(hero, /GLOBAL\.heroProof/);
  assert.match(hero, /url="\/projects"/);
});

test("home sections have distinct service, project, and editorial hierarchy", async () => {
  const home = await readFile("src/pages/index.astro", "utf8");

  assert.ok(home.indexOf("<FeaturedServices") < home.indexOf("<FeaturedProjects"));
  assert.ok(home.indexOf("<FeaturedProjects") < home.indexOf("<FeaturedArticles"));
  assert.match(home, /Have a difficult system to solve/);
  assert.match(home, /url="\/contact"/);
});

test("home previews preserve useful metadata and descriptive project actions", async () => {
  const [articles, projects] = await Promise.all([
    readFile("src/components/home/FeaturedArticles.astro", "utf8"),
    readFile("src/components/ProjectSnippet.astro", "utf8"),
  ]);

  assert.match(articles, /featuredArticles\.slice\(0, 5\)/);
  assert.match(articles, /timestamp/);
  assert.match(articles, /duration/);
  assert.match(projects, /View repository/);
  assert.match(projects, /Open live product/);
});

test("content indexes expose their primary decision paths", async () => {
  const [services, projects, blog] = await Promise.all([
    readFile("src/pages/services/index.astro", "utf8"),
    readFile("src/pages/projects/index.astro", "utf8"),
    readFile("src/pages/blog/index.astro", "utf8"),
  ]);

  assert.match(services, /How I work/);
  assert.match(services, /Start a conversation/);
  assert.match(projects, /Selected projects/);
  assert.match(blog, /Featured article/);
});

test("detail layouts offer a meaningful next step", async () => {
  const [service, project, article] = await Promise.all([
    readFile("src/layouts/ServiceLayout.astro", "utf8"),
    readFile("src/layouts/ProjectLayout.astro", "utf8"),
    readFile("src/layouts/BlogLayout.astro", "utf8"),
  ]);

  assert.match(service, /href="\/contact"/);
  assert.match(project, /href="\/contact"/);
  assert.match(article, /url="\/blog"/);
});

test("faqPageSchema exposes question and answer entities", () => {
  assert.deepEqual(faqPageSchema([
    { question: "Who is this service for?", answer: "International engineering teams." },
  ]), {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [{
      "@type": "Question",
      name: "Who is this service for?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "International engineering teams.",
      },
    }],
  });
});

test("services page contains useful questions and answers", async () => {
  const page = await readFile("src/pages/services/index.astro", "utf8");

  assert.match(page, /Frequently asked questions/);
  assert.match(page, /Do you work with international teams\?/);
  assert.match(page, /href="\/contact"/);
});

test("contact page explains how to start a conversation", async () => {
  const page = await readFile("src/pages/contact.astro", "utf8");

  assert.match(page, /Email Antonio/);
  assert.match(page, /What to include/);
  assert.match(page, /What happens next/);
  assert.match(page, /mailto:apardo@spluca\.org/);
  assert.match(page, /WhatsApp/);
});

test("service details expose a clear summary and return path", async () => {
  const layout = await readFile("src/layouts/ServiceLayout.astro", "utf8");

  assert.match(layout, /url="\/services"/);
  assert.match(layout, /frontmatter\.description/);
  assert.match(layout, /zag-cta-primary/);
});

test("older articles have specific metadata and internal discovery links", async () => {
  const [microvms, grpc, knative, axum] = await Promise.all([
    readFile("src/pages/blog/micro-virtual-machines.md", "utf8"),
    readFile("src/pages/blog/understanding-grpc-and-protocol-buffers.md", "utf8"),
    readFile("src/pages/blog/knative-simplifying-serverless-development-on-kubernetes.md", "utf8"),
    readFile("src/pages/blog/getting-started-with-axum-and-tokio.md", "utf8"),
  ]);

  assert.match(microvms, /title: "MicroVMs for Secure Multi-Tenant Edge Workloads"/);
  assert.match(microvms, /\]\(\/services\/cloud-architecture\)/);
  assert.match(grpc, /title: "gRPC and Protocol Buffers for Backend Services"/);
  assert.match(grpc, /\]\(\/services\/backend-development\)/);
  assert.match(knative, /title: "Knative for Serverless Workloads on Kubernetes"/);
  assert.match(knative, /\]\(\/services\/kubernetes-platform-engineering\)/);
  assert.match(axum, /title: "Building a REST API with Axum and Tokio"/);
  assert.match(axum, /\]\(\/services\/backend-development\)/);
});

test("blog Open Graph metadata includes article section and tags", async () => {
  const [seo, blogLayout] = await Promise.all([
    readFile("src/components/Seo.astro", "utf8"),
    readFile("src/layouts/BlogLayout.astro", "utf8"),
  ]);

  assert.match(seo, /articleSection\?: string/);
  assert.match(seo, /articleTags\?: string\[\]/);
  assert.match(seo, /property="article:section"/);
  assert.match(seo, /property="article:tag"/);
  assert.match(blogLayout, /articleSection="Technical articles"/);
  assert.match(blogLayout, /articleTags=\{frontmatter\.tags\}/);
});

test("about page is discoverable and positioned for international clients", async () => {
  const [page, variables] = await Promise.all([
    readFile("src/pages/about.astro", "utf8"),
    readFile("src/lib/variables.ts", "utf8"),
  ]);

  assert.match(variables, /about: "\/about"/);
  assert.match(page, /title=\{`\$\{GLOBAL\.aboutTitle\}/);
  assert.match(page, /international teams/);
  assert.match(page, /href="\/services"/);
  assert.match(page, /href="\/contact"/);
});

test("service metadata matches high-intent international searches", async () => {
  const [cloud, kubernetes, backend, linux] = await Promise.all([
    readFile("src/pages/services/cloud-architecture.md", "utf8"),
    readFile("src/pages/services/kubernetes-platform-engineering.md", "utf8"),
    readFile("src/pages/services/backend-development.md", "utf8"),
    readFile("src/pages/services/linux-system-administration.md", "utf8"),
  ]);

  assert.match(cloud, /Cloud infrastructure consulting/);
  assert.match(kubernetes, /Kubernetes platform consulting/);
  assert.match(backend, /Backend development for international teams/);
  assert.match(linux, /Linux server hardening/);
});

test("service introductions describe client problems before listing technologies", async () => {
  const [cloud, kubernetes, backend, linux] = await Promise.all([
    readFile("src/pages/services/cloud-architecture.md", "utf8"),
    readFile("src/pages/services/kubernetes-platform-engineering.md", "utf8"),
    readFile("src/pages/services/backend-development.md", "utf8"),
    readFile("src/pages/services/linux-system-administration.md", "utf8"),
  ]);

  assert.match(cloud, /reliability, security, or operating costs/);
  assert.match(kubernetes, /delivery bottlenecks or operational risk/);
  assert.match(backend, /slow delivery, unreliable integrations, or difficult-to-change services/);
  assert.match(linux, /security gaps, recurring incidents, or unclear operational ownership/);
});

// --- Technical SEO guards -------------------------------------------------

const MARKDOWN_DIRS = ["src/pages/blog", "src/pages/projects", "src/pages/services"];

/** Reads every Markdown content page as `{ path, source }`. */
async function readMarkdownPages() {
  const pages = [];

  for (const dir of MARKDOWN_DIRS) {
    for (const file of await readdir(dir)) {
      if (!file.endsWith(".md")) continue;
      pages.push({ path: `${dir}/${file}`, source: await readFile(`${dir}/${file}`, "utf8") });
    }
  }

  return pages;
}

/** Strips fenced code blocks so `# comment` lines are not read as headings. */
function withoutCodeFences(source) {
  let fenced = false;

  return source
    .split("\n")
    .filter((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        fenced = !fenced;
        return false;
      }
      return !fenced;
    })
    .join("\n");
}

test("pageUrl matches the trailing-slash URLs the site serves and the sitemap lists", () => {
  assert.equal(pageUrl("/"), "https://spluca.org/");
  assert.equal(pageUrl("/blog"), "https://spluca.org/blog/");
  assert.equal(pageUrl("/blog/example"), "https://spluca.org/blog/example/");
  // Already-absolute URLs (e.g. from generateSourceUrl) are normalized too.
  assert.equal(pageUrl("https://spluca.org/services/x"), "https://spluca.org/services/x/");
});

test("absoluteUrl stays slash-free so asset and image URLs keep working", () => {
  assert.equal(absoluteUrl("spluca.png"), "https://spluca.org/spluca.png");
  assert.equal(absoluteUrl("apardo-512.jpg"), "https://spluca.org/apardo-512.jpg");
});

test("breadcrumb entries point at the canonical trailing-slash URLs", () => {
  const crumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Articles", path: "/blog" },
  ]);

  assert.equal(crumbs.itemListElement[0].item, "https://spluca.org/");
  assert.equal(crumbs.itemListElement[1].item, "https://spluca.org/blog/");
});

test("the SEO head emits one canonical form and no obsolete language metas", async () => {
  const seo = await readFile("src/components/Seo.astro", "utf8");

  assert.match(seo, /const canonicalUrl = pageUrl\(canonicalPath\);/);
  assert.match(seo, /property="og:url" content=\{canonicalUrl\}/);
  assert.match(seo, /property="og:locale"/);
  // Both were non-standard and ignored by search engines.
  assert.doesNotMatch(seo, /http-equiv="content-language"/);
  assert.doesNotMatch(seo, /name="language"/);
});

test("noindex pages still pass link equity to the pages they list", async () => {
  const seo = await readFile("src/components/Seo.astro", "utf8");

  assert.match(seo, /noindex \? "noindex, follow" : "index, follow"/);
});

test("blog posts can declare a revision date that reaches search engines", async () => {
  const [seo, layout] = await Promise.all([
    readFile("src/components/Seo.astro", "utf8"),
    readFile("src/layouts/BlogLayout.astro", "utf8"),
  ]);

  assert.match(seo, /property="article:modified_time"/);
  assert.match(layout, /modifiedTime=\{frontmatter\.updated\}/);
});

// --- Tag archives ---------------------------------------------------------

test("a tag archive needs more than one page before it is worth indexing", () => {
  const article = { title: "A", description: "", tags: ["rust", "solo"], time: 1, featured: false, timestamp: "2026-01-01", filename: "a" };
  const service = { title: "S", description: "", tags: ["rust"], timestamp: "2026-01-01", filename: "s" };

  const entries = createTagIndex({ articles: [article], services: [service], projects: [] });
  const rust = entries.find((entry) => entry.slug === "rust");
  const solo = entries.find((entry) => entry.slug === "solo");

  assert.equal(rust.slug, "rust");
  assert.equal(tagItemCount(rust), 2);
  assert.equal(isIndexableTag(rust), true);

  assert.equal(solo.slug, "solo");
  assert.equal(tagItemCount(solo), 1);
  assert.equal(isIndexableTag(solo), false);
});

test("thin tag archives are marked noindex and kept out of the sitemap", async () => {
  const [tagPage, config] = await Promise.all([
    readFile("src/pages/tags/[tag].astro", "utf8"),
    readFile("astro.config.mjs", "utf8"),
  ]);

  assert.match(tagPage, /noindex=\{!indexable\}/);
  assert.match(config, /filter: \(page\) => !isThinTagPage\(page\)/);
});

test("the sitemap and the rendered pages agree on which tags are thin", async () => {
  const thin = await thinTagSlugs();

  // Tags carried by several articles must stay indexable in both places.
  assert.equal(thin.has(slugifyTag("Kubernetes")), false);
  assert.equal(thin.has(slugifyTag("Rust")), false);
  // A tag used by a single page must not survive in either.
  assert.equal(thin.has(slugifyTag("science")), true);
});

test("the topics index exists so tag breadcrumbs do not point at a 404", async () => {
  const [index, tagPage] = await Promise.all([
    readFile("src/pages/tags/index.astro", "utf8"),
    readFile("src/pages/tags/[tag].astro", "utf8"),
  ]);

  assert.match(index, /canonicalPath="\/tags"/);
  assert.match(index, /Main topics/);
  assert.match(index, /href="\/blog"/);
  assert.match(tagPage, /\{ name: "Topics", path: "\/tags" \}/);
});

test("the sitemap carries a publication date for every content page", async () => {
  const lastmod = await lastmodByPath();

  assert.ok(lastmod.has("/blog/micro-virtual-machines/"));
  assert.ok(lastmod.has("/projects/mpaka/"));
  // Section indexes inherit the date of their newest entry.
  assert.ok(lastmod.has("/blog/"));
  assert.match(lastmod.get("/blog/micro-virtual-machines/"), /^\d{4}-\d{2}-\d{2}T/);
});

// --- Content hygiene ------------------------------------------------------

test("no content page repeats its title as a Markdown H1", async () => {
  const offenders = [];

  for (const { path, source } of await readMarkdownPages()) {
    const body = withoutCodeFences(source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""));
    if (/^# \S/m.test(body)) offenders.push(path);
  }

  // The layouts already render frontmatter `title` as the page's only H1.
  assert.deepEqual(offenders, []);
});

test("every content page has a meta description search engines can show in full", async () => {
  const offenders = [];

  for (const { path, source } of await readMarkdownPages()) {
    const match = source.match(/^description:[ \t]*(.+)$/m);
    assert.ok(match, `${path} has no description`);

    const length = match[1].trim().replace(/^["']|["']$/g, "").length;
    // Below ~110 a snippet wastes the slot; above ~165 Google truncates it.
    if (length < 110 || length > 165) offenders.push(`${path} (${length})`);
  }

  assert.deepEqual(offenders, []);
});

test("the footer links every section, keeping each one hop from any page", async () => {
  const [variables, footer] = await Promise.all([
    readFile("src/lib/variables.ts", "utf8"),
    readFile("src/components/Footer.astro", "utf8"),
  ]);

  assert.match(variables, /topics: "\/tags"/);
  // The footer renders GLOBAL.menu in full, so every destination is reachable
  // sitewide even when the header keeps a shorter primary path.
  assert.match(footer, /Object\.entries\(GLOBAL\.menu\)\.map/);
});

test("service pages link to the articles that evidence them", async () => {
  const services = ["backend-development", "cloud-architecture",
    "kubernetes-platform-engineering", "linux-system-administration"];

  for (const service of services) {
    const page = await readFile(`src/pages/services/${service}.md`, "utf8");
    assert.match(page, /## Related reading/, `${service} has no related reading`);
    assert.match(page, /\]\(\/blog\//, `${service} links to no article`);
  }
});

test("every technical article links onward to a service, project, or article", async () => {
  // The Guerilla Open Access Manifesto is not technical and has no honest
  // destination to link to.
  const exempt = new Set(["guerrilla-open-manifesto.md"]);
  const orphans = [];

  for (const file of await readdir("src/pages/blog")) {
    if (!file.endsWith(".md") || exempt.has(file)) continue;

    const source = await readFile(`src/pages/blog/${file}`, "utf8");
    if (!/\]\(\/(blog|services|projects|contact)/.test(source)) orphans.push(file);
  }

  assert.deepEqual(orphans, []);
});

test("no content page is left without an inbound internal link", async () => {
  // The Guerilla Open Access Manifesto sits outside the technical content and
  // has no page that would link to it honestly.
  const exempt = new Set(["src/pages/blog/guerrilla-open-manifesto.md"]);
  const pages = await readMarkdownPages();
  const sources = pages.map(({ source }) => source).join("\n");
  const unlinked = [];

  for (const { path } of pages) {
    if (exempt.has(path)) continue;
    const [, type, file] = path.match(/^src\/pages\/(\w+)\/(.+)\.md$/);
    const target = `](/${type}/${file})`;
    if (!sources.includes(target)) unlinked.push(`${type}/${file}`);
  }

  assert.deepEqual(unlinked, []);
});
