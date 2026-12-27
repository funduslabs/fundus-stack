import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import { findLocalModule } from "../repositories/findLocalModule.ts";
import { localModuleOwnerOf } from "./localModuleOwnerOf.ts";

/**
 * One local module of the signed-in user. Needs `platform.develop_modules`
 * (else `403`); a missing module, or one of another user, is `404`.
 *
 * @param context - The request context.
 * @param localModuleId - The id of the module.
 * @returns The module, or why it cannot be read.
 */
export async function readLocalModule(
  context: IRequestContext,
  localModuleId: string,
): Promise<IResult<ILocalModule, IRequestError>> {
  const owner = await localModuleOwnerOf(context);
  if (!owner.isOk) return owner;
  const { tenantId, userId } = owner.value;
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<ILocalModule, IRequestError>> => {
      const localModule = await findLocalModule(transaction, { userId, localModuleId });
      return localModule === undefined ? err(notFoundError("The local module")) : ok(localModule);
    },
  });
}
