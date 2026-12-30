import type { ISkeletonShape } from "./ISkeletonShape.ts";

/** Props of {@link TileGridSkeleton}. */
export interface ITileGridSkeletonProps {
  /** How many tiles. */
  readonly count?: number;
  /** What stands at the bottom of every tile, if anything. */
  readonly footer?: ISkeletonShape;
}
