import type { z } from "zod";
import type {
  aboutSectionFrontmatterSchema,
  categoriesFileSchema,
  featuresFileSchema,
  navigationFileSchema,
  profileFrontmatterSchema,
  siteFileSchema,
  socialFileSchema
} from "./schema.ts";

export type SiteFileConfig = z.infer<typeof siteFileSchema>;
export type NavigationConfig = z.infer<typeof navigationFileSchema>;
export type SocialConfig = z.infer<typeof socialFileSchema>;
export type FeatureConfig = z.infer<typeof featuresFileSchema>;
export type ProfileFrontmatter = z.infer<typeof profileFrontmatterSchema>;

export interface ProfileConfig {
  data: ProfileFrontmatter;
  body: string;
}

export type AboutSectionFrontmatter = z.infer<typeof aboutSectionFrontmatterSchema>;

export interface AboutSectionConfig {
  /** Stable section id from the file name, without its order prefix: 01-developer.md -> developer. */
  id: string;
  /** Path relative to config/, such as about/01-developer.md. */
  file: string;
  data: AboutSectionFrontmatter;
  body: string;
}

export interface UserConfig extends SiteFileConfig {
  categories: z.infer<typeof categoriesFileSchema>;
  navigation: NavigationConfig;
  social: SocialConfig;
  features: FeatureConfig;
  profile: ProfileConfig;
  aboutSections: AboutSectionConfig[];
}
