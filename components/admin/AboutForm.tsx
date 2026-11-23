"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  saveAboutAction,
  saveAboutSectionAction,
  type AboutSectionId,
} from "@/app/admin/about/actions";
import { AdminCollapsibleSection } from "@/components/admin/AdminCollapsibleSection";
import { AdminToggle } from "@/components/admin/AdminToggle";
import { ExperiencesManager } from "@/components/admin/ExperiencesManager";
import { FeaturedInManager } from "@/components/admin/FeaturedInManager";
import { GalleryUpload } from "@/components/admin/GalleryUpload";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { WritingsManager } from "@/components/admin/WritingsManager";
import { CustomAboutSectionsManager } from "@/components/admin/CustomAboutSectionsManager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  resolveInitialSocialVisibility,
  type SocialLinkKey,
  type SocialLinkPlacement,
} from "@/lib/social-links";
import { SocialLinksSection } from "@/components/admin/SocialLinksSection";
import type { AboutContent, Experience, FeaturedIn, Writing } from "@/lib/types";
import {
  DEFAULT_SECTION_TITLES,
  normalizeAboutSectionsConfig,
  normalizePageSize,
  type AboutBuiltInSectionKey,
  type AboutSectionsConfig,
} from "@/lib/about-sections";

const SECTION_LABELS: Record<AboutSectionId, string> = {
  profile: "Profile photo",
  intro: "Intro",
  "day-job": "Day job & out of office",
  "currently-previously": "Currently & Previously",
  superpowers: "My super powers",
  gallery: "Photo gallery",
  experience: "Experience, Internships & Education",
  "internships-note": "Internships section note",
  writing: "Writing",
  "featured-in": "Featured in",
  "custom-sections": "More sections",
  social: "Social links",
};

interface AboutFormProps {
  about?: AboutContent | null;
  featuredIn?: FeaturedIn[];
  experiences?: Experience[];
  writings?: Writing[];
  sectionsConfig?: AboutSectionsConfig;
}

/** Heading text input for one built-in About section. */
function SectionTitleField({
  id,
  value,
  fallback,
  onChange,
}: {
  id: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Section title</Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={fallback}
      />
    </div>
  );
}

/** "Items before See more" number input. */
function PageSizeField({
  id,
  value,
  onChange,
}: {
  id: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Items before &ldquo;See more&rdquo;</Label>
      <Input
        id={id}
        type="number"
        min={1}
        max={100}
        value={value}
        onChange={(e) => onChange(normalizePageSize(e.target.value))}
      />
      <p className="text-xs text-muted-foreground">
        Each &ldquo;See more&rdquo; click shows this many more.
      </p>
    </div>
  );
}

