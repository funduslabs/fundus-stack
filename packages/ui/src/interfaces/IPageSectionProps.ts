import type { ComponentProps, ReactNode } from "react";

export interface IPageSectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** `split` puts the heading in a column left of the content, as on settings pages. */
  layout?: "stacked" | "split";
}
