import type { ComponentProps } from "react";
import type { IDescriptionListItem } from "./IDescriptionListItem.ts";

/** Props of {@link DescriptionList}. */
export interface IDescriptionListProps extends ComponentProps<"dl"> {
  /** The terms and their details, in this order. */
  readonly items: readonly IDescriptionListItem[];
  /** `horizontal`: term and details side by side. `vertical`: term above details. */
  readonly orientation?: "horizontal" | "vertical";
}
