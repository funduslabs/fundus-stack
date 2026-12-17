import { deleteRelationships, readSchema, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { peopleOnlyPermissionIds } from "../../../shared/authorization/peopleOnlyPermissionIds.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/** The subjects a people-only relation no longer accepts. */
const NON_PERSON_SUBJECTS = [
  { type: "service_account" },
  { type: "team", relation: "member" },
  { type: "team", relation: "all_members" },
] as const;

/**
 * Deletes, before a schema is written in which a permission of the
 * products became people-only, the relationships its narrower relations
 * no longer accept: `role#<permission>@service_account:*` and the
 * permission given directly to a service account or a team
 * (`tenant#assigned_<permission>`). SpiceDB refuses a schema while
 * relationships use a subject type it no longer allows. Only relations
 * the stored schema still lets such subjects fill are touched; the rows
 * of the direct assignments go at the next start
 * (`dropNonPersonAssignments` of access).
 */
export async function deleteNonPersonGrants(
  context: ApplicationContext,
  products: readonly RegisteredProduct[],
): Promise<void> {
  const known = products.filter((product) => product.manifest !== undefined);
  const peopleOnly = peopleOnlyPermissionIds({ registry: { products: known } });
  if (peopleOnly.length === 0) return;
  const schema = await readSchema(context);
  const stored = schema.isOk ? schema.value : "";
  for (const permission of peopleOnly) {
    const name = spiceDbPermissionNameOf(permission);
    for (const [resourceType, relation] of [
      ["role", name],
      ["tenant", `assigned_${name}`],
    ] as const) {
      const types = stored.match(new RegExp(`relation ${relation}: ([^\\n]*)`, "u"))?.[1] ?? "";
      for (const subject of NON_PERSON_SUBJECTS) {
        const subjectType = "relation" in subject ? `${subject.type}#${subject.relation}` : subject.type;
        if (!types.split(" | ").some((type) => type === subjectType || type === `${subjectType}:*`)) continue;
        unwrapSpiceDb(await deleteRelationships(context, { filter: { resourceType, relation, subject } }));
      }
    }
  }
}
