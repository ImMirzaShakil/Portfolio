import { FeaturedInList } from "@/components/about/FeaturedInList";
import { WritingList } from "@/components/about/WritingList";
import type { AboutCustomSection } from "@/lib/about-sections";

interface CustomSectionListProps {
  section: AboutCustomSection;
}

/** Admin-defined About section rendered with the Featured in / Writing look. */
export function CustomSectionList({ section }: CustomSectionListProps) {
  const items = section.items.filter((item) => item.is_visible && item.title);
  if (items.length === 0) return null;

  if (section.style === "compact") {
    return (
      <FeaturedInList
        pageSize={section.page_size}
        items={items.map((item, index) => ({
          id: item.id,
          year: item.year,
          title: item.title,
          url: item.url || null,
          publication: item.meta || null,
          content_type: null,
          order_index: index,
          is_visible: true,
        }))}
      />
    );
  }

  return (
    <WritingList
      pageSize={section.page_size}
      writings={items.map((item, index) => ({
        id: item.id,
        title: item.title,
        url: item.url,
        publication: item.meta || null,
        year: item.year || null,
        description: item.description || null,
        order_index: index,
        is_visible: true,
      }))}
    />
  );
}
