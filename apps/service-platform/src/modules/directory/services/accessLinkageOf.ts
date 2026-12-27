import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { effectivePermissionIdsOf } from "../../../services/effectivePermissionIdsOf.ts";
import { listSubjectAssignments } from "../../../services/listSubjectAssignments.ts";
import type { IAccessLinkage } from "../interfaces/IAccessLinkage.ts";
import type { IAccessLinkageOfArgs } from "../interfaces/IAccessLinkageOfArgs.ts";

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
  context: IRequestContext,
  input: IAccessLinkageOfArgs,
): Promise<IResult<IAccessLinkage, IRequestError>> {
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
