import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadSiteConfig, SiteConfigError } from "../src/lib/config/index.ts";
import { localeTags } from "../src/lib/config/locale.ts";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const sourceConfigDirectory = path.join(projectRoot, "config");
const temporaryDirectories = [];

function configFixture() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "astro-blog-config-"));
  fs.cpSync(sourceConfigDirectory, directory, { recursive: true });
  temporaryDirectories.push(directory);
  return directory;
}

function replaceInFile(directory, filename, from, to) {
  const filePath = path.join(directory, filename);
  const source = fs.readFileSync(filePath, "utf8");
  const containsPattern = typeof from === "string" ? source.includes(from) : from.test(source);
  assert.ok(containsPattern, `${filename} fixture did not contain ${from}`);
  fs.writeFileSync(filePath, source.replace(from, to));
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
test("the repository configuration is valid", () => {
  const config = loadSiteConfig();
  assert.match(config.site.url, /^https:\/\//u);
  assert.equal(config.site.language, "ko");
  assert.equal("languages" in config, false);
  assert.equal(config.social.x, undefined);
  assert.equal(config.social.facebook, undefined);
  assert.equal(config.social.email, undefined);
  assert.equal("resume" in config.social, false);
  assert.equal(config.appearance.defaultTheme, "system");
  assert.equal(config.appearance.accentHue, 250);
  assert.deepEqual(
    config.aboutSections.map((section) => section.id),
    ["developer"]
  );
  assert.deepEqual(config.appearance.banner, {
    enabled: false,
    image: "/images/site/banner.webp",
    titleTone: "light",
    position: "center",
    height: 420,
    mobileHeight: 320,
    overlayOpacity: 0.3
  });
});

test("one profile Markdown config supplies the CV header and body", () => {
  const directory = configFixture();
  fs.writeFileSync(
    path.join(directory, "profile.md"),
    "---\ntitle: About\nname: Example Name\nsubtitle:\nemail: contact@example.com\nlanguage: en\n---\n\n## Education\n\nOne shared body\n"
  );
  const config = loadSiteConfig({ configDirectory: directory });
  assert.equal(config.profile.data.name, "Example Name");
  assert.equal(config.profile.data.subtitle, undefined);
  assert.equal(config.profile.data.email, "contact@example.com");
  assert.equal(config.profile.data.language, "en");
  assert.match(config.profile.body, /One shared body/u);
  assert.equal("cv" in config, false);
});

test("config/about Markdown files add ordered About sections after the CV", () => {
  const directory = configFixture();
  const aboutDirectory = path.join(directory, "about");
  fs.rmSync(aboutDirectory, { recursive: true, force: true });
  fs.mkdirSync(aboutDirectory);
  fs.writeFileSync(
    path.join(aboutDirectory, "02-other.md"),
    "---\neyebrow: Other\n---\n\nSecond body\n"
  );
  fs.writeFileSync(
    path.join(aboutDirectory, "01-developer.md"),
    "---\neyebrow: Developer Profile\nsubtitle:\n---\n\nFirst body\n"
  );
  const config = loadSiteConfig({ configDirectory: directory });
  assert.deepEqual(
    config.aboutSections.map(({ id, file, data }) => [id, file, data.eyebrow, data.subtitle]),
    [
      ["developer", "about/01-developer.md", "Developer Profile", undefined],
      ["other", "about/02-other.md", "Other", undefined]
    ]
  );
  assert.match(config.aboutSections[0].body, /First body/u);
});

test("About sections are optional and report invalid files", () => {
  const directory = configFixture();
  const aboutDirectory = path.join(directory, "about");
  fs.rmSync(aboutDirectory, { recursive: true, force: true });
  assert.deepEqual(loadSiteConfig({ configDirectory: directory }).aboutSections, []);

  fs.mkdirSync(aboutDirectory);
  for (const [filename, source, message] of [
    ["Developer.md", "---\neyebrow: X\n---\nBody\n", /config\/about\/Developer\.md: file name/u],
    ["01-cv.md", "---\neyebrow: X\n---\nBody\n", /config\/about\/01-cv\.md: section id "cv"/u],
    ["01-developer.md", "---\ntitle: X\n---\nBody\n", /config\/about\/01-developer\.md: eyebrow:/u],
    [
      "01-developer.md",
      "---\neyebrow: X\n---\n<!-- only -->\n",
      /config\/about\/01-developer\.md: body:/u
    ]
  ]) {
    fs.writeFileSync(path.join(aboutDirectory, filename), source);
    assert.throws(
      () => loadSiteConfig({ configDirectory: directory }),
      (error) => error instanceof SiteConfigError && message.test(error.message)
    );
    fs.rmSync(path.join(aboutDirectory, filename));
  }
});

test("older profile settings without CV metadata remain valid", () => {
  const directory = configFixture();
  fs.writeFileSync(path.join(directory, "profile.md"), "---\ntitle: About\n---\nIntroduction\n");
  const config = loadSiteConfig({ configDirectory: directory });
  assert.equal(config.profile.data.name, undefined);
  assert.equal(config.profile.data.email, undefined);
  assert.equal(config.profile.data.language, undefined);
  assert.equal(config.profile.body, "Introduction");
});

test("invalid profile metadata and a comments-only body report the profile file", () => {
  const directory = configFixture();
  const file = path.join(directory, "profile.md");
  fs.writeFileSync(file, "---\ntitle: About\nemail: invalid-email\n---\nBody\n");
  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    /config\/profile\.md: email:/u
  );
  fs.writeFileSync(file, "---\ntitle: About\nlanguage: French\n---\nBody\n");
  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    /config\/profile\.md: language:/u
  );
  fs.writeFileSync(file, "---\ntitle: About\n---\n<!-- 작성 전 -->\n");
  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    /config\/profile\.md: body:/u
  );
});

