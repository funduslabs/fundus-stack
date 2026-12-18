import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { effectivePermissionIdsOf } from "../../../services/effectivePermissionIdsOf.ts";
import { listSubjectAssignments } from "../../../services/listSubjectAssignments.ts";
import type { AccessLinkage } from "../interfaces/AccessLinkage.ts";
import type { AccessLinkageInput } from "../interfaces/AccessLinkageInput.ts";

/**
 * The `roles`, `permissions` and `effectivePermissions` linkage of one
 * subject that `include` asks for: direct assignments from the database,
 * effective permissions from SpiceDB.
 *
 * @param context - The context of the request.
 * @param input - The transaction, the subject and the requested relationships.
 * @returns The linkage with the ids it names, or why it cannot be read.
 */
export async function accessLinkageOf(
  context: RequestContext,
  input: AccessLinkageInput,
): Promise<IResult<AccessLinkage, IRequestError>> {
  const { transaction, subject, wanted } = input;
  const linkage: Record<string, unknown> = {};
  const roleIds: string[] = [];
  const permissionIds: string[] = [];
  for (const kind of ["role", "permission"] as const) {
    const name = kind === "role" ? "roles" : "permissions";
    if (!wanted.has(name)) continue;
    const ids = (await listSubjectAssignments(context, { transaction, subject, kind })).map(
      (assignment) => assignment.targetId,
    );
    linkage[name] = { data: ids.map((id) => ({ type: name, id })) };
    (kind === "role" ? roleIds : permissionIds).push(...ids);
  }
  if (!wanted.has("effectivePermissions")) return ok({ linkage, roleIds, permissionIds });
  const effective = await effectivePermissionIdsOf(context, { subject, transaction });
  if (!effective.isOk) return effective;
  linkage["effectivePermissions"] = { data: effective.value.map((id) => ({ type: "permissions", id })) };
  return ok({ linkage, roleIds, permissionIds: [...permissionIds, ...effective.value] });
}
