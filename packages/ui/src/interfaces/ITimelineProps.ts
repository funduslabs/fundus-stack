import type { ComponentProps } from "react";
import type { ITimelineItem } from "./ITimelineItem.ts";

export interface ITimelineProps extends ComponentProps<"ol"> {
  readonly items: readonly ITimelineItem[];
}
