import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { WorkContext } from "./WorkContext.ts";
import type { InvitationMailInput } from "./InvitationMailInput.ts";
import type { InvitedUser } from "./InvitedUser.ts";
import type { InviteUserInput } from "./InviteUserInput.ts";
import type { OwnedServiceAccountsInput } from "./OwnedServiceAccountsInput.ts";
import type { ReissueOpenInvitationInput } from "./ReissueOpenInvitationInput.ts";
import type { ReissueOwnerInvitationInput } from "./ReissueOwnerInvitationInput.ts";

/**
 * The steps of directory that tenancy runs for the owner of a tenant.
 * directory implements them (`directoryOperations`); the routes, commands,
 * plugins and outbox consumers pass them to tenancy, which imports no other
 * module (07 Code style § 7.8 (4)).
 */
export interface DirectoryOperations {
  /** Invites a user in the caller's transaction. */
  readonly inviteUser: (input: InviteUserInput) => Promise<IResult<InvitedUser, IRequestError>>;
  /** Gives an open invitation of the address a new link, if there is one. */
  readonly reissueOpenInvitation: (
    input: ReissueOpenInvitationInput,
  ) => Promise<IResult<InvitedUser | undefined, IRequestError>>;
  /** Gives the open invitation of a tenant's owner a new link, if there is one. */
  readonly reissueOwnerInvitation: (
    input: ReissueOwnerInvitationInput,
  ) => Promise<IResult<InvitedUser | undefined, IRequestError>>;
  /** Mails an invitation. */
  readonly sendInvitationMail: (input: InvitationMailInput) => Promise<void>;
  /** Suspends the service accounts a deactivated user owns. */
  readonly suspendServiceAccountsOfOwner: (
    context: WorkContext,
    input: OwnedServiceAccountsInput,
  ) => Promise<IResult<void, IRequestError>>;
}
