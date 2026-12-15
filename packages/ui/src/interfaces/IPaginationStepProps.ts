/** Props of the previous or next button of `Pagination`. */
export interface IPaginationStepProps {
  /** Which way the button goes. */
  readonly direction: "previous" | "next";
  /** The page that is shown. */
  readonly page: number;
  /** How many pages there are. */
  readonly pageCount: number;
  /** The user chose a page. */
  readonly onPageChange: (page: number) => void;
}
