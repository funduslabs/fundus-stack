import { deleteRelationships, readSchema, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";

/** The subjects a people-only relation no longer accepts. */
const NON_PERSON_SUBJECTS = [
  { type: "service_account" },
  { type: "team", relation: "member" },
  { type: "team", relation: "all_members" },
] as const;

/** One subject a people-only relation no longer accepts. */
type NonPersonSubject = (typeof NON_PERSON_SUBJECTS)[number];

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
 *
 * @param context - The application context with SpiceDB.
 * @param products - The products whose schema is to be written.
 * @returns Nothing, or a `500` with SpiceDB's error as the cause.
 */
export async function deleteNonPersonGrants(
  context: ApplicationContext,
  products: readonly RegisteredProduct[],
): Promise<IResult<void, RequestError>> {
  const known = products.filter((product) => product.manifest !== undefined);
  const peopleOnly = peopleOnlyPermissionIds({ registry: { products: known } });
  if (peopleOnly.length === 0) return ok(undefined);
  const schema = await readSchema(context);
  const stored = schema.isOk ? schema.value : "";
  const filters = peopleOnly.flatMap((permission) => {
    const name = spiceDbPermissionNameOf(permission);
    return [
      ["role", name],
      ["tenant", `assigned_${name}`],
    ].flatMap(([resourceType = "", relation = ""]) =>
      NON_PERSON_SUBJECTS.filter((subject) => acceptsSubject(stored, relation, subject)).map((subject) => ({
        resourceType,
        relation,
        subject,
      })),
    );
  });
  for (const filter of filters) {
    const deleted = await deleteRelationships(context, { filter });
    if (!deleted.isOk) return err(spiceDbFailure(deleted.error));
  }
  return ok(undefined);
}

/** Whether the stored schema still lets the subject fill the relation. */
function acceptsSubject(stored: string, relation: string, subject: NonPersonSubject): boolean {
  const types = stored.match(new RegExp(`relation ${relation}: ([^\\n]*)`, "u"))?.[1] ?? "";
  const subjectType = "relation" in subject ? `${subject.type}#${subject.relation}` : subject.type;
  return types.split(" | ").some((type) => type === subjectType || type === `${subjectType}:*`);
}
