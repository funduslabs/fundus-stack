import type { ComponentProps } from "react";

/** Props of {@link FeatureOffInDemo}. */
export interface IFeatureOffInDemoProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** The feature it stands for, in the language of the page, e.g. "Import files"; names it in the title. */
  readonly feature?: string | undefined;
  /** Where "Talk to us" leads, a web page or a `mailto:` address; without it there is only the explanation. */
  readonly contactUrl?: string | undefined;
  /** Called when somebody opens "Talk to us", e.g. to report it; the link does not wait for it. */
  readonly onContact?: (() => void) | undefined;
  /** `page` in place of a page or form, `inline` in place of a button within other content; `page` by default. */
  readonly variant?: "page" | "inline";
}
