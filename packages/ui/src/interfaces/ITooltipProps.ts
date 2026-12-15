import { type ReactNode } from "react";

export interface ITooltipProps {
  /** The element that shows the tooltip on hover and keyboard focus. Must be focusable. */
  readonly children: ReactNode;
  readonly content: ReactNode;
  /** Keyboard shortcut shown next to the content, e.g. `["⌘", "K"]`. */
  readonly shortcut?: readonly string[];
  readonly side?: "top" | "right" | "bottom" | "left";
  readonly align?: "start" | "center" | "end";
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly className?: string;
}
