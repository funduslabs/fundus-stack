import type { IActor } from "@fundusstack/platform-sdk/core";

/** Input of `removeAccessOfPrincipal`. */
export interface IRemoveAccessOfPrincipalArgs {
  /** The kind of principal. */
  readonly subjectType: "user" | "team" | "service_account";
  /** The principal. */
  readonly subjectId: string;
  /** Who ended the access. */
  readonly actor: IActor;
}