test("a category display name reports its YAML position and canonical slug", () => {
  const directory = configFixture();
  const file = path.join(directory, "categories.yaml");
  fs.writeFileSync(file, "groups:\n  - title: DEV\n    categories: [rust, Linux Systems]\n");
  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    /config\/categories\.yaml: groups\.0\.categories\.1: .*Linux Systems.*linux-systems/u
  );
  replaceInFile(directory, "categories.yaml", "Linux Systems", "linux-systems");
  assert.deepEqual(loadSiteConfig({ configDirectory: directory }).categories.groups[0].categories, [
    "rust",
    "linux-systems"
  ]);
});

test("an invalid site URL reports its file and field", () => {
  const directory = configFixture();
  const sitePath = path.join(directory, "site.yaml");
  const source = fs.readFileSync(sitePath, "utf8");
  fs.writeFileSync(sitePath, source.replace(/^ {2}url: .*$/mu, "  url: not-a-url"));

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError && /config\/site\.yaml: site\.url:/u.test(error.message)
  );
});

test("the default theme accepts light, dark, and system", () => {
  for (const theme of ["light", "dark", "system"]) {
    const directory = configFixture();
    replaceInFile(directory, "site.yaml", /^ {2}defaultTheme: .*$/mu, `  defaultTheme: ${theme}`);
    assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.defaultTheme, theme);
  }
});

test("unsupported default themes report their configuration field", () => {
  for (const theme of ["neon", "sepia"]) {
    const directory = configFixture();
    replaceInFile(directory, "site.yaml", /^ {2}defaultTheme: .*$/mu, `  defaultTheme: ${theme}`);
    assert.throws(
      () => loadSiteConfig({ configDirectory: directory }),
      (error) =>
        error instanceof SiteConfigError
        && /config\/site\.yaml: appearance\.defaultTheme:/u.test(error.message)
    );
  }
});

test("older appearance settings without a default theme use light", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {2}defaultTheme: .*\n/mu, "");
  assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.defaultTheme, "light");
});

test("a configured accent hue is valid", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {2}accentHue: .*$/mu, "  accentHue: 248");

  assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.accentHue, 248);
});

test("accent hue accepts both range boundaries", () => {
  for (const hue of [0, 360]) {
    const directory = configFixture();
    replaceInFile(directory, "site.yaml", /^ {2}accentHue: .*$/mu, `  accentHue: ${hue}`);
    assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.accentHue, hue);
  }
});

