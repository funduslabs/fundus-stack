import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IReadPermittedSecretArgs } from "../interfaces/IReadPermittedSecretArgs.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import { findSecretById } from "../repositories/findSecretById.ts";

/**
 * Reads a secret, without its value, and checks the caller's permission on it.
 *
 * @param context - The context of the request.
 * @param input - The id of the secret and the permission.
 * @returns The secret, `404` when the tenant has none with this id, or `403` without the permission.
 */
export async function readPermittedSecret(
  context: IRequestContext,
  input: IReadPermittedSecretArgs,
): Promise<IResult<ISecret, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const secret = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findSecretById(transaction, input),
  });
  if (secret === undefined) return err(notFoundError("The secret"));
  const permitted = await hasResourcePermission(context, {
    resource: { type: "secrets/secret", id: secret.id },
    permission: input.permission,
  });
  if (!permitted.isOk) return permitted;
  return permitted.value ? ok(secret) : err(permissionMissingError());
}
