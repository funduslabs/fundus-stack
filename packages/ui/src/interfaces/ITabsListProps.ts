import type { Tabs as TabsPrimitive } from "radix-ui";
import { type ComponentProps } from "react";
import type { ITabsVariant } from "./ITabsVariant.ts";

export interface ITabsListProps extends ComponentProps<typeof TabsPrimitive.List> {
  /** `underline` for page sections, `segmented` for compact switches inside panels. */
  readonly variant?: ITabsVariant;
}
