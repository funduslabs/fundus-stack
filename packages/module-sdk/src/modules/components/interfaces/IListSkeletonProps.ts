/** Props of {@link ListSkeleton}. */
export interface IListSkeletonProps {
  /** How many rows, as many as there will be where that is known. */
  readonly count?: number;
  /** The rows have a quieter line below their text. */
  readonly hasDescription?: boolean;
  /** Classes of the list, e.g. the gap between its rows. */
  readonly className?: string;
  /** Classes of every row, e.g. its padding. */
  readonly rowClassName?: string;
}
