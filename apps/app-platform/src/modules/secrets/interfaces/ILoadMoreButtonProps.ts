/** Props of `LoadMoreButton`. */
export interface ILoadMoreButtonProps {
  /** The list. */
  readonly query: {
    /** Whether there is another page. */
    readonly hasNextPage: boolean;
    /** Whether the next page is being read. */
    readonly isFetchingNextPage: boolean;
  };
  /** Reads the next page. */
  readonly onLoadMore: () => void;
}
