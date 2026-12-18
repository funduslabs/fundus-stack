import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { effectivePermissionIdsOf } from "../../../services/effectivePermissionIdsOf.ts";
import { listSubjectAssignments } from "../../../services/listSubjectAssignments.ts";
import type { AccessLinkage } from "../interfaces/AccessLinkage.ts";
import type { AccessLinkageInput } from "../interfaces/AccessLinkageInput.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The `roles`, `permissions` and `effectivePermissions` linkage of one
 * subject that `include` asks for: direct assignments from the database,
 * effective permissions from SpiceDB.
 */
export async function accessLinkageOf(
  context: RequestContext,
  input: AccessLinkageInput,
): Promise<AccessLinkage> {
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
  if (wanted.has("effectivePermissions")) {
    const ids = orThrowHttpError(await effectivePermissionIdsOf(context, { subject, transaction }));
    linkage["effectivePermissions"] = { data: ids.map((id) => ({ type: "permissions", id })) };
    permissionIds.push(...ids);
  }
  return { linkage, roleIds, permissionIds };
}
