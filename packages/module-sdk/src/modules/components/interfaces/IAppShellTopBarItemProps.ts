import { type ComponentProps } from "react";

/** Props of {@link AppShellTopBarItem}. */
export interface IAppShellTopBarItemProps extends ComponentProps<"button"> {
  /** `label` for text, e.g. a product switcher; `round` for an avatar. */
  readonly shape?: "label" | "round";
  /**
   * A number at the top right, e.g. of unread notifications: none for `0`
   * or `undefined`, `99+` above 99. Screen readers skip it, so the
   * `aria-label` says it too.
   */
  readonly count?: number;
}
