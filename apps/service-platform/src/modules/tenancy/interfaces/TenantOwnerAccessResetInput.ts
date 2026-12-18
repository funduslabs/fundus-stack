import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { Actor, IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * A break-glass reset of a tenant owner's access, by an operator or a
 * server command.
 */
export interface TenantOwnerAccessResetInput {
  /** The tenant. */
  readonly tenant: Tenant;
  /** Address of the owner, or of the new owner to invite. */
  readonly email: string;
  /** `actor` of the events: the operator, or `system` for a server command. */
  readonly actor: Actor;
  /** Takes the owner back to signing in with an email code alone, inside the transaction, and returns the ids of the deleted authenticator apps; identity's `resetUserCredentials`. */
  readonly resetUserCredentials: (
    context: ApplicationContext,
    input: {
      readonly transaction: TenantTransaction;
      readonly userId: string;
      readonly reason: string;
      readonly actor: Actor;
    },
  ) => Promise<IResult<string[], RequestError>>;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: DirectoryOperations;
}
