import type { ChangeAssignmentsInput } from "../../../interfaces/ChangeAssignmentsInput.ts";

/**
 * The entries of a linkage document to resolve into roles or permissions.
 */
export interface ResolveTargetsInput extends ChangeAssignmentsInput {
  /** `refuse`: an unknown role or permission is `422`; `ignore`: it is left out (taking away). */
  readonly unknown: "refuse" | "ignore";
}
