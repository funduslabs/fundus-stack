import { Skeleton } from "@fundusstack/module-sdk/components";
import { type JSX, useContext } from "react";
import { QuietPluginsContext } from "../providers/QuietPluginsContext.ts";

/**
 * The place of a plugin while its code loads: a title, a text and a control, as most plugins have them.
 *
 * @returns The placeholders, or `null` where plugins have no place of their own.
 */
export function PluginLoading(): JSX.Element | null {
  if (useContext(QuietPluginsContext)) return null;
  return (
    <div className="flex min-h-24 flex-col gap-2.5">
      <Skeleton className="h-4 w-40 max-w-full" />
      <Skeleton className="h-3.5 w-80 max-w-full" />
      <Skeleton className="mt-1 h-9 w-full" />
    </div>
  );
}
