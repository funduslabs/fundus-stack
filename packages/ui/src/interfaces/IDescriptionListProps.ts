import type { ComponentProps } from "react";
import type { IDescriptionListItem } from "./IDescriptionListItem.ts";

export interface IDescriptionListProps extends ComponentProps<"dl"> {
  readonly items: readonly IDescriptionListItem[];
  /** `horizontal`: term and details side by side. `vertical`: term above details. */
  readonly orientation?: "horizontal" | "vertical";
}
