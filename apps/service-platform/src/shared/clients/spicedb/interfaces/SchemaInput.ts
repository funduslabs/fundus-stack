import type { PermissionDefinition } from "../../../authorization/interfaces/PermissionDefinition.ts";
import type { SchemaFragment } from "./SchemaFragment.ts";

/**
 * What `composeSchema` composes the SpiceDB schema from.
 */
export interface SchemaInput {
  /** The permission catalogue: the platform's permissions and those of the products. */
  readonly permissions: readonly PermissionDefinition[];
  /** The products whose permissions and fragments the schema contains. */
  readonly products: readonly SchemaFragment[];
}
