import type { ReactElement, ReactNode } from "react";

/** Props of {@link PageBackBar}. */
export interface IPageBackBarProps {
  /** The name of the parent page. */
  readonly label: string;
  /** A link to the parent page, e.g. a router link without children. */
  readonly link: ReactElement;
  /** The name of this page, while its heading is out of view; hidden from screen readers, which have the heading. */
  readonly title?: ReactNode;
}
