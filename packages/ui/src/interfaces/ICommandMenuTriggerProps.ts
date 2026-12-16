import type { ComponentProps } from "react";

/** Props of {@link CommandMenuTrigger}. */
export interface ICommandMenuTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /** The button's text and accessible name, e.g. "Search or run a command". */
  readonly label: string;
  /** Keys shown at the end; `commandMenuShortcutKeys()` by default. */
  readonly shortcut?: readonly string[];
}
