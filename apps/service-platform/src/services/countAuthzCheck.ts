import type { IConsistency } from "@fundusstack/server-sdk/spicedb";
import { useAuthzChecks } from "../clients/useAuthzChecks.ts";

/** The `consistency` label of each kind of consistency. */
const CONSISTENCY_LABELS = {
  minimizeLatency: "minimize_latency",
  full: "full",
  atLeastAsFresh: "at_least_as_fresh",
} as const;

/**
 * Counts one permission check of the platform in SpiceDB (`useAuthzChecks`).
 *
 * @param check - What was checked: `resource`, `tenant`, `lookup` or `bulk` (the rows of a list page).
 * @param consistency - The consistency the check asked for.
 */
export function countAuthzCheck(
  check: "resource" | "tenant" | "lookup" | "bulk",
  consistency: IConsistency,
): void {
  useAuthzChecks().add(1, { check, consistency: CONSISTENCY_LABELS[consistency.kind] });
}
