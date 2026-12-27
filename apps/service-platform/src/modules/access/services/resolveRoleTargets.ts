import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import type { IAssignmentTarget } from "../interfaces/IAssignmentTarget.ts";
import type { IConferringTargets } from "../interfaces/IConferringTargets.ts";
import type { IResolveTargets } from "../interfaces/IResolveTargets.ts";
import { builtInRoleError } from "./builtInRoleError.ts";
import { validationError } from "./validationError.ts";

/**
 * Resolves the entries of a role linkage document
 * (`resolveAssignmentTargets`): each must name a role of the organization
 * (`422`, or left out when taking away), and the built-in `member` cannot
 * be given or taken, since every active user holds it (`409` `built_in_role`).
 *
 * @param context - The request.
 * @param input - The transaction and how to treat unknown entries.
 * @param entries - The entries, with their pointers.
 * @returns The known roles with what they confer, or the refusal of the first entry.
 */
export async function resolveRoleTargets(
  context: IRequestContext,
  input: IResolveTargets,
  entries: readonly IAssignmentTarget[],
): Promise<IResult<IConferringTargets, IRequestError>> {
  const rows = await findRoleRows(input.transaction, { roleIds: entries.map((entry) => entry.id) });
  const loaded = await loadRoles(context, { transaction: input.transaction, rows });
  if (!loaded.isOk) return loaded;
  const roles = new Map<string, IRole>(loaded.value.map((role) => [role.id, role]));
  for (const entry of entries) {
    const refusal = refusalOf(input, entry, roles.get(entry.id));
    if (refusal !== undefined) return err(refusal);
  }
  const targets = entries.filter((entry) => roles.has(entry.id));
  const targetRoles = targets.flatMap((target) => roles.get(target.id) ?? []);
  return ok({
    targets,
    conferred: {
      permissionIds: [...new Set(targetRoles.flatMap((role) => role.permissionIds))],
      isOwner: targetRoles.some((role) => role.builtIn === "owner"),
    },
  });
}

/** Why an entry naming a role (`undefined` when unknown) cannot be given or taken, or `undefined`. */
function refusalOf(
  input: IResolveTargets,
  entry: IAssignmentTarget,
  role: IRole | undefined,
): IRequestError | undefined {
  if (role?.builtIn === "member")
    return builtInRoleError("Every active user holds the member role.", entry.pointer);
  if (role === undefined && input.unknown === "refuse")
    return validationError("The role does not exist.", entry.pointer);
  return undefined;
}
