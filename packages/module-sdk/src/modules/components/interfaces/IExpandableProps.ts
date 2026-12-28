import type { ReactNode } from "react";

/** Props of `Expandable`. */
export interface IExpandableProps {
  /** Whether the content shows. */
  readonly isOpen: boolean;
  /** Classes of the element around the content. */
  readonly className?: string;
  /** The content; rendered while it shows or folds away. */
  readonly children: ReactNode;
}
