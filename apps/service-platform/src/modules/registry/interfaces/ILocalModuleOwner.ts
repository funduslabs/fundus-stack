/**
 * The tenant and the signed-in user whose local modules a request reads or
 * writes (`localModuleOwnerOf`).
 */
export interface ILocalModuleOwner {
  /** The tenant of the request. */
  readonly tenantId: string;
  /** The signed-in user who owns the local modules. */
  readonly userId: string;
}
