import { Skeleton } from "@fundusstack/ui";

/** The place of a plugin while its code loads: a quiet placeholder of its own size. */
export function PluginLoading() {
  return <Skeleton className="h-24 w-full" />;
}
