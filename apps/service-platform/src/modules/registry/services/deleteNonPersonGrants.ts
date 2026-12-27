import { deleteRelationships, readSchema, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";
import type { INonPersonSubject } from "../interfaces/INonPersonSubject.ts";

/** The subjects a people-only relation no longer accepts. */
const NON_PERSON_SUBJECTS: readonly INonPersonSubject[] = [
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
 *
 * @param products - The products whose schema is to be written.
 * @returns Nothing, or a `500` with SpiceDB's error as the cause.
 */
export async function deleteNonPersonGrants(
  products: readonly IRegisteredProduct[],
): Promise<IResult<void, IRequestError>> {
  const known = products.filter((product) => product.manifest !== undefined);
  const peopleOnly = peopleOnlyPermissionIds({ products: known });
  if (peopleOnly.length === 0) return ok(undefined);
  const schema = await readSchema(useSpiceDb());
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
    const deleted = await deleteRelationships(useSpiceDb(), { filter });
    if (!deleted.isOk) return err(spiceDbFailure(deleted.error));
  }
  return ok(undefined);
}

/** Whether the stored schema still lets the subject fill the relation. */
function acceptsSubject(stored: string, relation: string, subject: INonPersonSubject): boolean {
  const types = stored.match(new RegExp(`relation ${relation}: ([^\\n]*)`, "u"))?.[1] ?? "";
  const subjectType = "relation" in subject ? `${subject.type}#${subject.relation}` : subject.type;
  return types.split(" | ").some((type) => type === subjectType || type === `${subjectType}:*`);
}
