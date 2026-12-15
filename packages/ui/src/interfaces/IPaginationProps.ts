import type { ComponentProps } from "react";

/** Props of {@link Pagination}. */
export interface IPaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  /** Current page, starting at 1. */
  readonly page: number;
  /** How many pages there are. */
  readonly pageCount: number;
  /** Called with the page the user chose. */
  readonly onPageChange: (page: number) => void;
  /** Pages shown on each side of the current page. */
  readonly siblingCount?: number;
}
