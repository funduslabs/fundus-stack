import type { ComponentProps } from "react";

export interface ILinkProps extends ComponentProps<"a"> {
  /** Style a router link (e.g. `<RouterLink>`) instead of rendering an `<a>`. */
  readonly asChild?: boolean;
  /** `inline` links are underlined so they stand out within text. */
  readonly variant?: "default" | "inline" | "muted";
}
