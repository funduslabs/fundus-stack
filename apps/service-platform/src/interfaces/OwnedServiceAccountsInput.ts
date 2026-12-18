import type { IActor } from "@fundusstack/core";

/**
 * The service accounts of a deactivated owner that are suspended.
 */
export interface OwnedServiceAccountsInput {
  /** The owner's tenant. */
  readonly tenantId: string;
  /** Id of the deactivated user. */
  readonly ownerId: string;
  /** Who deactivated the owner; the actor of the suspensions. */
  readonly actor: IActor;
  /** When the owner was deactivated; accounts changed later stay. */
  readonly deactivatedAt: Date;
}
