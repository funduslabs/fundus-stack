import type { JSX } from "react";
import { TIMELINE_TONES } from "../constants/TIMELINE_TONES.ts";
import type { ITimelineProps } from "../interfaces/ITimelineProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A chronological list of events, e.g. an activity or audit feed.
 *
 * @param props See {@link ITimelineProps}.
 * @returns The ordered list of events.
 */
export function Timeline({ items, className, ...props }: ITimelineProps): JSX.Element {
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
              TIMELINE_TONES[item.tone ?? "neutral"],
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