test("accent hue rejects values outside its range", () => {
  for (const hue of [-1, 361]) {
    const directory = configFixture();
    replaceInFile(directory, "site.yaml", /^ {2}accentHue: .*$/mu, `  accentHue: ${hue}`);
    assert.throws(
      () => loadSiteConfig({ configDirectory: directory }),
      (error) =>
        error instanceof SiteConfigError
        && /config\/site\.yaml: appearance\.accentHue:/u.test(error.message)
    );
  }
});

test("accent hue rejects fractional values", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {2}accentHue: .*$/mu, "  accentHue: 248.5");

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError
      && /config\/site\.yaml: appearance\.accentHue:/u.test(error.message)
  );
});

test("a missing appearance section uses light and the default hue", () => {
  const directory = configFixture();
  replaceInFile(
    directory,
    "site.yaml",
    /\nappearance:\n(?: {2,}[^\n]*\n)+(?=\nintegrations:)/u,
    ""
  );

  const appearance = loadSiteConfig({ configDirectory: directory }).appearance;
  assert.equal(appearance.defaultTheme, "light");
  assert.equal(appearance.accentHue, 0);
  assert.equal(appearance.banner.enabled, false);
});

test("a missing banner section uses disabled defaults", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", / {2}banner:\n(?: {4}[^\n]*\n)+/u, "");

  assert.deepEqual(loadSiteConfig({ configDirectory: directory }).appearance.banner, {
    enabled: false,
    image: "/images/site/banner.webp",
    titleTone: "light",
    position: "center",
    height: 600,
    mobileHeight: 420,
    overlayOpacity: 0.18
  });
});

test("an enabled banner accepts a valid local image", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {4}enabled: .*$/mu, "    enabled: true");

  const banner = loadSiteConfig({ configDirectory: directory }).appearance.banner;
  assert.equal(banner.enabled, true);
  assert.equal(banner.image, "/images/site/banner.webp");
});

test("an enabled banner rejects a missing local image", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {4}enabled: .*$/mu, "    enabled: true");
  replaceInFile(directory, "site.yaml", "/images/site/banner.webp", "/images/site/missing.webp");

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError
      && /config\/site\.yaml: appearance\.banner\.image: public asset does not exist/u.test(
        error.message
      )
  );
});

test("a banner image rejects external URLs", () => {
  const directory = configFixture();
  replaceInFile(
    directory,
    "site.yaml",
    "/images/site/banner.webp",
    "https://example.com/banner.webp"
  );

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError
      && /config\/site\.yaml: appearance\.banner\.image:/u.test(error.message)
  );
});

test("banner dimensions accept both range boundaries", () => {
  for (const field of ["height", "mobileHeight"]) {
    for (const value of [100, 800]) {
      const directory = configFixture();
      replaceInFile(
        directory,
        "site.yaml",
        new RegExp(`^ {4}${field}: .*?$`, "mu"),
        `    ${field}: ${value}`
      );
      assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.banner[field], value);
    }
  }
});

test("banner dimensions reject invalid values", () => {
  for (const field of ["height", "mobileHeight"]) {
    for (const value of [99, 801, 220.5]) {
      const directory = configFixture();
      replaceInFile(
        directory,
        "site.yaml",
        new RegExp(`^ {4}${field}: .*?$`, "mu"),
        `    ${field}: ${value}`
      );
      assert.throws(
        () => loadSiteConfig({ configDirectory: directory }),
        (error) =>
          error instanceof SiteConfigError
          && new RegExp(`appearance\\.banner\\.${field}:`, "u").test(error.message)
      );
    }
  }
});

test("banner overlay opacity accepts boundaries and rejects out-of-range values", () => {
  for (const value of [0, 1]) {
    const directory = configFixture();
    replaceInFile(
      directory,
      "site.yaml",
      /^ {4}overlayOpacity: .*$/mu,
      `    overlayOpacity: ${value}`
    );
    assert.equal(
      loadSiteConfig({ configDirectory: directory }).appearance.banner.overlayOpacity,
      value
    );
  }

  for (const value of [-0.01, 1.01]) {
    const directory = configFixture();
    replaceInFile(
      directory,
      "site.yaml",
      /^ {4}overlayOpacity: .*$/mu,
      `    overlayOpacity: ${value}`
    );
    assert.throws(
      () => loadSiteConfig({ configDirectory: directory }),
      (error) =>
        error instanceof SiteConfigError
        && /appearance\.banner\.overlayOpacity:/u.test(error.message)
    );
  }
});

