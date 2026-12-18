/**
 * One claim of a message: the message and the attempt it counted.
 */
export interface IClaimReference {
  /** Tenant of the message. */
  readonly tenantId: string;
  /** Id of the message. */
  readonly id: string;
  /** `attempts` after the claim; a later claim raises it. */
  readonly attempts: number;
}
