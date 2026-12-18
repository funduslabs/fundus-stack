import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AssignmentTarget } from "../interfaces/AssignmentTarget.ts";
import type { ResolvedTargets } from "../interfaces/ResolvedTargets.ts";
import type { ResolveTargetsInput } from "../interfaces/ResolveTargetsInput.ts";
import type { Role } from "../../../interfaces/Role.ts";
import { findRoleRows } from "../../../repositories/findRoleRows.ts";
import { assertProductsEnabled } from "./assertProductsEnabled.ts";
import { builtInRoleError } from "./builtInRoleError.ts";
import { loadRoles } from "../../../services/loadRoles.ts";
import { ownerRoleIdOf } from "../../../services/ownerRoleIdOf.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import { peopleOnlyPermissionError } from "./peopleOnlyPermissionError.ts";
import { validationError } from "./validationError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Resolves the entries of a role or permission linkage document: each must
 * name a role of the organization or a permission of its catalogue (`422`
 * with the entry's pointer, or left out when taking away),
 * `meta.includeSubteams` is for teams only (`422`), and the built-in
 * `member` cannot be given or taken, since every active user holds it
 * (`409` `built_in_role`). Product permissions are given only with a
 * product being enabled for the organization (`409` `product_not_enabled`),
 * and a people-only one only to a user (`422` `people_only_permission`). Returns the targets with what they confer.
 */
export async function resolveAssignmentTargets(
  context: RequestContext,
  input: ResolveTargetsInput,
): Promise<ResolvedTargets> {
  const entries = input.entries.map((entry, index): AssignmentTarget => {
    const pointer = `${input.pointer}/${index}`;
    const includeSubteams = entry.meta?.includeSubteams ?? false;
    if (includeSubteams && input.subject.type !== "team") {
      throw validationError("includeSubteams is for teams only.", `${pointer}/meta/includeSubteams`);
    }
    return { id: entry.id, includeSubteams, pointer };
  });
  const ownerRoleId = orThrowHttpError(await ownerRoleIdOf(context, input));
  if (input.kind === "permission") {
    const catalogue = orThrowHttpError(
      await tenantCatalogPermissions(context, { transaction: input.transaction }),
    );
    const known = new Map(catalogue.map((permission) => [permission.id, permission]));
    const targets = entries.filter((entry) => {
      const permission = known.get(entry.id);
      if (permission === undefined) {
        if (input.unknown === "refuse")
          throw validationError("The permission does not exist.", entry.pointer);
        return false;
      }
      if (input.unknown === "refuse" && permission.isPeopleOnly === true && input.subject.type !== "user") {
        throw peopleOnlyPermissionError(entry.id, entry.pointer);
      }
      return true;
    });
    if (input.unknown === "refuse")
      await assertProductsEnabled(
        context,
        targets.map((target) => target.id),
      );
    return {
      targets,
      conferred: { permissionIds: targets.map((target) => target.id), owner: false },
      ownerRoleId,
    };
  }
  const rows = await findRoleRows(input.transaction, { roleIds: entries.map((entry) => entry.id) });
  const roles = new Map<string, Role>(
    orThrowHttpError(await loadRoles(context, { transaction: input.transaction, rows })).map((role) => [
      role.id,
      role,
    ]),
  );
  const targets = entries.filter((entry) => {
    const role = roles.get(entry.id);
    if (role?.builtIn === "member") {
      throw builtInRoleError("Every active user holds the member role.", entry.pointer);
    }
    if (role !== undefined) return true;
    if (input.unknown === "refuse") throw validationError("The role does not exist.", entry.pointer);
    return false;
  });
  const targetRoles = targets.flatMap((target) => roles.get(target.id) ?? []);
  return {
    targets,
    conferred: {
      permissionIds: [...new Set(targetRoles.flatMap((role) => role.permissionIds))],
      owner: targetRoles.some((role) => role.builtIn === "owner"),
    },
    ownerRoleId,
  };
}
