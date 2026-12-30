import type { IInvitation } from "./IInvitation.ts";

/** Props of `InvitationsTable`. */
export interface IInvitationsTableProps {
  /** The pending invitations. */
  readonly rows: readonly IInvitation[];
  /** The first of them are still being read. */
  readonly isLoading: boolean;
}
