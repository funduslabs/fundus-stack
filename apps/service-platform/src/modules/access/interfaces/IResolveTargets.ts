import type { IChangeAssignments } from "../../../interfaces/IChangeAssignments.ts";

/**
 * The entries of a linkage document to resolve into roles or permissions.
 */
export interface IResolveTargets extends IChangeAssignments {
  /** `refuse`: an unknown role or permission is `422`; `ignore`: it is left out (taking away). */
  readonly unknown: "refuse" | "ignore";
}
