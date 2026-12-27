import type { ReactNode } from "react";

/** Props of a button of `Pagination` that goes to one page. */
export interface IPaginationButtonProps {
  /** The page the button goes to. */
  readonly page: number;
  /** The accessible name of the button. */
  readonly label: string;
  /** Marks the page that is shown. */
  readonly isCurrent?: boolean | undefined;
  /** No such page, e.g. before the first. */
  readonly disabled?: boolean | undefined;
  /** Classes of the button. */
  readonly className: string;
  /** The user chose the page. */
  readonly onPageChange: (page: number) => void;
  /** An icon or the number of the page. */
  readonly children: ReactNode;
}
