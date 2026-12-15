import type { ComponentProps } from "react";

export interface ILinkProps extends ComponentProps<"a"> {
  /** Style a router link (e.g. `<RouterLink>`) instead of rendering an `<a>`. */
  asChild?: boolean;
  /** `inline` links are underlined so they stand out within text. */
  variant?: "default" | "inline" | "muted";
}
