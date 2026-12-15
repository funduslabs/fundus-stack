import type { ComponentProps } from "react";

export interface IBreadcrumbLinkProps extends ComponentProps<"a"> {
  /** Render your router's link component. */
  asChild?: boolean;
}
