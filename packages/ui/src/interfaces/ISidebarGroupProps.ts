import { type ComponentProps, type ReactNode } from "react";

export interface ISidebarGroupProps extends Omit<ComponentProps<"div">, "title"> {
  /** Group heading. Omit for an unlabelled first group. */
  readonly label?: ReactNode;
  /** Lets the user fold the group away by clicking its label. */
  readonly isCollapsible?: boolean;
  readonly defaultOpen?: boolean;
  /** Small actions next to the label, e.g. an "add" icon button. */
  readonly actions?: ReactNode;
}
