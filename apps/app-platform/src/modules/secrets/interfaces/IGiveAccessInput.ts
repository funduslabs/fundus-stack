import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { ISecretRight } from "./ISecretRight.ts";

/** A right to give on a folder, and to whom. */
export interface IGiveAccessInput {
  /** The right. */
  readonly right: ISecretRight;
  /** The users, teams and service accounts. */
  readonly principals: readonly IPrincipalReference[];
  /** Whether a team's right reaches the members of its subteams. */
  readonly isIncludingSubteams: boolean;
}