test("banner position accepts supported values and rejects arbitrary CSS", () => {
  for (const value of ["center", "top", "bottom", "left", "right"]) {
    const directory = configFixture();
    replaceInFile(directory, "site.yaml", /^ {4}position: .*$/mu, `    position: ${value}`);
    assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.banner.position, value);
  }

  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {4}position: .*$/mu, "    position: 25% 75%");
  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError && /appearance\.banner\.position:/u.test(error.message)
  );
});

test("banner title tone accepts light or dark and rejects other values", () => {
  for (const value of ["light", "dark"]) {
    const directory = configFixture();
    replaceInFile(directory, "site.yaml", /^ {4}titleTone: .*$/mu, `    titleTone: ${value}`);
    assert.equal(loadSiteConfig({ configDirectory: directory }).appearance.banner.titleTone, value);
  }

  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {4}titleTone: .*$/mu, "    titleTone: auto");
  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError && /appearance\.banner\.titleTone:/u.test(error.message)
  );
});

test("removed accent presets are rejected", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", /^ {2}accentHue: .*$/mu, "  accent: purple");

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError && /config\/site\.yaml: appearance:/u.test(error.message)
  );
});

test("a navigation item without href reports its exact field", () => {
  const directory = configFixture();
  fs.writeFileSync(
    path.join(directory, "navigation.yaml"),
    "header:\n  - label: Home\nfooter: []\n"
  );

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError
      && /config\/navigation\.yaml: header\.0\.href:/u.test(error.message)
  );
});

test("the retired per-language settings are rejected instead of silently ignored", () => {
  const directory = configFixture();
  fs.appendFileSync(
    path.join(directory, "site.yaml"),
    "\nlanguages:\n  en:\n    label: English\n    pathPrefix: /en\n"
  );

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) => error instanceof SiteConfigError && /config\/site\.yaml:/u.test(error.message)
  );
});

test("regional locale tags are derived from the language code", () => {
  assert.deepEqual(localeTags("ko"), { locale: "ko-KR", ogLocale: "ko_KR" });
  assert.deepEqual(localeTags("en"), { locale: "en-US", ogLocale: "en_US" });
  assert.deepEqual(localeTags("pt-br"), { locale: "pt-BR", ogLocale: "pt_BR" });
  assert.deepEqual(localeTags("xx"), { locale: "xx", ogLocale: "xx" });
});

test("broken YAML reports the configuration filename", () => {
  const directory = configFixture();
  fs.writeFileSync(path.join(directory, "features.yaml"), "search: [true\n");

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) => error instanceof SiteConfigError && /config\/features\.yaml:/u.test(error.message)
  );
});

test("an empty profile body reports the configuration file", () => {
  const directory = configFixture();
  fs.writeFileSync(path.join(directory, "profile.md"), "---\ntitle: About\neyebrow: About\n---\n");

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) => error instanceof SiteConfigError && /config\/profile\.md: body:/u.test(error.message)
  );
});

test("comments require a complete Giscus configuration", () => {
  const directory = configFixture();
  replaceInFile(directory, "site.yaml", / {2}giscus:\n(?: {4}.*\n?)+$/u, "  giscus:\n");

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError
      && /comments: requires integrations\.giscus/u.test(error.message)
  );
});

test("a missing user-replaceable image reports its exact field", () => {
  const directory = configFixture();
  replaceInFile(
    directory,
    "site.yaml",
    "/images/profile/profile.png",
    "/images/profile/missing.png"
  );

  assert.throws(
    () => loadSiteConfig({ configDirectory: directory }),
    (error) =>
      error instanceof SiteConfigError
      && /config\/site\.yaml: author\.profileImage: public asset does not exist/u.test(
        error.message
      )
  );
});
