import type { ComponentProps } from "react";

/** Props of {@link BreadcrumbLink}. */
export interface IBreadcrumbLinkProps extends ComponentProps<"a"> {
  /** Render your router's link component. */
  readonly asChild?: boolean;
}
