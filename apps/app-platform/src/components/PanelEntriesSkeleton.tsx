import { ListSkeleton, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IPanelEntriesSkeletonProps } from "../interfaces/IPanelEntriesSkeletonProps.ts";

const MAX_ROWS = 6;

/**
 * The list of `PanelEntry`s in the panel of a tag while it is read.
 *
 * @param props See {@link IPanelEntriesSkeletonProps}.
 * @returns The placeholders.
 */
export function PanelEntriesSkeleton({ count = 3 }: IPanelEntriesSkeletonProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <SkeletonGroup label={i18n.t("orgAccess.loading")}>
      <ListSkeleton
        count={Math.min(Math.max(count, 1), MAX_ROWS)}
        className="-mx-2 -my-1.5"
        rowClassName="h-8 px-2"
      />
    </SkeletonGroup>
  );
}
