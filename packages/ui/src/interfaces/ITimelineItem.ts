import type { ReactNode } from "react";
import type { TIMELINE_TONES } from "../constants/TIMELINE_TONES.ts";

export interface ITimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Pre-formatted time, e.g. "2 min ago". Use `dateTime` for the machine-readable value. */
  time?: ReactNode;
  dateTime?: string;
  icon?: ReactNode;
  tone?: keyof typeof TIMELINE_TONES;
}
