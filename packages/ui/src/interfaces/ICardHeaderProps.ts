import type { ComponentProps, ReactNode } from "react";

export interface ICardHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons or menus on the right. */
  actions?: ReactNode;
  /** Heading level of the title. */
  titleAs?: "h2" | "h3" | "h4";
}
