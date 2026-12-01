import type { SchemaFragment } from "./SchemaFragment.ts";
import type { SchemaPermission } from "./SchemaPermission.ts";

/**
 * What `composeSchema` composes the SpiceDB schema from.
 */
export interface SchemaInput {
  /**
   * The permission catalogue: the platform's permissions and those of the
   * products. The base schema refers to `platform.view_directory`,
   * `platform.manage_users`, `platform.manage_service_accounts`,
   * `platform.manage_teams` and `platform.create_personal_access_token`.
   */
  readonly permissions: readonly SchemaPermission[];
  /** The products whose permissions and fragments the schema contains. */
  readonly products: readonly SchemaFragment[];
}
