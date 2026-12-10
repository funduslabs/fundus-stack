import { deleteRelationships, readSchema } from "@funduslabs/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";

/**
 * SpiceDB names of platform permissions that are gone: `platform_manage_licenses`,
 * since only operators manage licenses.
 */
const RETIRED_PERMISSIONS = ["platform_manage_licenses"] as const;

/**
 * Deletes the relationships of retired platform permissions, given
 * directly (`tenant#assigned_<permission>`) or contained in a role
 * (`role#<permission>`). SpiceDB refuses a schema without a relation
 * that relationships still use, so this runs before the schema is written.
 * Only relations the stored schema still has are deleted: SpiceDB refuses
 * a filter on an unknown relation, and a new installation has no schema.
 */
export async function deleteRetiredRelationships(context: ApplicationContext): Promise<void> {
  const stored = await readSchema(context).catch(() => "");
  for (const permission of RETIRED_PERMISSIONS) {
    if (stored.includes(`relation assigned_${permission}:`)) {
      await deleteRelationships(context, {
        filter: { resourceType: "tenant", relation: `assigned_${permission}` },
      });
    }
    if (stored.includes(`relation ${permission}:`)) {
      await deleteRelationships(context, { filter: { resourceType: "role", relation: permission } });
    }
  }
}
