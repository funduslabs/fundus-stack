import { type ReactNode } from "react";

export interface ITooltipProps {
  /** The element that shows the tooltip on hover and keyboard focus. Must be focusable. */
  children: ReactNode;
  content: ReactNode;
  /** Keyboard shortcut shown next to the content, e.g. `["⌘", "K"]`. */
  shortcut?: readonly string[];
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}
