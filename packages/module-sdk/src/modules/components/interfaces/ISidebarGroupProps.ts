import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link SidebarGroup}. */
export interface ISidebarGroupProps extends Omit<ComponentProps<"div">, "title"> {
  /** Group heading. Omit for an unlabelled first group. */
  readonly label?: ReactNode;
  /** Lets the user fold the group away by clicking its label. */
  readonly isCollapsible?: boolean;
  /** Whether a collapsible group starts open. */
  readonly defaultOpen?: boolean;
  /** Small actions next to the label, e.g. an "add" icon button. */
  readonly actions?: ReactNode;
}
