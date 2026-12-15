import { type ComponentProps } from "react";

export interface IAppShellTopBarItemProps extends ComponentProps<"button"> {
  /** `label` for text, e.g. a product switcher; `round` for an avatar. */
  shape?: "label" | "round";
}
