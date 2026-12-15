import { type ReactNode } from "react";

/** Props of {@link Tooltip}. */
export interface ITooltipProps {
  /** The element that shows the tooltip on hover and keyboard focus. Must be focusable. */
  readonly children: ReactNode;
  /** What the tooltip says. */
  readonly content: ReactNode;
  /** Keyboard shortcut shown next to the content, e.g. `["⌘", "K"]`. */
  readonly shortcut?: readonly string[];
  /** The side of the element the tooltip opens on; `top` by default. */
  readonly side?: "top" | "right" | "bottom" | "left";
  /** How the tooltip aligns with the element; `center` by default. */
  readonly align?: "start" | "center" | "end";
  /** Whether the tooltip is open, when the caller controls it. */
  readonly open?: boolean;
  /** Whether the tooltip starts open, when it is uncontrolled. */
  readonly defaultOpen?: boolean;
  /** Called when the tooltip opens or closes. */
  readonly onOpenChange?: (isOpen: boolean) => void;
  /** Classes of the tooltip's panel. */
  readonly className?: string;
}
