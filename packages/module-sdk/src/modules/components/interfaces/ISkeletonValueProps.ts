import type { ISkeletonShape } from "./ISkeletonShape.ts";

/** Props of {@link SkeletonValue}. */
export interface ISkeletonValueProps {
  /** What the placeholder stands for; `text` by default. */
  readonly shape?: ISkeletonShape;
  /** The position among its neighbours; varies the length of the text, so that several do not look like a block. */
  readonly index?: number;
  /** Classes of the box around the placeholder. */
  readonly className?: string;
}
