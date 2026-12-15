import type { ComponentProps, ReactNode } from "react";

export interface IPageSectionProps extends Omit<ComponentProps<"section">, "title"> {
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly actions?: ReactNode;
  /** `split` puts the heading in a column left of the content, as on settings pages. */
  readonly layout?: "stacked" | "split";
}
