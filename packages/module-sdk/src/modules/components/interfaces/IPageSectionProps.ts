import type { ComponentProps, ReactNode } from "react";

/** Props of {@link PageSection}. */
export interface IPageSectionProps extends Omit<ComponentProps<"section">, "title"> {
  /** The heading of the section. */
  readonly title: ReactNode;
  /** Text below the heading. */
  readonly description?: ReactNode;
  /** Buttons or menus next to the heading. */
  readonly actions?: ReactNode;
  /** `split` puts the heading in a column left of the content, as on settings pages. */
  readonly layout?: "stacked" | "split";
}
