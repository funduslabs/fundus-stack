import { ListSkeleton, Sidebar, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";

/**
 * The sidebar while the modules that fill it load: two products with their pages.
 *
 * @returns The sidebar with placeholders.
 */
export function ShellSidebarSkeleton(): JSX.Element {
  return (
    <Sidebar aria-hidden="true">
      <div className="flex flex-col gap-6 px-3 py-1">
        <div className="flex flex-col gap-2">
          <Skeleton className="mx-2 h-3 w-20" />
          <ListSkeleton count={4} rowClassName="h-8 px-2" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="mx-2 h-3 w-24" />
          <ListSkeleton count={3} rowClassName="h-8 px-2" />
        </div>
      </div>
    </Sidebar>
  );
}
