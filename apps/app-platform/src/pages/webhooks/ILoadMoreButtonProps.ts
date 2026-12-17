/** Props of `LoadMoreButton`. */
export interface ILoadMoreButtonProps {
  /** Whether there is a next page. */
  readonly hasNextPage: boolean;
  /** Whether the next page is being read. */
  readonly isFetchingNextPage: boolean;
  /** Reads the next page. */
  readonly onLoadMore: () => void;
}
