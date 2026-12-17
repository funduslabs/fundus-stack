import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";

/**
 * Service accounts whose related resources `include` asks for.
 */
export interface ServiceAccountIncludesInput {
  /** The service accounts of the document. */
  readonly serviceAccounts: readonly ServiceAccount[];
  /** Requested relationships: `owner`, `teams`, `roles`, `permissions`, `effectivePermissions`. */
  readonly include: readonly string[];
}
