import { deleteRelationships, type IRelationshipDeletion, readSchema } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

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
 *
 * @returns Nothing, or a `500` with SpiceDB's error as the cause.
 */
export async function deleteRetiredRelationships(): Promise<IResult<void, IRequestError>> {
  const schema = await readSchema(useSpiceDb());
  const stored = schema.isOk ? schema.value : "";
  const filters: IRelationshipDeletion["filter"][] = [
    ...[...stored.matchAll(/relation (licensed_\w+):/g)].map(([, relation]) => ({
      resourceType: "tenant",
      relation: relation ?? "",
    })),
    ...RETIRED_PERMISSIONS.flatMap((permission) => [
      ...(stored.includes(`relation assigned_${permission}:`)
        ? [{ resourceType: "tenant", relation: `assigned_${permission}` }]
        : []),
      ...(stored.includes(`relation ${permission}:`) ? [{ resourceType: "role", relation: permission }] : []),
    ]),
  ];
  for (const filter of filters) {
    const deleted = await deleteRelationships(useSpiceDb(), { filter });
    if (!deleted.isOk) return err(spiceDbFailure(deleted.error));
  }
  return ok(undefined);
}
