import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import { holderExists } from "./holderExists.ts";
import { inviteUser } from "./inviteUser.ts";
import { reissueOpenInvitation } from "./reissueOpenInvitation.ts";
import { reissueOwnerInvitation } from "./reissueOwnerInvitation.ts";
import { sendInvitationMail } from "./sendInvitationMail.ts";
import { suspendServiceAccountsOfOwner } from "./suspendServiceAccountsOfOwner.ts";

/**
 * The steps of directory that tenancy runs, for the routes, commands, plugins and outbox consumers to pass on.
 */
export const DIRECTORY_OPERATIONS: IDirectoryOperations = {
  inviteUser,
  reissueOpenInvitation,
  reissueOwnerInvitation,
  sendInvitationMail,
  suspendServiceAccountsOfOwner,
  holderExists,
} as const;
