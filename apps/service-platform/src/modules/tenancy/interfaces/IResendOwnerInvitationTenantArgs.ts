import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
/**
 * The tenant whose owner invitation an operator sends again.
 */
export interface IResendOwnerInvitationTenantArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
}
