import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";

/**
 * Service accounts whose related resources `include` asks for.
 */
export interface IServiceAccountIncludesOfArgs {
  /** The service accounts of the document. */
  readonly serviceAccounts: readonly IServiceAccount[];
  /** Requested relationships: `owner`, `teams`, `roles`, `permissions`, `effectivePermissions`. */
  readonly include: readonly string[];
}
