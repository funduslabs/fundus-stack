import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
/**
 * The tenant whose owner invitation an operator sends again.
 */
export interface ResendOwnerInvitationInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: DirectoryOperations;
}
