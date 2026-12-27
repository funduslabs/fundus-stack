import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { ISecretRight } from "./ISecretRight.ts";

/** Arguments of `giveRight`. */
export interface IGiveRightArgs {
  /** The id of the folder. */
  readonly secretFolderId: string;
  /** The right. */
  readonly right: ISecretRight;
  /** Who gets it. */
  readonly principal: IPrincipalReference;
  /** Whether the right of a team reaches the members of its subteams. */
  readonly isIncludingSubteams: boolean;
}
