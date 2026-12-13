import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { parseDocument } from "yaml";
import type { z } from "zod";
import {
  aboutSectionFrontmatterSchema,
  categoriesFileSchema,
  featuresFileSchema,
  navigationFileSchema,
  profileFrontmatterSchema,
  siteFileSchema,
  socialFileSchema
} from "./schema.ts";
import type { AboutSectionConfig, UserConfig } from "./types.ts";

const DEFAULT_CONFIG_DIRECTORY = fileURLToPath(new URL("../../../config/", import.meta.url));
const DEFAULT_PUBLIC_DIRECTORY = fileURLToPath(new URL("../../../public/", import.meta.url));
const CONFIG_DIRECTORY_ENVIRONMENT_VARIABLE = "ASTRO_BLOG_CONFIG_DIR";

export class SiteConfigError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "SiteConfigError";
  }
}

function relativeConfigPath(configDirectory: string, filePath: string): string {
  return path.posix.join(
    "config",
    path.relative(configDirectory, filePath).replaceAll(path.sep, "/")
  );
}

function readConfigFile(configDirectory: string, filename: string): string {
  const filePath = path.join(configDirectory, filename);
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch (error) {
    throw new SiteConfigError(
      `${relativeConfigPath(configDirectory, filePath)}: unable to read required configuration file`,
      { cause: error }
    );
  }
}

function formatSchemaIssues(fileLabel: string, error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const field = issue.path.length > 0 ? issue.path.join(".") : "<root>";
      return `${fileLabel}: ${field}: ${issue.message}`;
    })
    .join("\n");
}

function loadYaml<T extends z.ZodType>(
  configDirectory: string,
  filename: string,
  schema: T
): z.output<T> {
  const filePath = path.join(configDirectory, filename);
  const fileLabel = relativeConfigPath(configDirectory, filePath);
  const source = readConfigFile(configDirectory, filename);
  const document = parseDocument(source, {
    prettyErrors: true,
    uniqueKeys: true
  });

  if (document.errors.length > 0) {
    throw new SiteConfigError(
      document.errors.map((error) => `${fileLabel}: ${error.message}`).join("\n")
    );
  }

  let value: unknown;
  try {
    value = document.toJS({ maxAliasCount: 50 });
  } catch (error) {
    throw new SiteConfigError(`${fileLabel}: unable to read YAML values`, { cause: error });
  }

  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new SiteConfigError(formatSchemaIssues(fileLabel, parsed.error));
  }
  return parsed.data;
}

function loadMarkdownConfig<T extends z.ZodType>(
  configDirectory: string,
  filename: string,
  schema: T
): { data: z.output<T>; body: string } {
  const filePath = path.join(configDirectory, filename);
  const fileLabel = relativeConfigPath(configDirectory, filePath);
  const source = readConfigFile(configDirectory, filename);

  let parsedMatter: matter.GrayMatterFile<string>;
  try {
    parsedMatter = matter(source);
  } catch (error) {
    throw new SiteConfigError(`${fileLabel}: invalid Markdown frontmatter`, { cause: error });
  }

  const parsedData = schema.safeParse(parsedMatter.data);
  if (!parsedData.success) {
    throw new SiteConfigError(formatSchemaIssues(fileLabel, parsedData.error));
  }

  const body = parsedMatter.content.trim();
  if (!body.replace(/<!--[\s\S]*?-->/gu, "").trim()) {
    throw new SiteConfigError(`${fileLabel}: body: must contain document text`);
  }

  return {
    data: parsedData.data,
    body
  };
}

