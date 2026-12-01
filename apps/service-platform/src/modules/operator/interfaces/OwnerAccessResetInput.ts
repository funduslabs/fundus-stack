/**
 * What an operator's break-glass reset of a tenant owner's access names.
 */
export interface OwnerAccessResetInput {
  /** The tenant, `ten_…`. */
  readonly tenantId: string;
  /** Address of the owner, or of the new owner to invite. */
  readonly email: string;
  /** Why the operator resets the access; kept in the event. */
  readonly reason: string;
}
