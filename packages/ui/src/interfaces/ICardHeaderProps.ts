import type { ComponentProps, ReactNode } from "react";

export interface ICardHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  /** Buttons or menus on the right. */
  readonly actions?: ReactNode;
  /** Heading level of the title. */
  readonly titleAs?: "h2" | "h3" | "h4";
}
