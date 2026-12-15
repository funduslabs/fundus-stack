import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";

const tones = {
  neutral: "text-fg-muted",
  data: "text-data-fg",
  accent: "text-accent-fg",
  success: "text-success-fg",
  warning: "text-warning-fg",
  danger: "text-danger-fg",
} as const;

export interface TimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Pre-formatted time, e.g. "2 min ago". Use `dateTime` for the machine-readable value. */
  time?: ReactNode;
  dateTime?: string;
  icon?: ReactNode;
  tone?: keyof typeof tones;
}

export interface TimelineProps extends ComponentProps<"ol"> {
  items: readonly TimelineItem[];
}

/** A chronological list of events, e.g. an activity or audit feed. */
export function Timeline({ items, className, ...props }: TimelineProps): JSX.Element {
  return (
    <ol data-slot="timeline" className={cn("flex flex-col", className)} {...props}>
      {items.map((item) => (
        <li key={item.id} className="group/item relative flex gap-3 pb-6 last:pb-0">
          <div
            aria-hidden="true"
            className="absolute top-7 bottom-0 left-[13px] w-px bg-border group-last/item:hidden"
          />
          <div
            aria-hidden="true"
            className={cn(
              "relative grid size-7 shrink-0 place-items-center rounded-full border border-border bg-control shadow-raised [&_svg]:size-4",
              tones[item.tone ?? "neutral"],
            )}
          >
            {item.icon ?? <span className="size-1.5 rounded-full bg-current" />}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 text-base text-fg">{item.title}</p>
              {item.time && (
                <time dateTime={item.dateTime} className="shrink-0 text-sm text-fg-muted tabular-nums">
                  {item.time}
                </time>
              )}
            </div>
            {item.description && <div className="text-base text-fg-muted">{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
