import type { ComponentProps } from "react";

export interface IBreadcrumbProps extends ComponentProps<"nav"> {
  /** Accessible name of the navigation landmark; "Breadcrumb" in the page's language by default. */
  readonly "aria-label"?: string;
}
