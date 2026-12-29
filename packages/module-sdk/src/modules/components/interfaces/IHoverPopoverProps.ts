import type { ComponentProps, ReactElement, ReactNode } from "react";
import type { PopoverContent } from "../components/Popover.tsx";

/** Props of {@link HoverPopover}. */
export interface IHoverPopoverProps extends Pick<
  ComponentProps<typeof PopoverContent>,
  "side" | "align" | "className"
> {
  /** What opens the panel: one button, so a keyboard and a tap open it too. */
  readonly trigger: ReactElement;
  /** The heading of the panel, also its accessible name. */
  readonly title: ReactNode;
  /** The content below the heading; it scrolls when it is long. */
  readonly children: ReactNode;
}
