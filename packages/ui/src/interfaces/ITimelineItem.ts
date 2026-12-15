import type { ReactNode } from "react";
import type { TIMELINE_TONES } from "../constants/TIMELINE_TONES.ts";

/** One event in a `Timeline`. */
export interface ITimelineItem {
  /** Identifies the event; the key of its list item. */
  readonly id: string;
  /** What happened. */
  readonly title: ReactNode;
  /** Further detail below the title. */
  readonly description?: ReactNode;
  /** Pre-formatted time, e.g. "2 min ago". Use `dateTime` for the machine-readable value. */
  readonly time?: ReactNode;
  /** The time as an ISO 8601 string, for the `dateTime` of the `<time>` element. */
  readonly dateTime?: string;
  /** Icon in the marker of the event, instead of a dot. */
  readonly icon?: ReactNode;
  /** The colour of the marker. */
  readonly tone?: keyof typeof TIMELINE_TONES;
}
