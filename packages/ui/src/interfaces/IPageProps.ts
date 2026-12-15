import type { ComponentProps } from "react";

/** Props of {@link Page}. */
export interface IPageProps extends ComponentProps<"div"> {
  /** @deprecated Ignored: every page is as wide as the window. */
  readonly width?: "narrow" | "default" | "wide" | "full";
}