export function AboutForm({
  about,
  featuredIn: initialFeaturedIn = [],
  experiences: initialExperiences = [],
  writings: initialWritings = [],
  sectionsConfig: initialSectionsConfig,
}: AboutFormProps) {
  const [sectionsConfig, setSectionsConfig] = useState<AboutSectionsConfig>(
    () => initialSectionsConfig ?? normalizeAboutSectionsConfig(null)
  );
  const setSectionTitle = (key: AboutBuiltInSectionKey, title: string) =>
    setSectionsConfig((current) => ({
      ...current,
      titles: { ...current.titles, [key]: title },
    }));
  const setPageSize = (key: "featured_in" | "writing", size: number) =>
    setSectionsConfig((current) => ({
      ...current,
      page_sizes: { ...current.page_sizes, [key]: size },
    }));
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(
    about?.profile_image_url ?? null
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(
    about?.gallery_images ?? []
  );
  const [pronunciation, setPronunciation] = useState(
    about?.pronunciation ?? ""
  );
  const [introText, setIntroText] = useState(about?.intro_text ?? "");
  const [dayJobDescription, setDayJobDescription] = useState(
    about?.day_job_description ?? ""
  );
  const [currentlyRole, setCurrentlyRole] = useState(
    about?.currently_role ?? ""
  );
  const [currentlyCompany, setCurrentlyCompany] = useState(
    about?.currently_company ?? ""
  );
  const [outOfOfficeText, setOutOfOfficeText] = useState(
    about?.out_of_office_text ?? about?.previously_companies ?? ""
  );
  const [previouslyCompanies, setPreviouslyCompanies] = useState(
    about?.previously_companies ?? ""
  );
  const [showCurrently, setShowCurrently] = useState(
    about?.show_currently !== false
  );
  const [showPreviously, setShowPreviously] = useState(
    about?.show_previously !== false
  );
  const [currentlyLabel, setCurrentlyLabel] = useState(
    about?.currently_label ?? "Currently"
  );
  const [previouslyLabel, setPreviouslyLabel] = useState(
    about?.previously_label ?? "Previously at"
  );
  const [internshipsDescription, setInternshipsDescription] = useState(
    about?.internships_description ?? ""
  );
  const [superpower1, setSuperpower1] = useState(about?.superpower_1 ?? "");
  const [superpower1Desc, setSuperpower1Desc] = useState(
    about?.superpower_1_desc ?? ""
  );
  const [superpower2, setSuperpower2] = useState(about?.superpower_2 ?? "");
  const [superpower2Desc, setSuperpower2Desc] = useState(
    about?.superpower_2_desc ?? ""
  );
  const [superpower3, setSuperpower3] = useState(about?.superpower_3 ?? "");
  const [superpower3Desc, setSuperpower3Desc] = useState(
    about?.superpower_3_desc ?? ""
  );
  const [superpower4, setSuperpower4] = useState(about?.superpower_4 ?? "");
  const [superpower4Desc, setSuperpower4Desc] = useState(
    about?.superpower_4_desc ?? ""
  );
  const [socialUrls, setSocialUrls] = useState({
    twitter_url: about?.twitter_url ?? "",
    linkedin_url: about?.linkedin_url ?? "",
    github_url: about?.github_url ?? "",
    facebook_url: about?.facebook_url ?? "",
    instagram_url: about?.instagram_url ?? "",
    google_scholar_url: initialSectionsConfig?.social.google_scholar_url ?? "",
    email: about?.email ?? "",
  });
  const [visibleSocialLinksHero, setVisibleSocialLinksHero] = useState<SocialLinkKey[]>(
    resolveInitialSocialVisibility(
      about?.visible_social_links_hero,
      about?.visible_social_links
    )
  );
  const [visibleSocialLinksFooter, setVisibleSocialLinksFooter] = useState<SocialLinkKey[]>(
    resolveInitialSocialVisibility(
      about?.visible_social_links_footer,
      about?.visible_social_links
    )
  );
  const [experiences, setExperiences] = useState<Experience[]>(
    initialExperiences
  );
  const [writings, setWritings] = useState<Writing[]>(initialWritings);
  const [featuredIn, setFeaturedIn] = useState<FeaturedIn[]>(initialFeaturedIn);
  const [showWriting, setShowWriting] = useState(about?.show_writing !== false);
  const [showFeaturedIn, setShowFeaturedIn] = useState(
    about?.show_featured_in !== false
  );
  const [showFeaturedInHome, setShowFeaturedInHome] = useState(
    about?.show_featured_in_home === true
  );
  const [experienceSectionVisibility, setExperienceSectionVisibility] = useState({
    job: about?.show_experience !== false,
    internship: about?.show_internships !== false,
    education: about?.show_education !== false,
  });
  const [aboutId, setAboutId] = useState(about?.id);
  const [savingSection, setSavingSection] = useState<AboutSectionId | "all" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const buildPayload = useCallback(
    () => ({
      id: aboutId,
      profile_image_url: profileImageUrl,
      gallery_images: galleryImages,
      pronunciation,
      intro_text: introText,
      day_job_description: dayJobDescription,
      currently_role: currentlyRole,
      currently_company: currentlyCompany,
      out_of_office_text: outOfOfficeText,
      previously_companies: previouslyCompanies,
      internships_description: internshipsDescription,
      show_currently: showCurrently,
      show_previously: showPreviously,
      currently_label: currentlyLabel,
      previously_label: previouslyLabel,
      superpower_1: superpower1,
      superpower_1_desc: superpower1Desc,
      superpower_2: superpower2,
      superpower_2_desc: superpower2Desc,
      superpower_3: superpower3,
      superpower_3_desc: superpower3Desc,
      superpower_4: superpower4,
      superpower_4_desc: superpower4Desc,
      twitter_url: socialUrls.twitter_url,
      linkedin_url: socialUrls.linkedin_url,
      github_url: socialUrls.github_url,
      facebook_url: socialUrls.facebook_url,
      instagram_url: socialUrls.instagram_url,
      email: socialUrls.email,
      visible_social_links_hero: visibleSocialLinksHero,
      visible_social_links_footer: visibleSocialLinksFooter,
      show_experience: experienceSectionVisibility.job,
      show_internships: experienceSectionVisibility.internship,
      show_education: experienceSectionVisibility.education,
      show_writing: showWriting,
      show_featured_in: showFeaturedIn,
      show_featured_in_home: showFeaturedInHome,
      featured_in: featuredIn,
      experiences,
      writings,
      sections_config: {
        ...sectionsConfig,
        social: { google_scholar_url: socialUrls.google_scholar_url },
      },
    }),
    [
      aboutId,
      profileImageUrl,
      galleryImages,
      pronunciation,
      introText,
      dayJobDescription,
      currentlyRole,
      currentlyCompany,
      outOfOfficeText,
      previouslyCompanies,
      internshipsDescription,
      showCurrently,
      showPreviously,
      currentlyLabel,
      previouslyLabel,
      superpower1,
      superpower1Desc,
      superpower2,
      superpower2Desc,
      superpower3,
      superpower3Desc,
      superpower4,
      superpower4Desc,
      socialUrls,
      visibleSocialLinksHero,
      visibleSocialLinksFooter,
      experienceSectionVisibility,
      showWriting,
      showFeaturedIn,
      showFeaturedInHome,
      featuredIn,
      experiences,
      writings,
      sectionsConfig,
    ]
  );

  const saveSection = async (section: AboutSectionId) => {
    setSavingSection(section);
    setError(null);

    const result = await saveAboutSectionAction(section, buildPayload());

    setSavingSection(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.aboutId) {
      setAboutId(result.aboutId);
    }

    toast.success(`${SECTION_LABELS[section]} saved.`);
  };

  const handleSaveAll = async () => {
    setSavingSection("all");
    setError(null);

    const result = await saveAboutAction(buildPayload());

    setSavingSection(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.aboutId) {
      setAboutId(result.aboutId);
    }

    toast.success("About page saved.");
  };

  const toggleSocialPlacement = (
    placement: SocialLinkPlacement,
    key: SocialLinkKey,
    checked: boolean
  ) => {
    const setter =
      placement === "hero" ? setVisibleSocialLinksHero : setVisibleSocialLinksFooter;

    setter((current) =>
      checked
        ? current.includes(key)
          ? current
          : [...current, key]
        : current.filter((item) => item !== key)
    );
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="pb-2">
        <h1 className="text-3xl font-bold">Edit About</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your About page — expand a section to edit it.
        </p>
      </div>

      <AdminCollapsibleSection
        title="Profile photo"
        description="Large portrait photo shown at the top of your About page. Separate from the homepage profile photo (managed in Site Settings)."
        defaultOpen
        onSave={() => saveSection("profile")}
        saving={savingSection === "profile"}
      >
        <ImageUpload
          label="About page profile photo"
          value={profileImageUrl}
          onChange={setProfileImageUrl}
          previewClassName="w-48 aspect-[3/4]"
        />
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Intro"
        description="Shown beside your photo at the top of the About page only. Homepage intro is managed in Site Settings."
        onSave={() => saveSection("intro")}
        saving={savingSection === "intro"}
      >
        <div className="space-y-2">
          <Label htmlFor="pronunciation">Pronunciation guide</Label>
          <Input
            id="pronunciation"
            value={pronunciation}
            onChange={(e) => setPronunciation(e.target.value)}
            placeholder="/mur·zah sha·keel/"
          />
          <p className="text-xs text-muted-foreground">
            Shown below your name. E.g. /tah·maan·nuh/
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="intro-text">About page intro paragraph</Label>
          <Textarea
            id="intro-text"
            value={introText}
            onChange={(e) => setIntroText(e.target.value)}
            rows={4}
            placeholder="I&apos;m a software engineer who…"
          />
          <p className="text-xs text-muted-foreground">
            Separate from the homepage intro (Site Settings → Homepage intro
            &amp; rotating lines).
          </p>
        </div>
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Day job & out of office"
        description="Shown in two columns beside your intro."
        onSave={() => saveSection("day-job")}
        saving={savingSection === "day-job"}
      >
        <div className="space-y-2">
          <Label htmlFor="day-job-description">Day job paragraph</Label>
          <Textarea
            id="day-job-description"
            value={dayJobDescription}
            onChange={(e) => setDayJobDescription(e.target.value)}
            rows={3}
            placeholder="Currently, I am a Software Engineer at XYZ. Before that…"
          />
          <p className="text-xs text-muted-foreground">
            Full paragraph shown under &quot;Day job&quot; on the About page. If left
            blank, falls back to the role + company from the &quot;Currently &amp;
            Previously&quot; section.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="out-of-office">Out of office</Label>
          <Textarea
            id="out-of-office"
            value={outOfOfficeText}
            onChange={(e) => setOutOfOfficeText(e.target.value)}
            rows={3}
            placeholder="When I'm not building things, I love…"
          />
          <p className="text-xs text-muted-foreground">
            Shown under &quot;Out of office&quot; on the About page.
          </p>
        </div>
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Currently & Previously"
        description="Shown in the homepage hero below your heading. Also used as a fallback for the About page Day job section."
        onSave={() => saveSection("currently-previously")}
        saving={savingSection === "currently-previously"}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="hp-currently-role">Current role</Label>
            <Input
              id="hp-currently-role"
              value={currentlyRole}
              onChange={(e) => setCurrentlyRole(e.target.value)}
              placeholder="Software Engineer"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hp-currently-company">Current company</Label>
            <Input
              id="hp-currently-company"
              value={currentlyCompany}
              onChange={(e) => setCurrentlyCompany(e.target.value)}
              placeholder="Tech Company"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="hp-previously">Previously at</Label>
          <Input
            id="hp-previously"
            value={previouslyCompanies}
            onChange={(e) => setPreviouslyCompanies(e.target.value)}
            placeholder="Startup Inc, Design Agency, Freelance"
          />
          <p className="text-xs text-muted-foreground">
            Comma-separated list of past companies or a short phrase.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="hp-currently-label">Currently label</Label>
            <Input
              id="hp-currently-label"
              value={currentlyLabel}
              onChange={(e) => setCurrentlyLabel(e.target.value)}
              placeholder="Currently"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hp-previously-label">Previously label</Label>
            <Input
              id="hp-previously-label"
              value={previouslyLabel}
              onChange={(e) => setPreviouslyLabel(e.target.value)}
              placeholder="Previously at"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <AdminToggle
            checked={showCurrently}
            onCheckedChange={setShowCurrently}
            label="Show Currently section"
          />
          <AdminToggle
            checked={showPreviously}
            onCheckedChange={setShowPreviously}
            label="Show Previously section"
          />
        </div>
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="My super powers"
        description="Up to 4 skills shown in a 2×2 grid on the About page."
        onSave={() => saveSection("superpowers")}
        saving={savingSection === "superpowers"}
      >
        <SectionTitleField
          id="title-superpowers"
          value={sectionsConfig.titles.superpowers}
          fallback={DEFAULT_SECTION_TITLES.superpowers}
          onChange={(value) => setSectionTitle("superpowers", value)}
        />
        {[
          { n: 1, title: superpower1, desc: superpower1Desc, setTitle: setSuperpower1, setDesc: setSuperpower1Desc },
          { n: 2, title: superpower2, desc: superpower2Desc, setTitle: setSuperpower2, setDesc: setSuperpower2Desc },
          { n: 3, title: superpower3, desc: superpower3Desc, setTitle: setSuperpower3, setDesc: setSuperpower3Desc },
          { n: 4, title: superpower4, desc: superpower4Desc, setTitle: setSuperpower4, setDesc: setSuperpower4Desc },
        ].map(({ n, title, desc, setTitle, setDesc }) => (
          <div key={n} className="space-y-3 rounded-xl border border-border p-4">
            <p className="text-sm font-semibold text-muted-foreground">
              Superpower {n}
            </p>
            <div className="space-y-2">
              <Label htmlFor={`sp-title-${n}`}>Title</Label>
              <Input
                id={`sp-title-${n}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Structure in ambiguity"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`sp-desc-${n}`}>Description</Label>
              <Textarea
                id={`sp-desc-${n}`}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                rows={2}
                placeholder="I have a knack for adding clarity…"
              />
            </div>
          </div>
        ))}
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Photo gallery"
        description="Auto-scrolling horizontal photo strip shown after your superpowers."
        onSave={() => saveSection("gallery")}
        saving={savingSection === "gallery"}
      >
        <GalleryUpload
          value={galleryImages}
          onChange={setGalleryImages}
          label="Gallery photos"
        />
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Experience, Internships & Education"
        description="Manage all timeline entries shown on your About page."
        onSave={() => saveSection("experience")}
        saving={savingSection === "experience"}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["experience", "Experience title"],
              ["internships", "Internships title"],
              ["education", "Education title"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={`title-${key}`}>{label}</Label>
              <Input
                id={`title-${key}`}
                value={sectionsConfig.titles[key]}
                onChange={(e) => setSectionTitle(key, e.target.value)}
                placeholder={DEFAULT_SECTION_TITLES[key]}
              />
            </div>
          ))}
        </div>
        <ExperiencesManager
          value={experiences}
          onChange={setExperiences}
          sectionVisibility={experienceSectionVisibility}
          onSectionVisibilityChange={(type, visible) => {
            setExperienceSectionVisibility((current) => ({
              ...current,
              [type]: visible,
            }));
          }}
        />
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Internships section note"
        description="Optional sub-text shown next to the Internships heading."
        onSave={() => saveSection("internships-note")}
        saving={savingSection === "internships-note"}
      >
        <div className="space-y-2">
          <Label htmlFor="internships-desc">Note</Label>
          <Textarea
            id="internships-desc"
            value={internshipsDescription}
            onChange={(e) => setInternshipsDescription(e.target.value)}
            rows={2}
            placeholder="I completed these internships as part of…"
          />
        </div>
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Writing"
        description="Articles, blog posts, and other writing you've published."
        onSave={() => saveSection("writing")}
        saving={savingSection === "writing"}
        headerExtra={
          <AdminToggle
            checked={showWriting}
            onCheckedChange={setShowWriting}
            label="Section"
          />
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SectionTitleField
            id="title-writing"
            value={sectionsConfig.titles.writing}
            fallback={DEFAULT_SECTION_TITLES.writing}
            onChange={(value) => setSectionTitle("writing", value)}
          />
          <PageSizeField
            id="page-size-writing"
            value={sectionsConfig.page_sizes.writing}
            onChange={(value) => setPageSize("writing", value)}
          />
        </div>
        <WritingsManager value={writings} onChange={setWritings} />
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Featured in"
        description="Talks, podcasts, and articles that have featured you."
        onSave={() => saveSection("featured-in")}
        saving={savingSection === "featured-in"}
        headerExtra={
          <div className="flex flex-wrap items-center gap-4">
            <AdminToggle
              checked={showFeaturedIn}
              onCheckedChange={setShowFeaturedIn}
              label="About page"
            />
            <AdminToggle
              checked={showFeaturedInHome}
              onCheckedChange={setShowFeaturedInHome}
              label="Also show on homepage"
            />
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SectionTitleField
            id="title-featured-in"
            value={sectionsConfig.titles.featured_in}
            fallback={DEFAULT_SECTION_TITLES.featured_in}
            onChange={(value) => setSectionTitle("featured_in", value)}
          />
          <PageSizeField
            id="page-size-featured-in"
            value={sectionsConfig.page_sizes.featured_in}
            onChange={(value) => setPageSize("featured_in", value)}
          />
        </div>
        <FeaturedInManager value={featuredIn} onChange={setFeaturedIn} />
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="More sections"
        description="Add your own sections in the same style as Featured in or Writing (awards, talks, publications…)."
        onSave={() => saveSection("custom-sections")}
        saving={savingSection === "custom-sections"}
      >
        <CustomAboutSectionsManager
          value={sectionsConfig.custom_sections}
          onChange={(custom_sections) =>
            setSectionsConfig((current) => ({ ...current, custom_sections }))
          }
        />
      </AdminCollapsibleSection>

      <AdminCollapsibleSection
        title="Social links"
        description="Add URLs and choose where each icon appears on the homepage hero and site footer."
        onSave={() => saveSection("social")}
        saving={savingSection === "social"}
      >
        <SocialLinksSection
          urls={socialUrls}
          onUrlChange={(field, value) =>
            setSocialUrls((current) => ({ ...current, [field]: value }))
          }
          heroVisibility={visibleSocialLinksHero}
          footerVisibility={visibleSocialLinksFooter}
          onToggle={toggleSocialPlacement}
        />
      </AdminCollapsibleSection>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        type="button"
        onClick={handleSaveAll}
        disabled={savingSection !== null}
      >
        {savingSection === "all" ? "Saving…" : "Save entire About page"}
      </Button>
    </div>
  );
}
