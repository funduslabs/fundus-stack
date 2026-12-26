import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { ISecretRight } from "./ISecretRight.ts";

/** A right somebody has on a folder. */
export interface IFolderGrant {
  /** The id of the right. */
  readonly id: string;
  /** Who has it. */
  readonly principal: IPrincipalReference;
  /** The right. */
  readonly right: ISecretRight;
  /** The path of the folder it was given on: this one, or one above. */
  readonly path: string;
  /** Whether a team's right reaches the members of its subteams. */
  readonly isIncludingSubteams: boolean;
}
