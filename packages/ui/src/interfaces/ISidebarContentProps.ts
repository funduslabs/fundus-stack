import { type ComponentProps } from "react";

export interface ISidebarContentProps extends ComponentProps<"nav"> {
  /** Accessible name of the navigation landmark; "Main" in the page's language by default. */
  readonly "aria-label"?: string;
}
