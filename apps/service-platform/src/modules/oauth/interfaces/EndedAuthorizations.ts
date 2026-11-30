import type { Consent } from "./Consent.ts";

/**
 * What ending authorizations removed.
 */
export interface EndedAuthorizations {
  /** The deleted consents. */
  readonly consents: readonly Consent[];
  /** The revoked grants. */
  readonly grantIds: readonly string[];
}
