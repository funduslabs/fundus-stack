import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { ITeamReference } from "./ITeamReference.ts";

/** A member of a team that can move to another. */
export interface ITeamMemberMove {
  /** The user or service account. */
  readonly member: IPrincipalReference;
  /** Their name. */
  readonly name: string;
  /** The team they leave. */
  readonly team: ITeamReference;
}
