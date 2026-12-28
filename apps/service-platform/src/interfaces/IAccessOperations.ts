import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "./IRequestContext.ts";
import type { IBuiltInRoles } from "./IBuiltInRoles.ts";
import type { ICountTeamAccessArgs } from "./ICountTeamAccessArgs.ts";
import type { IListPrincipalAccessArgs } from "./IListPrincipalAccessArgs.ts";
import type { IPrincipalAccess } from "./IPrincipalAccess.ts";
import type { ITeamAccessCounts } from "./ITeamAccessCounts.ts";
import type { ICreateBuiltInRolesArgs } from "./ICreateBuiltInRolesArgs.ts";
import type { IDeleteProductAccessArgs } from "./IDeleteProductAccessArgs.ts";
import type { IDeleteTenantRelationshipsArgs } from "./IDeleteTenantRelationshipsArgs.ts";
import type { IChangeAssignments } from "./IChangeAssignments.ts";
import type { IDeleteCustomerServiceAccessArgs } from "./IDeleteCustomerServiceAccessArgs.ts";
import type { IChangeCustomerServicePermissionsArgs } from "./IChangeCustomerServicePermissionsArgs.ts";
import type { ICheckInvitationRolesArgs } from "./ICheckInvitationRolesArgs.ts";
import type { IGiveInvitedRolesArgs } from "./IGiveInvitedRolesArgs.ts";
import type { IRemoveSubjectAssignmentsArgs } from "./IRemoveSubjectAssignmentsArgs.ts";
import type { ITakenAssignments } from "./ITakenAssignments.ts";
import type { IAssertInheritedAccessHeldArgs } from "./IAssertInheritedAccessHeldArgs.ts";
import type { IAssertTeamAccessHeldArgs } from "./IAssertTeamAccessHeldArgs.ts";
import type { IEndAdministrationArgs } from "./IEndAdministrationArgs.ts";
import type { IRestoreOwnershipArgs } from "./IRestoreOwnershipArgs.ts";
import type { ITransferOwnershipArgs } from "./ITransferOwnershipArgs.ts";
import type { IProductSlug } from "./IProductSlug.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { ITransaction } from "./ITransaction.ts";

/**
 * The writes of access that directory, registry and tenancy run inside their own
 * transactions. access implements them (`ACCESS_OPERATIONS`); the routes,
 * commands and plugins pass them on, so that no module imports another
 * (07 Code style § 7.8 (4)).
 */
export interface IAccessOperations {
  /** Gives roles or permissions to a user, team or service account. */
  readonly giveAssignments: (
    context: IRequestContext,
    input: IChangeAssignments,
  ) => Promise<IResult<void, IRequestError>>;
  /** Takes roles or permissions from a user, team or service account. */
  readonly takeAssignments: (
    context: IRequestContext,
    input: IChangeAssignments,
  ) => Promise<IResult<ITakenAssignments, IRequestError>>;
  /** Makes a user the only owner of a demo. */
  readonly transferOwnership: (
    context: IRequestContext,
    input: ITransferOwnershipArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Queues the relationship of the only owner of a demo again; whether the user is that owner. */
  readonly restoreOwnership: (
    context: IRequestContext,
    input: IRestoreOwnershipArgs,
  ) => Promise<IResult<boolean, IRequestError>>;
  /** Takes the administration of a demo from everybody who has it. */
  readonly endAdministration: (
    context: IRequestContext,
    input: IEndAdministrationArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Removes every assignment of a user, team or service account that is deleted. */
  readonly removeSubjectAssignments: (
    context: IRequestContext,
    input: IRemoveSubjectAssignmentsArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Checks the roles of a new invitation and returns their ids. */
  readonly checkInvitationRoles: (
    context: IRequestContext,
    input: ICheckInvitationRolesArgs,
  ) => Promise<IResult<readonly string[], IRequestError>>;
  /** Gives the roles of an accepted invitation to the new user. */
  readonly giveInvitedRoles: (
    context: IRequestContext,
    input: IGiveInvitedRolesArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Refuses new members of a team that confers access the caller does not hold. */
  readonly assertTeamAccessHeld: (
    context: IRequestContext,
    input: IAssertTeamAccessHeldArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Refuses to move a team below teams that pass on access the caller does not hold. */
  readonly assertInheritedAccessHeld: (
    context: IRequestContext,
    input: IAssertInheritedAccessHeldArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Counts the roles and permissions teams confer, by team id; none for a caller who may not see access. */
  readonly countTeamAccess: (
    context: IRequestContext,
    input: ICountTeamAccessArgs,
  ) => Promise<IResult<ReadonlyMap<string, ITeamAccessCounts>, IRequestError>>;
  /** Lists what users and service accounts are given, by id; none for a caller who may not see access. */
  readonly listPrincipalAccess: (
    context: IRequestContext,
    input: IListPrincipalAccessArgs,
  ) => Promise<IResult<ReadonlyMap<string, IPrincipalAccess>, IRequestError>>;
  /** Creates the built-in roles of a new tenant. */
  readonly createBuiltInRoles: (
    input: ICreateBuiltInRolesArgs,
  ) => Promise<IResult<IBuiltInRoles, IRequestError>>;
  /** Deletes the relationships of a tenant that is deleted for good. */
  readonly deleteTenantRelationships: (
    input: IDeleteTenantRelationshipsArgs,
  ) => Promise<IResult<void, IRequestError>>;
  /** Deletes what a product granted in a tenant whose data of the product is deleted. */
  readonly deleteProductAccess: (input: IDeleteProductAccessArgs) => Promise<IResult<void, IRequestError>>;
  /** Takes the permissions of a product out of the roles of the transaction's tenant and from their subjects; not its relationships. */
  readonly deleteProductPermissionRows: (
    transaction: ITenantTransaction,
    input: IProductSlug,
  ) => Promise<void>;
  /** Deletes what a customer service granted in its tenant when it is deleted. */
  readonly deleteCustomerServiceAccess: (
    context: IRequestContext,
    input: IDeleteCustomerServiceAccessArgs,
  ) => Promise<void>;
  /** Links the permissions a new manifest of a customer service declares to its tenant and drops those it no longer declares. */
  readonly changeCustomerServicePermissions: (input: IChangeCustomerServicePermissionsArgs) => Promise<void>;
  /** Takes people-only permissions from the service accounts and teams they were given to before. */
  readonly dropNonPersonAssignments: (input: ITransaction) => Promise<void>;
  /** Queues again the permissions of roles whose relationship changes the outbox gave up, as the roles hold them now. */
  readonly restoreRolePermissions: (input: ITransaction) => Promise<void>;
}
