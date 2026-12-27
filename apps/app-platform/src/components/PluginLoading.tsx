import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";

/**
 * The place of a plugin while its code loads: a quiet placeholder of its own size.
 *
 * @returns The placeholder.
 */
export function PluginLoading(): JSX.Element {
  return <Skeleton className="h-24 w-full" />;
}
