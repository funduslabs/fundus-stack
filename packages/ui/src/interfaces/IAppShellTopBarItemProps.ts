import { type ComponentProps } from "react";

/** Props of {@link AppShellTopBarItem}. */
export interface IAppShellTopBarItemProps extends ComponentProps<"button"> {
  /** `label` for text, e.g. a product switcher; `round` for an avatar. */
  readonly shape?: "label" | "round";
}
