import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "./ApplicationContext.ts";
import type { RequestContext } from "./RequestContext.ts";
import type { BuiltInRoles } from "./BuiltInRoles.ts";
import type { CreateBuiltInRolesInput } from "./CreateBuiltInRolesInput.ts";
import type { ProductAccessInput } from "./ProductAccessInput.ts";
import type { TenantRelationshipsInput } from "./TenantRelationshipsInput.ts";
import type { ChangeAssignmentsInput } from "./ChangeAssignmentsInput.ts";
import type { CustomerServiceAccessInput } from "./CustomerServiceAccessInput.ts";
import type { InvitationRolesInput } from "./InvitationRolesInput.ts";
import type { InvitedRolesInput } from "./InvitedRolesInput.ts";
import type { SubjectInTransactionInput } from "./SubjectInTransactionInput.ts";
import type { TakenAssignments } from "./TakenAssignments.ts";
import type { TeamAccessInput } from "./TeamAccessInput.ts";
import type { TransactionInput } from "./TransactionInput.ts";

/**
 * The writes of access that directory, registry and tenancy run inside their own
 * transactions. access implements them (`accessOperations`); the routes,
 * commands and plugins pass them on, so that no module imports another
 * (07 Code style § 7.8 (4)).
 */
export interface AccessOperations {
  /** Gives roles or permissions to a user, team or service account. */
  readonly giveAssignments: (
    context: RequestContext,
    input: ChangeAssignmentsInput,
  ) => Promise<IResult<void, RequestError>>;
  /** Takes roles or permissions from a user, team or service account. */
  readonly takeAssignments: (
    context: RequestContext,
    input: ChangeAssignmentsInput,
  ) => Promise<IResult<TakenAssignments, RequestError>>;
  /** Removes every assignment of a user, team or service account that is deleted. */
  readonly removeSubjectAssignments: (
    context: RequestContext,
    input: SubjectInTransactionInput,
  ) => Promise<IResult<void, RequestError>>;
  /** Checks the roles of a new invitation and returns their ids. */
  readonly checkInvitationRoles: (
    context: RequestContext,
    input: InvitationRolesInput,
  ) => Promise<IResult<string[], RequestError>>;
  /** Gives the roles of an accepted invitation to the new user. */
  readonly giveInvitedRoles: (
    context: RequestContext,
    input: InvitedRolesInput,
  ) => Promise<IResult<void, RequestError>>;
  /** Refuses new members of a team that confers access the caller does not hold. */
  readonly assertTeamAccessHeld: (
    context: RequestContext,
    input: TeamAccessInput,
  ) => Promise<IResult<void, RequestError>>;
  /** Creates the built-in roles of a new tenant. */
  readonly createBuiltInRoles: (
    context: ApplicationContext,
    input: CreateBuiltInRolesInput,
  ) => Promise<IResult<BuiltInRoles, RequestError>>;
  /** Deletes the relationships of a tenant that is deleted for good. */
  readonly deleteTenantRelationships: (
    context: ApplicationContext,
    input: TenantRelationshipsInput,
  ) => Promise<IResult<void, RequestError>>;
  /** Deletes what a product granted in a tenant whose data of the product is deleted. */
  readonly deleteProductAccess: (
    context: ApplicationContext,
    input: ProductAccessInput,
  ) => Promise<IResult<void, RequestError>>;
  /** Deletes what a customer service granted in its tenant when it is deleted. */
  readonly deleteCustomerServiceAccess: (
    context: RequestContext,
    input: CustomerServiceAccessInput,
  ) => Promise<void>;
  /** Takes people-only permissions from the service accounts and teams they were given to before. */
  readonly dropNonPersonAssignments: (context: ApplicationContext, input: TransactionInput) => Promise<void>;
}
