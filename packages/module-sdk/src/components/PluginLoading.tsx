import type { ReactNode } from "react";

/**
 * The default loading state of a `component` plugin: an empty, busy place.
 * @returns The placeholder.
 */
export function PluginLoading(): ReactNode {
  return <div aria-busy="true" data-plugin-state="loading" />;
}
