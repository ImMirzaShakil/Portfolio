"use client";

import { AdminToggle } from "@/components/admin/AdminToggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ABOUT_PLACEMENT_OPTIONS,
  createCustomItem,
  createCustomSection,
  normalizePageSize,
  type AboutCustomItem,
  type AboutCustomSection,
  type AboutListStyle,
  type AboutSectionPlacement,
} from "@/lib/about-sections";

interface CustomAboutSectionsManagerProps {
  value: AboutCustomSection[];
  onChange: (sections: AboutCustomSection[]) => void;
}

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const STYLE_OPTIONS: Array<{ value: AboutListStyle; label: string; hint: string }> = [
  {
    value: "detailed",
    label: "Like Writing",
    hint: "Year, title, grey line and a short excerpt.",
  },
  {
    value: "compact",
    label: "Like Featured in",
    hint: "One row each: year, title and a grey line on the right.",
  },
];

function move<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function CustomAboutSectionsManager({
  value,
  onChange,
}: CustomAboutSectionsManagerProps) {
  const updateSection = (id: string, updates: Partial<AboutCustomSection>) =>
    onChange(
      value.map((section) => (section.id === id ? { ...section, ...updates } : section))
    );

  const updateItem = (
    section: AboutCustomSection,
    itemId: string,
    updates: Partial<AboutCustomItem>
  ) =>
    updateSection(section.id, {
      items: section.items.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    });

  return (
    <div className="space-y-6">
      {value.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No extra sections yet. Add one for awards, talks, publications,
          certifications…
        </p>
      ) : null}

      {value.map((section, sectionIndex) => {
        const styleOption = STYLE_OPTIONS.find((option) => option.value === section.style);
        return (
          <div
            key={section.id}
            className="space-y-4 rounded-xl border border-border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold">
                {section.title.trim() || "Untitled section"}
              </p>
              <AdminToggle
                checked={section.is_visible}
                onCheckedChange={(checked) =>
                  updateSection(section.id, { is_visible: checked })
                }
                label="Show on site"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`cs-title-${section.id}`}>Section title</Label>
                <Input
                  id={`cs-title-${section.id}`}
                  value={section.title}
                  onChange={(event) =>
                    updateSection(section.id, { title: event.target.value })
                  }
                  placeholder="Awards"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`cs-place-${section.id}`}>Position on page</Label>
                <select
                  id={`cs-place-${section.id}`}
                  className={selectClass}
                  value={section.placement}
                  onChange={(event) =>
                    updateSection(section.id, {
                      placement: event.target.value as AboutSectionPlacement,
                    })
                  }
                >
                  {ABOUT_PLACEMENT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`cs-style-${section.id}`}>Style</Label>
                <select
                  id={`cs-style-${section.id}`}
                  className={selectClass}
                  value={section.style}
                  onChange={(event) =>
                    updateSection(section.id, {
                      style: event.target.value as AboutListStyle,
                    })
                  }
                >
                  {STYLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {styleOption ? (
                  <p className="text-xs text-muted-foreground">{styleOption.hint}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`cs-size-${section.id}`}>Items before “See more”</Label>
                <Input
                  id={`cs-size-${section.id}`}
                  type="number"
                  min={1}
                  max={100}
                  value={section.page_size}
                  onChange={(event) =>
                    updateSection(section.id, {
                      page_size: normalizePageSize(event.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium">Items</p>
              {section.items.length === 0 ? (
                <p className="text-sm text-muted-foreground">No items yet.</p>
              ) : null}
              {section.items.map((item, itemIndex) => (
                <div
                  key={item.id}
                  className="space-y-3 rounded-lg border border-border p-3"
                >
                  <AdminToggle
                    checked={item.is_visible}
                    onCheckedChange={(checked) =>
                      updateItem(section, item.id, { is_visible: checked })
                    }
                    label="Show on site"
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`ci-year-${item.id}`}>Year</Label>
                      <Input
                        id={`ci-year-${item.id}`}
                        value={item.year}
                        onChange={(event) =>
                          updateItem(section, item.id, { year: event.target.value })
                        }
                        placeholder="2025"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`ci-meta-${item.id}`}>Grey line</Label>
                      <Input
                        id={`ci-meta-${item.id}`}
                        value={item.meta}
                        onChange={(event) =>
                          updateItem(section, item.id, { meta: event.target.value })
                        }
                        placeholder="Publication, location, type…"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`ci-title-${item.id}`}>Title</Label>
                    <Input
                      id={`ci-title-${item.id}`}
                      value={item.title}
                      onChange={(event) =>
                        updateItem(section, item.id, { title: event.target.value })
                      }
                      placeholder="Title"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`ci-url-${item.id}`}>URL (optional)</Label>
                    <Input
                      id={`ci-url-${item.id}`}
                      value={item.url}
                      onChange={(event) =>
                        updateItem(section, item.id, { url: event.target.value })
                      }
                      placeholder="https://…"
                    />
                  </div>
                  {section.style === "detailed" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor={`ci-desc-${item.id}`}>Description / Excerpt</Label>
                      <Textarea
                        id={`ci-desc-${item.id}`}
                        value={item.description}
                        onChange={(event) =>
                          updateItem(section, item.id, {
                            description: event.target.value,
                          })
                        }
                        rows={2}
                        placeholder="A short summary shown beneath the title…"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={itemIndex === 0}
                      onClick={() =>
                        updateSection(section.id, {
                          items: move(section.items, itemIndex, -1),
                        })
                      }
                    >
                      ↑ Up
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={itemIndex === section.items.length - 1}
                      onClick={() =>
                        updateSection(section.id, {
                          items: move(section.items, itemIndex, 1),
                        })
                      }
                    >
                      ↓ Down
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-destructive"
                      onClick={() =>
                        updateSection(section.id, {
                          items: section.items.filter((row) => row.id !== item.id),
                        })
                      }
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  updateSection(section.id, {
                    items: [...section.items, createCustomItem()],
                  })
                }
              >
                Add item
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={sectionIndex === 0}
                onClick={() => onChange(move(value, sectionIndex, -1))}
              >
                ↑ Move section up
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={sectionIndex === value.length - 1}
                onClick={() => onChange(move(value, sectionIndex, 1))}
              >
                ↓ Move section down
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete the “${section.title || "Untitled"}” section and all its items?`
                    )
                  ) {
                    onChange(value.filter((row) => row.id !== section.id));
                  }
                }}
              >
                Delete section
              </Button>
            </div>
          </div>
        );
      })}

      <Button
        type="button"
        variant="outline"
        onClick={() => onChange([...value, createCustomSection()])}
      >
        Add section
      </Button>
    </div>
  );
}