const ABOUT_SECTIONS_DIRECTORY = "about";
const ABOUT_SECTION_FILENAME = /^(?:\d+-)?([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/u;
const RESERVED_ABOUT_SECTION_IDS = new Set(["cv"]);

/** Extra About sections, ordered by file name; the directory is optional. */
function loadAboutSections(configDirectory: string): AboutSectionConfig[] {
  const directory = path.join(configDirectory, ABOUT_SECTIONS_DIRECTORY);
  if (!fs.existsSync(directory)) return [];

  const sections: AboutSectionConfig[] = [];
  const errors: string[] = [];
  const filenames = fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort();

  for (const filename of filenames) {
    const file = path.posix.join(ABOUT_SECTIONS_DIRECTORY, filename);
    const fileLabel = `config/${file}`;
    const id = ABOUT_SECTION_FILENAME.exec(filename)?.[1];
    if (!id) {
      errors.push(
        `${fileLabel}: file name must be lowercase words joined by hyphens, optionally after a number such as 01-`
      );
      continue;
    }
    if (RESERVED_ABOUT_SECTION_IDS.has(id) || sections.some((section) => section.id === id)) {
      errors.push(`${fileLabel}: section id "${id}" is already used`);
      continue;
    }
    sections.push({
      id,
      file,
      ...loadMarkdownConfig(configDirectory, file, aboutSectionFrontmatterSchema)
    });
  }

  if (errors.length > 0) throw new SiteConfigError(errors.join("\n"));
  return sections;
}

function validateCombinedConfig(config: UserConfig, publicDirectory: string): void {
  const errors: string[] = [];
  const { timeZone } = config.site;

  try {
    new Intl.DateTimeFormat("en", { timeZone }).format();
  } catch {
    errors.push(`config/site.yaml: site.timeZone: unsupported IANA time zone "${timeZone}"`);
  }

  if (config.features.comments && !config.integrations.giscus) {
    errors.push("config/features.yaml: comments: requires integrations.giscus in config/site.yaml");
  }

  const publicAssets = [
    ["author.profileImage", config.author.profileImage],
    ["branding.favicon", config.branding.favicon],
    ["branding.manifestIcon", config.branding.manifestIcon],
    ["branding.defaultOgImage", config.branding.defaultOgImage]
  ] as const;
  for (const [field, publicPath] of publicAssets) {
    const filePath = path.join(publicDirectory, publicPath.slice(1));
    try {
      if (!fs.statSync(filePath).isFile()) {
        errors.push(`config/site.yaml: ${field}: public asset is not a file (${publicPath})`);
      }
    } catch {
      errors.push(`config/site.yaml: ${field}: public asset does not exist (${publicPath})`);
    }
  }

  if (config.appearance.banner.enabled) {
    const bannerPath = config.appearance.banner.image;
    const filePath = path.join(publicDirectory, bannerPath.slice(1));
    try {
      if (!fs.statSync(filePath).isFile()) {
        errors.push(
          `config/site.yaml: appearance.banner.image: public asset is not a file (${bannerPath})`
        );
      }
    } catch {
      errors.push(
        `config/site.yaml: appearance.banner.image: public asset does not exist (${bannerPath})`
      );
    }
  }

  if (errors.length > 0) throw new SiteConfigError(errors.join("\n"));
}

export interface LoadSiteConfigOptions {
  configDirectory?: string;
  publicDirectory?: string;
}

export function loadSiteConfig(options: LoadSiteConfigOptions = {}): UserConfig {
  const configDirectory = path.resolve(
    options.configDirectory
      ?? process.env[CONFIG_DIRECTORY_ENVIRONMENT_VARIABLE]
      ?? DEFAULT_CONFIG_DIRECTORY
  );
  const publicDirectory = path.resolve(options.publicDirectory ?? DEFAULT_PUBLIC_DIRECTORY);
  const site = loadYaml(configDirectory, "site.yaml", siteFileSchema);
  const navigation = loadYaml(configDirectory, "navigation.yaml", navigationFileSchema);
  const social = loadYaml(configDirectory, "social.yaml", socialFileSchema);
  const features = loadYaml(configDirectory, "features.yaml", featuresFileSchema);
  const profile = loadMarkdownConfig(configDirectory, "profile.md", profileFrontmatterSchema);
  const config: UserConfig = {
    ...site,
    categories: loadYaml(configDirectory, "categories.yaml", categoriesFileSchema),
    navigation,
    social,
    features,
    profile,
    aboutSections: loadAboutSections(configDirectory)
  };

  validateCombinedConfig(config, publicDirectory);
  return config;
}
