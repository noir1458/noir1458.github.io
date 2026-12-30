import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";
import { postCategoriesSchema } from "../src/lib/content/postCategories.ts";
import { slugifyTermValue } from "../src/lib/content/termSlugs.ts";
import {
  ABOUT_SECTIONS,
  APPEARANCE,
  FEATURES,
  NAVIGATION,
  PROFILE,
  SITE,
  SOCIAL,
  sitePath
} from "../src/config.ts";

const projectRoot = path.resolve(import.meta.dirname, "..");
const distRoot = path.join(projectRoot, "dist");
const contentRoot = path.join(projectRoot, "content/posts");
const publishedPostRoutesPath = path.join(projectRoot, "tests/baselines/published-post-routes.txt");
const siteOrigin = SITE.url;

function walk(directory, predicate = () => true) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(fullPath, predicate);
    return predicate(fullPath) ? [fullPath] : [];
  });
}

function resolvesPublicPath(urlPath) {
  const clean = decodeURI(urlPath.split(/[?#]/)[0]);
  const candidate = path.join(distRoot, clean.replace(/^\//, ""));
  return (
    fs.existsSync(candidate)
    || fs.existsSync(`${candidate}.html`)
    || fs.existsSync(path.join(candidate, "index.html"))
  );
}

function postPath(entry) {
  return `/posts/${entry.slug}/`;
}

function outputFileForPath(urlPath) {
  return path.join(distRoot, urlPath.replace(/^\//, ""), "index.html");
}

function tagAttribute(tag, name) {
  return tag.match(new RegExp(`\\s${name}=["']([^"']+)["']`, "i"))?.[1];
}

function findTag(html, tagName, attribute, value) {
  return [...html.matchAll(new RegExp(`<${tagName}\\b[^>]*>`, "gi"))]
    .map((match) => match[0])
    .find((tag) => tagAttribute(tag, attribute) === value);
}

function countOccurrences(source, value) {
  return source.split(value).length - 1;
}

function layoutClasses(html) {
  const layout = [...html.matchAll(/<div\b[^>]*>/gu)]
    .map((match) => match[0])
    .find((tag) => /\sdata-layout(?:[\s=>])/u.test(tag));
  return new Set((tagAttribute(layout ?? "", "class") ?? "").split(/\s+/u));
}

function structuredData(html, label) {
  const source = html.match(
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/iu
  )?.[1];
  if (!source) {
    errors.push(`${label}: missing JSON-LD`);
    return undefined;
  }

  try {
    return JSON.parse(source);
  } catch (error) {
    errors.push(`${label}: invalid JSON-LD (${error.message})`);
    return undefined;
  }
}

function escapeXml(value) {
  return value.replace(
    /[&<>"']/gu,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;"
      })[character] ?? character
  );
}

if (!fs.existsSync(distRoot)) {
  throw new Error("dist does not exist. Run npm run build first.");
}
if (!fs.existsSync(publishedPostRoutesPath)) {
  throw new Error("published post route baseline is missing");
}

const htmlFiles = walk(distRoot, (file) => file.endsWith(".html"));
const errors = [];
const baseLayoutSource = fs.readFileSync(
  path.join(projectRoot, "src/layouts/BaseLayout.astro"),
  "utf8"
);
for (const requiredLogic of [
  "heroBackground = true",
  "const showHeroBackground = APPEARANCE.banner.enabled && heroBackground;",
  'class:list={{ "has-hero-background": showHeroBackground }}',
  "{showHeroBackground && <HeroBanner />}"
]) {
  if (!baseLayoutSource.includes(requiredLogic)) {
    errors.push(`BaseLayout.astro: missing master-switch logic: ${requiredLogic}`);
  }
}
const heroVisibilityCases = [
  { bannerEnabled: true, pageEnabled: undefined, expected: true },
  { bannerEnabled: true, pageEnabled: false, expected: false },
  { bannerEnabled: false, pageEnabled: undefined, expected: false },
  { bannerEnabled: false, pageEnabled: true, expected: false }
];
for (const { bannerEnabled, pageEnabled = true, expected } of heroVisibilityCases) {
  if ((bannerEnabled && pageEnabled) !== expected) {
    errors.push(
      `hero visibility: bannerEnabled=${bannerEnabled}, pageEnabled=${pageEnabled} should be ${expected}`
    );
  }
}
const checked = new Set();
const publishedPostRoutes = fs
  .readFileSync(publishedPostRoutesPath, "utf8")
  .split("\n")
  .map((route) => route.trim())
  .filter(Boolean);
const uniquePublishedPostRoutes = new Set(publishedPostRoutes);
if (uniquePublishedPostRoutes.size !== publishedPostRoutes.length) {
  errors.push("published post route baseline contains duplicates");
}
for (const route of publishedPostRoutes) {
  if (!/^\/(?:[a-z][a-z0-9-]*\/)?posts\/[^/?#]+\/$/u.test(route)) {
    errors.push(`published post route baseline contains an invalid route: ${route}`);
  }
}
// Translations were retired; their published addresses must keep redirecting to the original post.
const retiredTranslationRoutes = new Map(
  publishedPostRoutes
    .map((route) => [route, route.match(/^\/[a-z][a-z0-9-]*(\/posts\/[^/?#]+\/)$/u)?.[1]])
    .filter(([, original]) => original)
);
const redirectFiles = new Set([path.join(distRoot, "categories/index.html")]);
for (const [route, original] of retiredTranslationRoutes) {
  const redirectFile = outputFileForPath(route);
  redirectFiles.add(redirectFile);
  if (!uniquePublishedPostRoutes.has(original)) {
    errors.push(`${route}: retired translation has no original post route ${original}`);
  }
  if (!fs.existsSync(redirectFile)) {
    errors.push(`${route}: retired translation route is missing its redirect page`);
    continue;
  }
  const refresh = findTag(fs.readFileSync(redirectFile, "utf8"), "meta", "http-equiv", "refresh");
  if (!tagAttribute(refresh ?? "", "content")?.endsWith(original)) {
    errors.push(`${route}: retired translation must redirect to ${original}`);
  }
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  for (const match of html.matchAll(/\shref=["']([^"']+)["']/g)) {
    const href = match[1];
    if (
      !href.startsWith("/")
      || href.startsWith("//")
      || href.startsWith("/_pagefind/")
      || checked.has(href)
    ) {
      continue;
    }
    checked.add(href);
    if (!resolvesPublicPath(href)) {
      errors.push(`${path.relative(distRoot, file)}: broken internal link ${href}`);
    }
  }
}

const required = [
  "index.html",
  "404.html",
  "robots.txt",
  "manifest.webmanifest",
  "tags/index.html",
  "categories/index.html",
  "archives/index.html",
  "pagefind/pagefind.js",
  ...(FEATURES.rss ? ["rss.xml"] : []),
  ...(FEATURES.sitemap ? ["sitemap-index.xml"] : []),
  ...(FEATURES.search ? ["search/index.html", "search-fallback.json"] : []),
  ...(FEATURES.projects ? ["projects/index.html"] : [])
];
for (const target of required) {
  if (!fs.existsSync(path.join(distRoot, target))) {
    errors.push(`missing required build artifact: ${target}`);
  }
}

const configuredPublicAssets = [
  SITE.author.profileImage,
  SITE.favicon,
  SITE.manifestIcon,
  SITE.socialImage,
  ...(APPEARANCE.banner.enabled ? [APPEARANCE.banner.image] : [])
];
for (const publicPath of configuredPublicAssets) {
  const target = publicPath.replace(/^\/+/, "");
  if (!fs.existsSync(path.join(distRoot, target))) {
    errors.push(`missing configured public asset: ${publicPath}`);
  }
}

const indexHtml = fs.readFileSync(path.join(distRoot, "index.html"), "utf8");
const categoryRedirectPath = path.join(distRoot, "categories/index.html");
const categoryRedirectHtml = fs.readFileSync(categoryRedirectPath, "utf8");
const categoryRefresh = findTag(categoryRedirectHtml, "meta", "http-equiv", "refresh");
if (!tagAttribute(categoryRefresh ?? "", "content")?.endsWith("/#categories")) {
  errors.push("categories/index.html: the retired index must redirect to the menu categories");
}
if (indexHtml.includes('href="/categories/"')) {
  errors.push(
    "index.html: the menu must show categories directly instead of linking to their index"
  );
}
const buildCss = walk(distRoot, (file) => file.endsWith(".css"))
  .map((file) => fs.readFileSync(file, "utf8"))
  .join("\n");
const visibleNavigationLinks = [...NAVIGATION.header, ...NAVIGATION.footer].filter(
  (link) => !link.requiresFeature || FEATURES[link.requiresFeature]
);

for (const link of visibleNavigationLinks) {
  if (!indexHtml.includes(`href="${link.href}"`)) {
    errors.push(`index.html: configured navigation link is missing: ${link.href}`);
  }
}

const collectionFiles = htmlFiles.filter(
  (file) =>
    !redirectFiles.has(file)
    && /^(?:categories|tags)\//u.test(path.relative(distRoot, file).replaceAll(path.sep, "/"))
);
for (const file of collectionFiles) {
  const html = fs.readFileSync(file, "utf8");
  const label = path.relative(distRoot, file);
  if (html.includes("data-sidebar")) {
    errors.push(`${label}: category and tag collections must not render a sidebar`);
  }
  const classes = layoutClasses(html);
  if (!classes.has("without-sidebar") || !classes.has("full-width-content")) {
    errors.push(`${label}: category and tag collections must use the full-width layout`);
  }
}

for (const file of htmlFiles) {
  if (fs.readFileSync(file, "utf8").includes("data-sidebar")) {
    errors.push(`${path.relative(distRoot, file)}: pages must not render a sidebar`);
  }
}

if (!indexHtml.includes(`rel="icon" href="${SITE.favicon}"`)) {
  errors.push(`index.html: configured favicon is missing: ${SITE.favicon}`);
}
const indexOgImage = findTag(indexHtml, "meta", "property", "og:image");
const expectedOgImage = new URL(SITE.socialImage, SITE.url).toString();
if (!indexOgImage || tagAttribute(indexOgImage, "content") !== expectedOgImage) {
  errors.push(`index.html: expected default Open Graph image ${expectedOgImage}`);
}
const indexCanonicalTag = findTag(indexHtml, "link", "rel", "canonical");
const expectedIndexCanonical = new URL("/", SITE.url).toString();
if (tagAttribute(indexCanonicalTag ?? "", "href") !== expectedIndexCanonical) {
  errors.push(`index.html: expected canonical ${expectedIndexCanonical}`);
}
const homeSchema = structuredData(indexHtml, "index.html");
if (homeSchema) {
  if (homeSchema["@type"] !== "WebSite") {
    errors.push("index.html: JSON-LD must describe a WebSite");
  }
  if (homeSchema.name !== SITE.title || homeSchema.url !== SITE.url) {
    errors.push("index.html: JSON-LD site identity does not match configuration");
  }
  if (homeSchema.author?.name !== SITE.author.name) {
    errors.push("index.html: JSON-LD author does not match configuration");
  }
}

if (indexHtml.includes("data-search-shell") !== FEATURES.search) {
  errors.push(`index.html: search UI does not match features.search=${FEATURES.search}`);
}

if (indexHtml.includes("data-appearance-picker") !== FEATURES.darkMode) {
  errors.push(`index.html: appearance UI does not match features.darkMode=${FEATURES.darkMode}`);
}

if (indexHtml.includes("data-accent-value")) {
  errors.push("index.html: removed accent presets are still rendered");
}

if (
  !indexHtml.includes("data-accent-hue")
  || !indexHtml.includes('max="360"')
  || !indexHtml.includes("data-appearance-menu")
) {
  errors.push("index.html: combined appearance controls or accent hue range are missing");
}

if (!indexHtml.includes(`data-default-accent-hue="${APPEARANCE.accentHue}"`)) {
  errors.push(`index.html: configured accent hue is missing: ${APPEARANCE.accentHue}`);
}

if (!indexHtml.includes(`data-default-theme="${APPEARANCE.defaultTheme}"`)) {
  errors.push(`index.html: configured default theme is missing: ${APPEARANCE.defaultTheme}`);
}
const initialTheme = FEATURES.darkMode ? APPEARANCE.defaultTheme : "light";
if (!indexHtml.includes(`data-theme="${initialTheme}"`)) {
  errors.push(`index.html: initial theme does not match configuration: ${initialTheme}`);
}

const expectedBannerCount = APPEARANCE.banner.enabled ? 1 : 0;
const expectedBannerSource = `src="${sitePath(APPEARANCE.banner.image)}"`;
const expectedBannerTitleTone = `data-banner-title-tone="${APPEARANCE.banner.titleTone}"`;
for (const file of htmlFiles) {
  if (redirectFiles.has(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  const label = path.relative(distRoot, file);
  const header =
    html.match(/<header\b[^>]*class="site-header\b[^"]*"[^>]*>([\s\S]*?)<dialog\b/u)?.[1] ?? "";
  const isAbout = label === "about/index.html";
  if (!header.includes("data-nav-toggle")) errors.push(`${label}: missing header menu button`);
  if (
    header.includes('class="site-title"') === isAbout
    || header.includes('class="brand-square"') === isAbout
  ) {
    errors.push(`${label}: the site title and brand square should be hidden only on About`);
  }
  const bannerCount = countOccurrences(html, 'class="hero-banner"');
  const heroClassCount = countOccurrences(html, 'class="has-hero-background"');
  if (bannerCount !== expectedBannerCount) {
    errors.push(`${label}: expected ${expectedBannerCount} site-wide banner, found ${bannerCount}`);
  }
  if (heroClassCount !== expectedBannerCount) {
    errors.push(
      `${label}: expected ${expectedBannerCount} hero background class, found ${heroClassCount}`
    );
  }
  if (countOccurrences(html, expectedBannerSource) !== expectedBannerCount) {
    errors.push(
      `${label}: site-wide banner source does not match appearance.banner.enabled=${APPEARANCE.banner.enabled}`
    );
  }
  if (countOccurrences(html, expectedBannerTitleTone) !== expectedBannerCount) {
    errors.push(
      `${label}: banner title tone does not match appearance.banner.titleTone=${APPEARANCE.banner.titleTone}`
    );
  }
}
if (APPEARANCE.banner.enabled) {
  const banner = APPEARANCE.banner;
  for (const value of [
    `--banner-height: ${banner.height}px`,
    `--banner-mobile-height: ${banner.mobileHeight}px`,
    `--banner-overlay-opacity: ${banner.overlayOpacity}`,
    `--banner-position: ${banner.position}`
  ]) {
    if (!indexHtml.includes(value)) errors.push(`index.html: missing banner style ${value}`);
  }
}

if (
  !buildCss.includes("--accent-hue")
  || !buildCss.includes(".menu-accent-control input")
  || !buildCss.includes("width:100%")
) {
  errors.push("build CSS: Hue palette or horizontal slider is missing");
}
if (
  !buildCss.includes(".hero-banner:after")
  || !buildCss.includes("linear-gradient(to bottom")
  || !buildCss.includes("var(--bg) 100%")
  || !buildCss.includes("var(--banner-mobile-height)")
  || !buildCss.includes(".has-hero-background .site-shell")
  || !/\[data-banner-title-tone=(?:"dark"|dark)\]/u.test(buildCss)
  || !buildCss.includes("var(--hero-title-color)")
) {
  errors.push("build CSS: site-wide banner or theme-aware fade styles are missing");
}
const heroBannerRule = buildCss.match(/\.hero-banner\{([^}]*)\}/u)?.[1] ?? "";
if (!heroBannerRule.includes("width:100vw") || !heroBannerRule.includes("position:absolute")) {
  errors.push("build CSS: site-wide background does not span the viewport");
}
if (heroBannerRule.includes("border") || heroBannerRule.includes("margin")) {
  errors.push("build CSS: site-wide background still has card styling");
}
if (buildCss.includes("data-accent=")) {
  errors.push("build CSS: removed accent mode selectors are still present");
}
for (const className of [
  "admonition-note",
  "admonition-tip",
  "admonition-important",
  "admonition-warning",
  "admonition-caution"
]) {
  if (!buildCss.includes(`.${className}`)) {
    errors.push(`build CSS: missing ${className} styles`);
  }
}
if (!buildCss.includes("admonition-title") || !buildCss.includes("data-resolved-theme")) {
  errors.push("build CSS: incomplete admonition title or dark-theme styles");
}

if (indexHtml.includes('type="application/rss+xml"') !== FEATURES.rss) {
  errors.push(`index.html: RSS metadata does not match features.rss=${FEATURES.rss}`);
}

if (!FEATURES.projects && fs.existsSync(path.join(distRoot, "projects/index.html"))) {
  errors.push("projects/index.html: generated while features.projects is disabled");
}

if (SITE.googleVerification && !indexHtml.includes(`content="${SITE.googleVerification}"`)) {
  errors.push("index.html: configured Google site verification is missing");
}

const robots = fs.readFileSync(path.join(distRoot, "robots.txt"), "utf8");
const sitemapUrl = new URL("/sitemap-index.xml", SITE.url).toString();
if (FEATURES.sitemap && !robots.includes(`Sitemap: ${sitemapUrl}`)) {
  errors.push(`robots.txt: configured sitemap URL is missing: ${sitemapUrl}`);
}
if (!FEATURES.sitemap && robots.includes("Sitemap:")) {
  errors.push("robots.txt: sitemap is present while features.sitemap is disabled");
}

if (FEATURES.rss) {
  const rssFeed = fs.readFileSync(path.join(distRoot, "rss.xml"), "utf8");
  if (!rssFeed.includes(`<title>${escapeXml(SITE.title)}</title>`)) {
    errors.push("rss.xml: configured title is missing");
  }
  if (!rssFeed.includes(`<description>${escapeXml(SITE.description)}</description>`)) {
    errors.push("rss.xml: configured description is missing");
  }
  if (!rssFeed.includes(`<dc:creator>${escapeXml(SITE.author.name)}</dc:creator>`)) {
    errors.push("rss.xml: configured author is missing");
  }
  const expectedRssItems = walk(contentRoot, (file) => file.endsWith(".md"))
    .map((file) => matter(fs.readFileSync(file, "utf8")).data)
    .filter((data) => !data.draft).length;
  const rssItems = [...rssFeed.matchAll(/<item>/gu)].length;
  if (rssItems !== expectedRssItems) {
    errors.push(`rss.xml: expected ${expectedRssItems} items, found ${rssItems}`);
  }
}

const notFoundHtml = fs.readFileSync(path.join(distRoot, "404.html"), "utf8");
if (!notFoundHtml.includes('name="robots" content="noindex,follow"')) {
  errors.push("404.html: missing noindex metadata");
}
if (fs.statSync(path.join(distRoot, "pagefind/pagefind.js")).size === 0) {
  errors.push("pagefind/pagefind.js: search index loader is empty");
}

const aboutHtml = fs.readFileSync(path.join(distRoot, "about/index.html"), "utf8");
const screenProfile =
  aboutHtml.match(
    /<header\b[^>]*class="page-heading about-screen-header"[^>]*>([\s\S]*?)<\/header>/u
  )?.[1] ?? "";
const profileEmail = PROFILE.data.email ?? SOCIAL.email;
const profileName = PROFILE.data.name ?? SITE.author.displayName;
function hasHeading(html, text) {
  const escaped = escapeXml(text).replaceAll("&apos;", "&#39;");
  return html.includes(`>${escaped}</h1>`);
}
if (!hasHeading(screenProfile, PROFILE.data.title) || /<img\b/u.test(screenProfile)) {
  errors.push("about/index.html: expected the page title without a profile photo");
}
const cvHeader = aboutHtml.match(/<header\b[^>]*class="cv-header"[^>]*>([\s\S]*?)<\/header>/u)?.[1];
if (!cvHeader || !hasHeading(cvHeader, profileName)) {
  errors.push("about/index.html: missing the configured name in the CV header");
}
const expectedLinks = [
  ["Email", profileEmail ? `mailto:${profileEmail}` : undefined],
  ["GitHub", SOCIAL.github],
  ["LinkedIn", SOCIAL.linkedin],
  ["ORCID", SOCIAL.orcid],
  ["X", SOCIAL.x],
  ["Facebook", SOCIAL.facebook]
].filter(([, href]) => href);
const renderedLinks = [...screenProfile.matchAll(/(<a\b[^>]*>)(.*?)<\/a>/gsu)];
if (
  renderedLinks.length !== expectedLinks.length
  || renderedLinks.some(([, tag, text], index) => {
    const [label, href] = expectedLinks[index];
    return text.trim() !== label || tagAttribute(tag, "href") !== href;
  })
) {
  errors.push("about/index.html: expected the configured profile links in order with text labels");
}
if (PROFILE.data.intro && screenProfile.indexOf("<p") <= screenProfile.indexOf("</nav>")) {
  errors.push("about/index.html: the introduction must follow the profile links");
}
if (!PROFILE.body || !aboutHtml.includes('class="profile-copy"')) {
  errors.push("about/index.html: configured profile Markdown is missing");
}
const aboutSectionIds = ["cv", ...ABOUT_SECTIONS.map((section) => section.id)];
if ((aboutHtml.match(/data-profile-body(?:\s|=|>)/gu) ?? []).length !== aboutSectionIds.length) {
  errors.push("about/index.html: each About section must share one body between screen and print");
}
for (const id of aboutSectionIds) {
  if (
    !aboutHtml.includes(`data-cv-section="${id}"`)
    || !aboutHtml.includes(`data-print-section="${id}"`)
  ) {
    errors.push(`about/index.html: About section "${id}" is missing or has no print button`);
  }
}
const cvContacts =
  aboutHtml.match(/<ul\b[^>]*class="cv-contacts"[^>]*>([\s\S]*?)<\/ul>/u)?.[1] ?? "";
if (profileEmail && !cvContacts.includes(profileEmail.replace("@", " (at) "))) {
  errors.push("about/index.html: CV email must display (at) in place of @");
}
if (SOCIAL.github && !cvContacts.includes(`href="${SOCIAL.github}"`)) {
  errors.push("about/index.html: missing GitHub link in the CV");
}
for (const icon of ["github", "linkedin", "x", "facebook", "mail"]) {
  if (!fs.existsSync(path.join(distRoot, `assets/icons/${icon}.svg`))) {
    errors.push(`about/index.html: missing ${icon} profile icon asset`);
  }
}
if (aboutHtml.includes(">CV</a>")) errors.push("about/index.html: obsolete CV link is visible");

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(distRoot, "manifest.webmanifest"), "utf8"));
} catch (error) {
  errors.push(`manifest.webmanifest: invalid JSON (${error.message})`);
}
if (manifest) {
  if (manifest.name !== SITE.title) {
    errors.push(`manifest.webmanifest: expected name ${SITE.title}`);
  }
  if (manifest.short_name !== SITE.author.displayName) {
    errors.push(`manifest.webmanifest: expected short_name ${SITE.author.displayName}`);
  }
  if (manifest.icons?.[0]?.src !== SITE.manifestIcon) {
    errors.push(`manifest.webmanifest: expected icon ${SITE.manifestIcon}`);
  }
}

const contentEntries = walk(contentRoot, (file) => file.endsWith(".md"))
  .map((file) => {
    const parsed = matter(fs.readFileSync(file, "utf8"));
    const data = parsed.data;
    return {
      file,
      filename: path.basename(file),
      slug: data.slug,
      categories: postCategoriesSchema.parse(data).categories,
      publishedAt: new Date(data.publishedAt),
      mermaidBlocks: (parsed.content.match(/^```mermaid\s*$/gmu) ?? []).length,
      draft: data.draft === true
    };
  })
  .filter((entry) => !entry.draft);

const searchPagePath = path.join(distRoot, "search/index.html");
const searchFallbackPath = path.join(distRoot, "search-fallback.json");
if (FEATURES.search && fs.existsSync(searchPagePath) && fs.existsSync(searchFallbackPath)) {
  const fallbackPosts = JSON.parse(fs.readFileSync(searchFallbackPath, "utf8"));
  if (!Array.isArray(fallbackPosts) || fallbackPosts.length !== contentEntries.length) {
    errors.push(
      `search-fallback.json: expected ${contentEntries.length} posts, found ${
        Array.isArray(fallbackPosts) ? fallbackPosts.length : "no list"
      }`
    );
  } else if (
    fallbackPosts.some((post) =>
      [post.title, post.description, post.url, post.terms, post.body].some(
        (value) => typeof value !== "string"
      )
    )
  ) {
    errors.push("search-fallback.json: every post needs title, description, url, terms and body");
  }
  // The fallback holds every post body. The page must fetch it on demand, not carry it.
  if (fs.statSync(searchPagePath).size >= fs.statSync(searchFallbackPath).size) {
    errors.push("search/index.html: post text must stay in search-fallback.json, not in the page");
  }
}

// Check the emitted archive HTML against source content, independently of the paginator.
const archiveYears = new Map();
const archiveYearFormatter = new Intl.DateTimeFormat("en", {
  year: "numeric",
  timeZone: SITE.timeZone
});
for (const entry of [...contentEntries].sort((a, b) => b.publishedAt - a.publishedAt)) {
  const year = Number(archiveYearFormatter.format(entry.publishedAt));
  if (!archiveYears.has(year)) archiveYears.set(year, []);
  archiveYears.get(year).push(entry);
}
const archiveCases = [];
const latestArchiveYear = Math.max(...archiveYears.keys());
for (const [year, entries] of archiveYears) {
  const pageCount = Math.ceil(entries.length / 30);
  for (let page = 1; page <= pageCount; page++) {
    const route = `/archives/${year}/${page > 1 ? `page/${page}/` : ""}`;
    const expected = entries.slice((page - 1) * 30, page * 30).map(postPath);
    archiveCases.push({ route, year, page, pageCount, count: entries.length, expected });
    if (year === latestArchiveYear && page === 1) {
      archiveCases.push({
        route: "/archives/",
        year,
        page,
        pageCount,
        count: entries.length,
        expected
      });
    }
  }
}
if (!archiveYears.size) {
  archiveCases.push({ route: "/archives/", expected: [] });
}
const archivePostLinks = [];
for (const { route, year, page, pageCount, count, expected } of archiveCases) {
  const file = outputFileForPath(route);
  if (!fs.existsSync(file)) {
    errors.push(`archive page is missing: ${route}`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  const list = html.match(/<ol\b[^>]*class="archive-posts"[^>]*>([\s\S]*?)<\/ol>/u)?.[1] ?? "";
  const links = [...list.matchAll(/<a\b[^>]*href="([^"]+)"/gu)].map((match) => match[1]);
  const entries = new Map((archiveYears.get(year) ?? []).map((entry) => [postPath(entry), entry]));
  // Equal publication timestamps may have either source order; keep date order and membership strict.
  if (
    links.length !== expected.length
    || links.length > 30
    || links.some((link, index) => {
      const actual = entries.get(link);
      return (
        !actual
        || actual.publishedAt.valueOf() !== entries.get(expected[index])?.publishedAt.valueOf()
      );
    })
  ) {
    errors.push(
      `${route}: archive posts must match the selected year and 30-post page in date order`
    );
  }
  if (route !== "/archives/") archivePostLinks.push(...links);
  const classes = layoutClasses(html);
  if (html.includes("data-sidebar") || !classes.has("full-width-content")) {
    errors.push(`${route}: archives must use the full-width layout without a sidebar`);
  }
  if (year === undefined) continue;
  const canonicalPath = `/archives/${year}/${page > 1 ? `page/${page}/` : ""}`;
  const canonical = findTag(html, "link", "rel", "canonical");
  if (tagAttribute(canonical ?? "", "href") !== new URL(canonicalPath, SITE.url).href) {
    errors.push(`${route}: archive canonical must include its year and page`);
  }
  const options =
    html.match(/<select\b[^>]*data-archive-year-select[^>]*>([\s\S]*?)<\/select>/u)?.[1] ?? "";
  const optionTags = [...options.matchAll(/<option\b[^>]*>/gu)].map((match) => match[0]);
  if (optionTags.length !== archiveYears.size) {
    errors.push(
      `${route}: archive year picker must contain exactly the years with published posts`
    );
  }
  if (optionTags.filter((tag) => /\sselected(?:[\s=>])/u.test(tag)).length !== 1) {
    errors.push(`${route}: archive year picker must have one selected year`);
  }
  const navigation =
    html.match(/<nav\b[^>]*class="archive-year-fallback"[^>]*>([\s\S]*?)<\/nav>/u)?.[1] ?? "";
  for (const [optionYear, entries] of archiveYears) {
    const option = findTag(options, "option", "value", `/archives/${optionYear}/`);
    if (!option || /\sselected(?:[\s=>])/u.test(option) !== (optionYear === year)) {
      errors.push(`${route}: missing or incorrect archive year option ${optionYear}`);
    }
    if (
      !options.includes(
        `${optionYear} · ${entries.length} ${entries.length === 1 ? "post" : "posts"}`
      )
    ) {
      errors.push(`${route}: missing post count for archive year ${optionYear}`);
    }
    const fallback = findTag(navigation, "a", "href", `/archives/${optionYear}/`);
    if (
      !fallback
      || (tagAttribute(fallback, "aria-current") === "true") !== (optionYear === year)
    ) {
      errors.push(`${route}: archive year links must work without JavaScript`);
    }
  }
  const first = (page - 1) * 30 + 1;
  if (!html.includes(`${first}–${first + expected.length - 1} of ${count} posts`)) {
    errors.push(`${route}: incorrect archive post range`);
  }
  if (!html.includes(`Page ${page} of ${pageCount}`)) {
    errors.push(`${route}: missing archive page position`);
  }
  const pagination = html.match(/<nav\b[^>]*class="pagination"[^>]*>([\s\S]*?)<\/nav>/u)?.[1] ?? "";
  if (Boolean(pagination) !== pageCount > 1) {
    errors.push(`${route}: archive pagination must appear only for multiple pages`);
  }
  for (const match of pagination.matchAll(/<a\b[^>]*href="([^"]+)"/gu)) {
    if (!match[1].startsWith(`/archives/${year}/`)) {
      errors.push(`${route}: pagination must stay within the selected year`);
    }
  }
}
const expectedArchiveLinks = contentEntries.map(postPath);
if (JSON.stringify(archivePostLinks.sort()) !== JSON.stringify(expectedArchiveLinks.sort())) {
  errors.push("archive year pages must contain every published post exactly once");
}
const archiveFiles = htmlFiles.filter((file) =>
  path.relative(distRoot, file).replaceAll(path.sep, "/").startsWith("archives/")
);
if (archiveFiles.length !== archiveCases.length) {
  errors.push(`expected ${archiveCases.length} archive pages, found ${archiveFiles.length}`);
}

if (FEATURES.sitemap) {
  const sitemap = walk(distRoot, (file) => /^sitemap-.*\.xml$/u.test(path.basename(file)))
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  for (const entry of contentEntries) {
    const expectedLocation = `<loc>${siteOrigin}${postPath(entry)}</loc>`;
    if (!sitemap.includes(expectedLocation)) {
      errors.push(`sitemap is missing post URL: ${postPath(entry)}`);
    }
  }
}

let postDescriptions = 0;
let renderedMermaidBlocks = 0;
for (const entry of contentEntries) {
  const urlPath = postPath(entry);
  const outputFile = outputFileForPath(urlPath);
  if (!fs.existsSync(outputFile)) {
    errors.push(`missing generated post page: ${urlPath}`);
    continue;
  }

  const html = fs.readFileSync(outputFile, "utf8");
  const relativeOutput = path.relative(distRoot, outputFile);
  if (/<span\b[^>]*\bclass="[^"]*\bkatex-error\b/u.test(html)) {
    errors.push(`${relativeOutput}: a math expression failed to render`);
  }
  const printCategories =
    html.match(/<p\b[^>]*class="print-categories"[^>]*>([\s\S]*?)<\/p>/u)?.[1] ?? "";
  const categoryLinks = [...printCategories.matchAll(/<a\b[^>]*href="([^"]+)"/gu)].map(
    (match) => match[1]
  );
  const expectedCategoryLinks = entry.categories.map(
    (category) => `/categories/${slugifyTermValue(category)}/`
  );
  if (JSON.stringify(categoryLinks) !== JSON.stringify(expectedCategoryLinks)) {
    errors.push(`${relativeOutput}: every post category must be present in print metadata`);
  }
  const classes = layoutClasses(html);
  if (
    html.includes("data-sidebar")
    || !classes.has("without-sidebar")
    || !classes.has("full-width-content")
  ) {
    errors.push(`${relativeOutput}: posts must use the full-width layout without a sidebar`);
  }
  const mermaidBlocks = (html.match(/class="mermaid-block"/gu) ?? []).length;
  const mermaidSources = (html.match(/<button\b[^>]*class="mermaid-source"/gu) ?? []).length;
  const lightDiagrams = (html.match(/mermaid-diagram-light/gu) ?? []).length;
  const darkDiagrams = (html.match(/mermaid-diagram-dark/gu) ?? []).length;
  if (FEATURES.mermaid) {
    if (
      mermaidBlocks !== entry.mermaidBlocks
      || mermaidSources !== entry.mermaidBlocks
      || lightDiagrams !== entry.mermaidBlocks
    ) {
      errors.push(`${relativeOutput}: incomplete Mermaid diagram or source output`);
    }
    if (FEATURES.darkMode && darkDiagrams !== entry.mermaidBlocks) {
      errors.push(`${relativeOutput}: incomplete dark Mermaid output`);
    }
    renderedMermaidBlocks += mermaidBlocks;
  } else if (mermaidBlocks !== 0) {
    errors.push(`${relativeOutput}: rendered Mermaid while features.mermaid is disabled`);
  }
  const htmlLanguage = html.match(/<html\b[^>]*\slang=["']([^"']+)["']/i)?.[1];
  if (htmlLanguage !== SITE.language) {
    errors.push(
      `${relativeOutput}: expected html lang ${SITE.language}, found ${htmlLanguage ?? "none"}`
    );
  }

  const canonicalTag = findTag(html, "link", "rel", "canonical");
  const canonical = canonicalTag ? tagAttribute(canonicalTag, "href") : undefined;
  const expectedCanonical = `${siteOrigin}${urlPath}`;
  if (canonical !== expectedCanonical) {
    errors.push(
      `${relativeOutput}: expected canonical ${expectedCanonical}, found ${canonical ?? "none"}`
    );
  }
  const printQrTag = findTag(html, "a", "class", "print-qr");
  const printQr = html.match(/<a\b[^>]*class="print-qr"[^>]*>([\s\S]*?)<\/a>/u)?.[1] ?? "";
  if (tagAttribute(printQrTag ?? "", "href") !== expectedCanonical || !printQr.includes("<svg")) {
    errors.push(`${relativeOutput}: a printable QR link to the canonical post URL is required`);
  }
  if (html.includes('class="print-source"')) {
    errors.push(
      `${relativeOutput}: the former author and URL line must be replaced by the QR link`
    );
  }

  const description = html
    .match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1]
    ?.trim();
  if (!description) {
    errors.push(`${relativeOutput}: missing generated meta description`);
  } else {
    postDescriptions += 1;
  }

  const ogImageTag = findTag(html, "meta", "property", "og:image");
  const twitterImageTag = findTag(html, "meta", "name", "twitter:image");
  if (!ogImageTag || !tagAttribute(ogImageTag, "content")) {
    errors.push(`${relativeOutput}: missing Open Graph image`);
  }
  if (!twitterImageTag || !tagAttribute(twitterImageTag, "content")) {
    errors.push(`${relativeOutput}: missing Twitter image`);
  }
  const postSchema = structuredData(html, relativeOutput);
  if (postSchema) {
    if (postSchema["@type"] !== "BlogPosting") {
      errors.push(`${relativeOutput}: JSON-LD must describe a BlogPosting`);
    }
    if (postSchema.url !== expectedCanonical || postSchema.mainEntityOfPage !== expectedCanonical) {
      errors.push(`${relativeOutput}: JSON-LD URL does not match canonical`);
    }
    if (postSchema.author?.name !== SITE.author.name) {
      errors.push(`${relativeOutput}: JSON-LD author does not match configuration`);
    }
    if (postSchema.inLanguage !== SITE.language) {
      errors.push(`${relativeOutput}: JSON-LD language does not match ${SITE.language}`);
    }
  }

  if (/\shreflang=/u.test(html) || html.includes('class="menu-languages"')) {
    errors.push(`${relativeOutput}: retired translation links are still rendered`);
  }
}

const markdownGuide = contentEntries.find((entry) => entry.slug === "markdown-guide");
if (markdownGuide) {
  const guideHtml = fs.readFileSync(outputFileForPath(postPath(markdownGuide)), "utf8");
  for (const type of ["note", "warning"]) {
    if (!guideHtml.includes(`class="admonition admonition-${type}"`)) {
      errors.push(`markdown guide: missing rendered ${type} admonition`);
    }
  }
}

const generatedPostPages = walk(
  distRoot,
  (file) =>
    file.endsWith("/index.html")
    && /(?:^|\/)posts\//u.test(path.relative(distRoot, file))
    && !redirectFiles.has(file)
);
const generatedPostRoutes = new Set(
  generatedPostPages.map(
    (file) =>
      `/${path
        .relative(distRoot, file)
        .replaceAll(path.sep, "/")
        .replace(/index\.html$/u, "")}`
  )
);
for (const route of publishedPostRoutes) {
  if (!generatedPostRoutes.has(route) && !retiredTranslationRoutes.has(route)) {
    errors.push(`missing required published post route: ${route}`);
  }
}
if (generatedPostPages.length !== contentEntries.length) {
  errors.push(`expected ${contentEntries.length} post pages, found ${generatedPostPages.length}`);
}

console.log(
  JSON.stringify(
    {
      htmlFiles: htmlFiles.length,
      archivePages: archiveFiles.length,
      expectedPostPages: contentEntries.length,
      postPages: generatedPostPages.length,
      retiredTranslationRedirects: retiredTranslationRoutes.size,
      postDescriptions,
      renderedMermaidBlocks,
      requiredPublishedPostRoutes: publishedPostRoutes.length,
      preservedPublishedPostRoutes: publishedPostRoutes.filter(
        (route) => generatedPostRoutes.has(route) || fs.existsSync(outputFileForPath(route))
      ).length,
      publishedPostRoutesSha256: crypto
        .createHash("sha256")
        .update(`${publishedPostRoutes.join("\n")}\n`)
        .digest("hex"),
      checkedInternalLinks: checked.size,
      errors
    },
    null,
    2
  )
);

if (errors.length) process.exitCode = 1;
