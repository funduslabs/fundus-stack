import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { hasResourcePermission } from "../../../services/hasResourcePermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IReadPermittedFolderArgs } from "../interfaces/IReadPermittedFolderArgs.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { findSecretFolderById } from "../repositories/findSecretFolderById.ts";

/**
 * Reads a folder and checks the caller's permission on it.
 *
 * @param context - The context of the request.
 * @param input - The id of the folder and the permission.
 * @returns The folder, `404` when the tenant has none with this id, or `403` without the permission.
 */
export async function readPermittedFolder(
  context: IRequestContext,
  input: IReadPermittedFolderArgs,
): Promise<IResult<ISecretFolder, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const folder = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findSecretFolderById(transaction, input),
  });
  if (folder === undefined) return err(notFoundError("The folder"));
  const permitted = await hasResourcePermission(context, {
    resource: { type: "secrets/folder", id: folder.id },
    permission: input.permission,
  });
  if (!permitted.isOk) return permitted;
  return permitted.value ? ok(folder) : err(permissionMissingError());
}
