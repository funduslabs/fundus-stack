import type { ITeamReference } from "./ITeamReference.ts";

/** Props of `TeamMembersSection`. */
export interface ITeamMembersSectionProps {
  /** The team. */
  readonly team: ITeamReference;
  /** Holds `platform.manage_teams`: adds and removes members; the API decides. */
  readonly canManage: boolean;
}
