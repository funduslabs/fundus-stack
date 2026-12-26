import type { ComponentProps } from "react";
import type { ITimelineItem } from "./ITimelineItem.ts";

/** Props of {@link Timeline}. */
export interface ITimelineProps extends ComponentProps<"ol"> {
  /** The events, in the order they are shown. */
  readonly items: readonly ITimelineItem[];
}
