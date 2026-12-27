import type { ReactNode } from "react";

/** Props of {@link InfoPopover}. */
export interface IInfoPopoverProps {
  /** The heading of the panel. */
  readonly title: ReactNode;
  /** The explanation: a sentence or two. */
  readonly children: ReactNode;
  /** Buttons below the explanation, e.g. a link to whom to ask. */
  readonly actions?: ReactNode;
  /** Accessible name of the "i"; "More information" in the page's language by default. */
  readonly label?: string;
  /** The side of the "i" the panel opens on; `bottom` by default. */
  readonly side?: "top" | "right" | "bottom" | "left";
  /** Classes of the "i". */
  readonly className?: string;
}
