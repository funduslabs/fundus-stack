/**
 * Whom a verified jwt-bearer assertion names.
 */
export interface IGrantAssertionSubject {
  /** The user the service wants to act for (`sub`). */
  readonly userId: string;
  /** The user's tenant (`tenantId`, or the tenant of the host). */
  readonly tenantId: string;
}
