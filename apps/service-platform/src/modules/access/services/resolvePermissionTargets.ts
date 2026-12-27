import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IPermissionDefinition } from "../../../interfaces/IPermissionDefinition.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { tenantCatalogPermissions } from "../../../services/tenantCatalogPermissions.ts";
import type { IAssignmentTarget } from "../interfaces/IAssignmentTarget.ts";
import type { IConferringTargets } from "../interfaces/IConferringTargets.ts";
import type { IResolveTargets } from "../interfaces/IResolveTargets.ts";
import { assertProductsEnabled } from "./assertProductsEnabled.ts";
import { peopleOnlyPermissionError } from "./peopleOnlyPermissionError.ts";
import { validationError } from "./validationError.ts";

/**
 * Resolves the entries of a permission linkage document
 * (`resolveAssignmentTargets`): each must name a permission of the
 * catalogue (`422`, or left out when taking away), a people-only one is
 * given only to a user (`422` `people_only_permission`) and a product's
 * only while the product is enabled (`409` `product_not_enabled`).
 *
 * @param context - The request.
 * @param input - The subject, the transaction and how to treat unknown entries.
 * @param entries - The entries, with their pointers.
 * @returns The known permissions with what they confer, or the refusal of the first entry.
 */
export async function resolvePermissionTargets(
  context: IRequestContext,
  input: IResolveTargets,
  entries: readonly IAssignmentTarget[],
): Promise<IResult<IConferringTargets, IRequestError>> {
  const catalogue = await tenantCatalogPermissions(context, { transaction: input.transaction });
  if (!catalogue.isOk) return catalogue;
  const known = new Map(catalogue.value.map((permission) => [permission.id, permission]));
  for (const entry of entries) {
    const refusal = refusalOf(input, entry, known.get(entry.id));
    if (refusal !== undefined) return err(refusal);
  }
  const targets = entries.filter((entry) => known.has(entry.id));
  const permissionIds = targets.map((target) => target.id);
  if (input.unknown === "refuse") {
    const enabled = await assertProductsEnabled(input.transaction, permissionIds);
    if (!enabled.isOk) return enabled;
  }
  return ok({ targets, conferred: { permissionIds, isOwner: false } });
}

/** Why an entry naming a permission (`undefined` when unknown) cannot be given, or `undefined`. */
function refusalOf(
  input: IResolveTargets,
  entry: IAssignmentTarget,
  permission: IPermissionDefinition | undefined,
): IRequestError | undefined {
  if (input.unknown !== "refuse") return undefined;
  if (permission === undefined) return validationError("The permission does not exist.", entry.pointer);
  if (permission.isPeopleOnly === true && input.subject.type !== "user") {
    return peopleOnlyPermissionError(entry.id, entry.pointer);
  }
  return undefined;
}
