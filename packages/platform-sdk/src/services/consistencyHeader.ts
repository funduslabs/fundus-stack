import type { IConsistency } from "../interfaces/IConsistency.ts";

/** The `Fundus-Consistency` header of a read; none for `minimizeLatency`. */
export function consistencyHeader(consistency: IConsistency | undefined): { "Fundus-Consistency"?: string } {
  switch (consistency?.kind) {
    case "full":
      return { "Fundus-Consistency": "full" };
    case "atLeastAsFresh":
      return { "Fundus-Consistency": `at-least-as-fresh=${consistency.zedToken}` };
    default:
      return {};
  }
}
