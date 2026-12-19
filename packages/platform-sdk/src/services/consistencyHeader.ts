import type { IConsistency } from "../interfaces/IConsistency.ts";

/**
 * The `Fundus-Consistency` header of a read; none for `minimizeLatency`.
 *
 * @param consistency - How fresh the read must be; `undefined` leaves it to the platform.
 * @returns An object with the header, or an empty object when no header is sent.
 */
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
