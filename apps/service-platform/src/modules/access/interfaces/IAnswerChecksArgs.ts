import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Permission checks whose subjects are decided.
 */
export interface IAnswerChecksArgs {
  /** The checks: the resource as `<type>:<id>`, the permission and whom it asks about, `undefined` for a caller without a subject. */
  readonly checks: readonly {
    readonly resource: string;
    readonly permission: string;
    readonly subject: ISubjectReference | undefined;
  }[];
  /** `Fundus-Consistency` of the request. */
  readonly consistency?: string;
}
