import type { UseMutationResult } from "@tanstack/react-query";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import type { IResourceObject } from "../../../interfaces/IResourceObject.ts";
import type { IInvitationAttributes } from "./IInvitationAttributes.ts";

/** Props of `InvitationActions`. */
export interface IInvitationActionsProps {
  /** The invitation the buttons act on. */
  readonly invitation: IResourceObject<IInvitationAttributes>;
  /** Sends the mail of an invitation again; one at a time for the whole table. */
  readonly resend: UseMutationResult<IReadDocument<unknown> | undefined, Error, string>;
  /** Revokes an invitation; one at a time for the whole table. */
  readonly revoke: UseMutationResult<IReadDocument<unknown> | undefined, Error, string>;
}
