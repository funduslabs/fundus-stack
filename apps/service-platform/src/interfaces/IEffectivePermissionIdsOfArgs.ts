import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import type { ITenantCatalogPermissionsArgs } from "./ITenantCatalogPermissionsArgs.ts";

/**
 * Asks which permissions of the tenant's catalogue a subject holds.
 */
export interface IEffectivePermissionIdsOfArgs extends ITenantCatalogPermissionsArgs {
  /** The user, team or service account. */
  readonly subject: ISubjectReference;
}
