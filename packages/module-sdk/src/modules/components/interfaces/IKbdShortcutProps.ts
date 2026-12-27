import type { ComponentProps } from "react";

/** Props of {@link KbdShortcut}. */
export interface IKbdShortcutProps extends Omit<ComponentProps<"kbd">, "children"> {
  /** Keys pressed together, e.g. `["⌘", "K"]`. */
  readonly keys: readonly string[];
  /**
   * A hint inside a control that is named by its own text, such as a
   * search button: the keys are hidden from assistive technology and drawn
   * as generated content, so they are not part of the control's visible
   * label (WCAG 2.5.3, Label in Name). Describe the shortcut with
   * `aria-keyshortcuts` on the control instead.
   */
  readonly isDecorative?: boolean;
}
