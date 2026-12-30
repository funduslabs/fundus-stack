import type { IDescriptionListSkeletonItem } from "./IDescriptionListSkeletonItem.ts";

/** Props of {@link DescriptionListSkeleton}. */
export interface IDescriptionListSkeletonProps {
  /** The terms, in the order of the list that will replace it. */
  readonly items: readonly IDescriptionListSkeletonItem[];
}
