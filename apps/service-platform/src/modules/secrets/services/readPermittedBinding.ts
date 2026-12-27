import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IReadPermittedBindingArgs } from "../interfaces/IReadPermittedBindingArgs.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import { findSecretBindingById } from "../repositories/findSecretBindingById.ts";

/**
 * Reads a binding and checks the caller's permission on it.
 *
 * @param context - The context of the request.
 * @param input - The id of the binding and the permission.
 * @returns The binding, `404` when the tenant has none with this id, or `403` without the permission.
 */
export async function readPermittedBinding(
  context: IRequestContext,
  input: IReadPermittedBindingArgs,
): Promise<IResult<ISecretBinding, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const binding = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findSecretBindingById(transaction, input),
  });
  if (binding === undefined) return err(notFoundError("The binding"));
  const permitted = await hasResourcePermission(context, {
    resource: { type: "secrets/binding", id: binding.id },
    permission: input.permission,
  });
  if (!permitted.isOk) return permitted;
  return permitted.value ? ok(binding) : err(permissionMissingError());
}
