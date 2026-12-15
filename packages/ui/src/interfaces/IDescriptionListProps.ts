import type { ComponentProps } from "react";
import type { IDescriptionListItem } from "./IDescriptionListItem.ts";

export interface IDescriptionListProps extends ComponentProps<"dl"> {
  items: readonly IDescriptionListItem[];
  /** `horizontal`: term and details side by side. `vertical`: term above details. */
  orientation?: "horizontal" | "vertical";
}
