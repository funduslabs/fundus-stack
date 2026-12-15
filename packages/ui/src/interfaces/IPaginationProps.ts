import type { ComponentProps } from "react";

export interface IPaginationProps extends Omit<ComponentProps<"nav">, "onChange"> {
  /** Current page, starting at 1. */
  readonly page: number;
  readonly pageCount: number;
  readonly onPageChange: (page: number) => void;
  /** Pages shown on each side of the current page. */
  readonly siblingCount?: number;
}
