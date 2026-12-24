import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import { holderExists } from "./holderExists.ts";
import { inviteUser } from "./inviteUser.ts";
import { provisionUser } from "./provisionUser.ts";
import { reissueOpenInvitation } from "./reissueOpenInvitation.ts";
import { reissueOwnerInvitation } from "./reissueOwnerInvitation.ts";
import { suspendServiceAccountsOfOwner } from "./suspendServiceAccountsOfOwner.ts";

/**
 * The steps of directory that tenancy runs, for the routes, commands, plugins and outbox consumers to pass on.
 */
export const DIRECTORY_OPERATIONS: IDirectoryOperations = {
  inviteUser,
  provisionUser,
  reissueOpenInvitation,
  reissueOwnerInvitation,
  suspendServiceAccountsOfOwner,
  holderExists,
} as const;
