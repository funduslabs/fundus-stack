import type { ComponentProps, ReactNode } from "react";

/** Props of {@link CardHeader}. */
export interface ICardHeaderProps extends Omit<ComponentProps<"div">, "title"> {
  /** The heading of the card. */
  readonly title?: ReactNode;
  /** Text below the heading. */
  readonly description?: ReactNode;
  /** Buttons or menus on the right. */
  readonly actions?: ReactNode;
  /** Heading level of the title. */
  readonly titleAs?: "h2" | "h3" | "h4";
}
