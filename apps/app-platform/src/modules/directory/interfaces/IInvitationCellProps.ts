import type { IInvitation } from "./IInvitation.ts";

/** Props of the cells `InvitationRoles` and `InvitationTeams`. */
export interface IInvitationCellProps {
  /** The invitation of the row. */
  readonly invitation: IInvitation;
}
