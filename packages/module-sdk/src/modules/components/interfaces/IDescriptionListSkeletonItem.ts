import type { ReactNode } from "react";
import type { ISkeletonShape } from "./ISkeletonShape.ts";

/** One term of a `DescriptionListSkeleton` and what its details will look like. */
export interface IDescriptionListSkeletonItem {
  /** What is described, e.g. "Created": known before the value is. */
  readonly term: ReactNode;
  /** What the placeholder of the details stands for; `text` by default. */
  readonly shape?: ISkeletonShape;
}
