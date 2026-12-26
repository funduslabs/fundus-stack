import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IHolderExistsArgs } from "./IHolderExistsArgs.ts";
import type { IRequestContext } from "./IRequestContext.ts";
import type { IProvisionUserArgs } from "./IProvisionUserArgs.ts";
import type { IUser } from "./IUser.ts";
import type { IWorkContext } from "./IWorkContext.ts";
import type { IInvitedUser } from "./IInvitedUser.ts";
import type { IInviteUserArgs } from "./IInviteUserArgs.ts";
import type { IOwnedServiceAccounts } from "./IOwnedServiceAccounts.ts";
import type { IReissueOpenInvitationArgs } from "./IReissueOpenInvitationArgs.ts";
import type { IReissueOwnerInvitationArgs } from "./IReissueOwnerInvitationArgs.ts";

/**
 * The steps of directory that tenancy runs for the owner of a tenant, and
 * the lookup of a principal for secrets. directory implements them
 * (`DIRECTORY_OPERATIONS`); the routes, commands, plugins and outbox
 * consumers pass them on, since no module imports another (07 Code style
 * § 7.8 (4)).
 */
export interface IDirectoryOperations {
  /** Invites a user in the caller's transaction. */
  readonly inviteUser: (input: IInviteUserArgs) => Promise<IResult<IInvitedUser, IRequestError>>;
  /** Creates an active user in the caller's transaction; `undefined` when its address is taken. */
  readonly provisionUser: (
    context: IRequestContext,
    input: IProvisionUserArgs,
  ) => Promise<IResult<IUser | undefined, IRequestError>>;
  /** Gives an open invitation of the address a new link, if there is one. */
  readonly reissueOpenInvitation: (
    input: IReissueOpenInvitationArgs,
  ) => Promise<IResult<IInvitedUser | undefined, IRequestError>>;
  /** Gives the open invitation of a tenant's owner a new link, if there is one. */
  readonly reissueOwnerInvitation: (
    input: IReissueOwnerInvitationArgs,
  ) => Promise<IResult<IInvitedUser | undefined, IRequestError>>;
  /** Suspends the service accounts a deactivated user owns. */
  readonly suspendServiceAccountsOfOwner: (
    context: IWorkContext,
    input: IOwnedServiceAccounts,
  ) => Promise<IResult<void, IRequestError>>;
  /** Whether the tenant has the user, team or service account; locks it for the transaction. */
  readonly holderExists: (context: IRequestContext, input: IHolderExistsArgs) => Promise<boolean>;
}
