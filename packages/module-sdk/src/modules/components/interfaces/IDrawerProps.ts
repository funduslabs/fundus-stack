import type { ReactNode } from "react";

/** Props of {@link Drawer}. */
export interface IDrawerProps {
  /** Whether the drawer shows. */
  readonly open: boolean;
  /** Called when the user closes it, with the button in the corner or Escape. */
  readonly onOpenChange: (isOpen: boolean) => void;
  /** The heading, such as the name of the entry it shows; its accessible name. */
  readonly title: ReactNode;
  /** A line below the title. */
  readonly description?: ReactNode;
  /** Shows an arrow before the title that goes back to what the drawer showed before. */
  readonly onBack?: (() => void) | undefined;
  /** Accessible name of the arrow; "Back" in the page's language by default. */
  readonly backLabel?: string | undefined;
  /** The buttons at the bottom. */
  readonly footer?: ReactNode;
  /** Accessible name of the close button; "Close" in the page's language by default. */
  readonly closeLabel?: string;
  /** The width in pixels, if the caller remembers it; else the drawer does until it is gone. */
  readonly width?: number | undefined;
  /** Called with the width in pixels once the user changed it. */
  readonly onWidthChange?: ((width: number) => void) | undefined;
  /** Classes of the panel. */
  readonly className?: string;
  /** The content; it scrolls. */
  readonly children: ReactNode;
}
