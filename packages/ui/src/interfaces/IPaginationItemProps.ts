import type { IPageItem } from "./IPageItem.ts";

/** Props of one entry in the list of `Pagination`. */
export interface IPaginationItemProps {
  /** A page number, or a gap in the list. */
  readonly item: IPageItem;
  /** The page that is shown. */
  readonly page: number;
  /** The user chose a page. */
  readonly onPageChange: (page: number) => void;
}
