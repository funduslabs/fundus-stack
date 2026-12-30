import type { JSX } from "react";
import { SKELETON_DESCRIPTION_WIDTHS } from "../constants/SKELETON_DESCRIPTION_WIDTHS.ts";
import { SKELETON_TEXT_WIDTHS } from "../constants/SKELETON_TEXT_WIDTHS.ts";
import type { ITileGridSkeletonProps } from "../interfaces/ITileGridSkeletonProps.ts";
import { cn } from "../services/cn.ts";
import { skeletonWidthOf } from "../services/skeletonWidthOf.ts";
import { Skeleton } from "./Skeleton.tsx";
import { SkeletonValue } from "./SkeletonValue.tsx";
import { Tile } from "./Tile.tsx";
import { TileGrid } from "./TileGrid.tsx";

/**
 * A `TileGrid` while its choices load: tiles with a title, a description and the checkbox at the top right.
 *
 * @param props See {@link ITileGridSkeletonProps}.
 * @returns The tiles, hidden from screen readers.
 */
export function TileGridSkeleton({ count = 6, footer }: ITileGridSkeletonProps): JSX.Element {
  return (
    <TileGrid aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- placeholder tiles have no identity
        <Tile key={index} className="flex justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-2 py-0.5">
            <Skeleton className={cn("h-4 max-w-full", skeletonWidthOf(SKELETON_TEXT_WIDTHS, index))} />
            <Skeleton
              className={cn("h-3.5 max-w-full", skeletonWidthOf(SKELETON_DESCRIPTION_WIDTHS, index))}
            />
            {footer !== undefined && <SkeletonValue shape={footer} index={index} />}
          </div>
          <Skeleton className="size-4 shrink-0" />
        </Tile>
      ))}
    </TileGrid>
  );
}
