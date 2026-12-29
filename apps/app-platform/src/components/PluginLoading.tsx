import { Skeleton } from "@fundusstack/module-sdk/components";
import { type JSX, useContext } from "react";
import { QuietPluginsContext } from "../providers/QuietPluginsContext.ts";

/**
 * The place of a plugin while its code loads: a quiet placeholder of its own size.
 *
 * @returns The placeholder, or `null` where plugins have no place of their own.
 */
export function PluginLoading(): JSX.Element | null {
  if (useContext(QuietPluginsContext)) return null;
  return <Skeleton className="h-24 w-full" />;
}
