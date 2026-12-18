/**
 * A rule of ADR G-0016 §6.1 that a manifest breaks across its members.
 */
export interface IManifestIssue {
  /** Where, as in a zod issue. */
  readonly path: readonly (string | number)[];
  /** What is wrong. */
  readonly message: string;
}
