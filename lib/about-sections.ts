import type { SupabaseClient } from "@supabase/supabase-js";
import { toExternalHref } from "@/lib/social-links";
import type { AboutContent } from "@/lib/types";

/**
 * About page list sections — editable titles, "See more" page sizes and
 * admin-defined extra sections (same look as Featured in / Writing).
 *
 * Stored as one JSON document in `section_templates` (section_kind
 * "about_sections") so no schema migration is needed.
 */

export const ABOUT_SECTIONS_KIND = "about_sections";

export const DEFAULT_PAGE_SIZE = 5;

export type AboutBuiltInSectionKey =
  | "superpowers"
  | "featured_in"
  | "experience"
  | "internships"
  | "writing"
  | "education";

/** Built-in sections a custom section can be placed after. */
export type AboutSectionPlacement = Exclude<AboutBuiltInSectionKey, "superpowers">;

/** "compact" = one-line rows like Featured in; "detailed" = Writing with excerpt. */
export type AboutListStyle = "compact" | "detailed";

export interface AboutCustomItem {
  id: string;
  year: string;
  title: string;
  url: string;
  /** Grey line: publication, location, platform… */
  meta: string;
  description: string;
  is_visible: boolean;
}

export interface AboutCustomSection {
  id: string;
  title: string;
  style: AboutListStyle;
  placement: AboutSectionPlacement;
  page_size: number;
  is_visible: boolean;
  items: AboutCustomItem[];
}

export interface AboutSectionsConfig {
  titles: Record<AboutBuiltInSectionKey, string>;
  page_sizes: { featured_in: number; writing: number };
  custom_sections: AboutCustomSection[];
  /** Social links that have no about_content column. */
  social: { google_scholar_url: string };
}

export const DEFAULT_SECTION_TITLES: Record<AboutBuiltInSectionKey, string> = {
  superpowers: "My super powers",
  featured_in: "Featured in",
  experience: "Experience",
  internships: "Internships",
  writing: "Writing",
  education: "Education",
};

export const ABOUT_PLACEMENT_OPTIONS: Array<{
  value: AboutSectionPlacement;
  label: string;
}> = [
  { value: "featured_in", label: "After Featured in" },
  { value: "experience", label: "After Experience" },
  { value: "internships", label: "After Internships" },
  { value: "writing", label: "After Writing" },
  { value: "education", label: "After Education (end of page)" },
];

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function normalizePageSize(value: unknown): number {
  const n = typeof value === "number" ? value : Number.parseInt(String(value), 10);
  if (!Number.isFinite(n) || n < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(Math.floor(n), 100);
}

export function createCustomItem(): AboutCustomItem {
  return {
    id: crypto.randomUUID(),
    year: "",
    title: "",
    url: "",
    meta: "",
    description: "",
    is_visible: true,
  };
}

export function createCustomSection(): AboutCustomSection {
  return {
    id: crypto.randomUUID(),
    title: "New section",
    style: "detailed",
    placement: "writing",
    page_size: DEFAULT_PAGE_SIZE,
    is_visible: true,
    items: [],
  };
}

const PLACEMENTS = ABOUT_PLACEMENT_OPTIONS.map((option) => option.value);

export function normalizeAboutSectionsConfig(value: unknown): AboutSectionsConfig {
  const record =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const titlesRecord =
    record.titles && typeof record.titles === "object"
      ? (record.titles as Record<string, unknown>)
      : {};
  const sizesRecord =
    record.page_sizes && typeof record.page_sizes === "object"
      ? (record.page_sizes as Record<string, unknown>)
      : {};

  const socialRecord =
    record.social && typeof record.social === "object"
      ? (record.social as Record<string, unknown>)
      : {};

  const titles = { ...DEFAULT_SECTION_TITLES };
  for (const key of Object.keys(DEFAULT_SECTION_TITLES) as AboutBuiltInSectionKey[]) {
    const title = str(titlesRecord[key]).trim();
    if (title) titles[key] = title;
  }

  const custom_sections = Array.isArray(record.custom_sections)
    ? record.custom_sections
        .filter(
          (item): item is Record<string, unknown> =>
            Boolean(item) && typeof item === "object"
        )
        .map((section) => ({
          id: str(section.id) || crypto.randomUUID(),
          title: str(section.title),
          style: section.style === "compact" ? ("compact" as const) : ("detailed" as const),
          placement: (PLACEMENTS as string[]).includes(str(section.placement))
            ? (section.placement as AboutSectionPlacement)
            : "writing",
          page_size: normalizePageSize(section.page_size),
          is_visible: section.is_visible !== false,
          items: Array.isArray(section.items)
            ? section.items
                .filter(
                  (item): item is Record<string, unknown> =>
                    Boolean(item) && typeof item === "object"
                )
                .map((item) => ({
                  id: str(item.id) || crypto.randomUUID(),
                  year: str(item.year),
                  title: str(item.title),
                  url: str(item.url),
                  meta: str(item.meta),
                  description: str(item.description),
                  is_visible: item.is_visible !== false,
                }))
            : [],
        }))
    : [];

  return {
    titles,
    page_sizes: {
      featured_in: normalizePageSize(sizesRecord.featured_in),
      writing: normalizePageSize(sizesRecord.writing),
    },
    custom_sections,
    social: { google_scholar_url: str(socialRecord.google_scholar_url) },
  };
}

/** Trim strings and drop empty rows before saving. */
export function compactAboutSectionsConfig(value: unknown): AboutSectionsConfig {
  const config = normalizeAboutSectionsConfig(value);
  const scholar = config.social.google_scholar_url.trim();
  return {
    ...config,
    social: { google_scholar_url: scholar ? toExternalHref(scholar) : "" },
    custom_sections: config.custom_sections.map((section) => ({
      ...section,
      title: section.title.trim(),
      items: section.items
        .map((item) => ({
          ...item,
          year: item.year.trim(),
          title: item.title.trim(),
          url: item.url.trim(),
          meta: item.meta.trim(),
          description: item.description.trim(),
        }))
        .filter((item) => item.title),
    })),
  };
}

/** Read the saved config (defaults when nothing has been saved yet). */
export async function loadAboutSectionsConfig(
  supabase: SupabaseClient
): Promise<AboutSectionsConfig> {
  const { data } = await supabase
    .from("section_templates")
    .select("document")
    .eq("section_kind", ABOUT_SECTIONS_KIND)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return normalizeAboutSectionsConfig(data?.document);
}

/** Add the config-stored social URLs (Google Scholar) onto the about row. */
export function mergeExtraSocialLinks<T extends AboutContent | null | undefined>(
  about: T,
  config: AboutSectionsConfig
): T {
  if (!about) return about;
  return { ...about, google_scholar_url: config.social.google_scholar_url || null };
}

/** Load the config and merge its social URLs onto the about row. */
export async function withExtraSocialLinks<T extends AboutContent | null | undefined>(
  supabase: SupabaseClient,
  about: T
): Promise<T> {
  if (!about) return about;
  return mergeExtraSocialLinks(about, await loadAboutSectionsConfig(supabase));
}
