import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { TenantOwnerAccessResetInput } from "./TenantOwnerAccessResetInput.ts";

/**
 * What an operator's break-glass reset of a tenant owner's access names.
 */
export interface OwnerAccessResetInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Address of the owner, or of the new owner to invite. */
  readonly email: string;
  /** Why the operator resets the access; kept in the event. */
  readonly reason: string;
  /** identity's `resetUserCredentials`, passed in by the route. */
  readonly resetUserCredentials: TenantOwnerAccessResetInput["resetUserCredentials"];
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: DirectoryOperations;
}
