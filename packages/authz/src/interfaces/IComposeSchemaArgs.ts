import type { ISchemaFragment } from "./ISchemaFragment.ts";
import type { ISchemaPermission } from "./ISchemaPermission.ts";

/**
 * What `composeSchema` composes the SpiceDB schema from.
 */
export interface IComposeSchemaArgs {
  /**
   * The permission catalogue: the platform's permissions and those of the
   * products. The base schema refers to `platform.view_directory`,
   * `platform.manage_users`, `platform.manage_service_accounts`,
   * `platform.manage_teams` and `platform.view_access`.
   */
  readonly permissions: readonly ISchemaPermission[];
  /** The products whose permissions and fragments the schema contains. */
  readonly products: readonly ISchemaFragment[];
}
