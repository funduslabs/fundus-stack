import type { IConsent } from "./IConsent.ts";

/**
 * What ending authorizations removed.
 */
export interface IEndedAuthorizations {
  /** The deleted consents. */
  readonly consents: readonly IConsent[];
  /** The revoked grants. */
  readonly grantIds: readonly string[];
}
