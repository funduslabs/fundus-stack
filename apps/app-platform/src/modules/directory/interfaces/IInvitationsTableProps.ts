import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IInvitationAttributes } from "./IInvitationAttributes.ts";

/** Props of `InvitationsTable`. */
export interface IInvitationsTableProps {
  /** The pending invitations. */
  readonly rows: readonly IResourceObject<IInvitationAttributes>[];
}
