"use client";

import { Children, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginatedListProps {
  /** How many rows to show at first, and how many each "See more" adds. */
  pageSize: number;
  className?: string;
  children: ReactNode;
}

/** Shows the first `pageSize` rows, then reveals the next batch on each click. */
export function PaginatedList({ pageSize, className, children }: PaginatedListProps) {
  const rows = Children.toArray(children);
  const step = Math.max(1, pageSize);
  const [visible, setVisible] = useState(step);
  const remaining = rows.length - visible;

  return (
    <div>
      <div className={className}>{rows.slice(0, visible)}</div>
      {remaining > 0 ? (
        <button
          type="button"
          onClick={() => setVisible((count) => count + step)}
          className={cn(
            "mt-6 inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2",
            "text-sm font-semibold text-muted-foreground transition-colors",
            "hover:border-foreground/40 hover:text-foreground"
          )}
        >
          See more
          <span className="text-meta">({Math.min(step, remaining)} of {remaining})</span>
          <ChevronDown className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
