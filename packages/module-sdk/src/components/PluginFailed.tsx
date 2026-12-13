import type { ReactNode } from "react";

/**
 * The default state of a `component` plugin that failed: an empty place, so
 * the rest of the page keeps working. The host passes one with a message.
 * @returns The placeholder.
 */
export function PluginFailed(): ReactNode {
  return <div data-plugin-state="failed" />;
}
