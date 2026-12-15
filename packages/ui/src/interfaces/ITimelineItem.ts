import type { ReactNode } from "react";
import type { TIMELINE_TONES } from "../constants/TIMELINE_TONES.ts";

export interface ITimelineItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Pre-formatted time, e.g. "2 min ago". Use `dateTime` for the machine-readable value. */
  readonly time?: ReactNode;
  readonly dateTime?: string;
  readonly icon?: ReactNode;
  readonly tone?: keyof typeof TIMELINE_TONES;
}
