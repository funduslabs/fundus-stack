import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IActor } from "@fundusstack/core";

/**
 * The tenant whose open owner invitation gets a new link, and who asks.
 */
export interface IReissueOwnerInvitationOfTenantArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The `actor` of the event. */
  readonly actor: IActor;
  /** The steps of directory, passed in by the route, command or plugin. */
  readonly directory: IDirectoryOperations;
}
