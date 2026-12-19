/**
 * An entry of a role or permission linkage document, as the request
 * names it.
 */
export interface ILinkageEntry {
  /** `roles` or `permissions`. */
  readonly type: string;
  /** Id of the role or permission. */
  readonly id: string;
  /** Assignment options. */
  readonly meta?:
    | {
        /** Teams only: also reach the members of every subteam. */
        readonly shouldIncludeSubteams?: boolean | undefined;
      }
    | undefined;
}
