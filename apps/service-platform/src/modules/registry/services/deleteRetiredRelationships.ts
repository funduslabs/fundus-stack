import { deleteRelationships, readSchema } from "@fundusstack/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * SpiceDB names of platform permissions that are gone: `platform_manage_licenses`,
 * since licenses are gone: products are enabled per tenant.
 */
const RETIRED_PERMISSIONS = ["platform_manage_licenses"] as const;

/**
 * Deletes the relationships of retired platform permissions and of the
 * relations `licensed_<namespace>`, which `enabled_<namespace>` replaced
 * (`syncEnabledProducts` writes those again at the start), given
 * directly (`tenant#assigned_<permission>`) or contained in a role
 * (`role#<permission>`). SpiceDB refuses a schema without a relation
 * that relationships still use, so this runs before the schema is written.
 * Only relations the stored schema still has are deleted: SpiceDB refuses
 * a filter on an unknown relation, and a new installation has no schema.
 */
export async function deleteRetiredRelationships(context: ApplicationContext): Promise<void> {
  const schema = await readSchema(context);
  const stored = schema.isOk ? schema.value : "";
  for (const [, relation] of stored.matchAll(/relation (licensed_\w+):/g)) {
    unwrapSpiceDb(
      await deleteRelationships(context, { filter: { resourceType: "tenant", relation: relation ?? "" } }),
    );
  }
  for (const permission of RETIRED_PERMISSIONS) {
    if (stored.includes(`relation assigned_${permission}:`)) {
      unwrapSpiceDb(
        await deleteRelationships(context, {
          filter: { resourceType: "tenant", relation: `assigned_${permission}` },
        }),
      );
    }
    if (stored.includes(`relation ${permission}:`)) {
      unwrapSpiceDb(
        await deleteRelationships(context, { filter: { resourceType: "role", relation: permission } }),
      );
    }
  }
}
