import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteLocalModuleArgs } from "../interfaces/IDeleteLocalModuleArgs.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { deleteLocalModuleRow } from "../repositories/deleteLocalModuleRow.ts";
import { lockLocalModule } from "../repositories/lockLocalModule.ts";
import { localModuleOwnerOf } from "./localModuleOwnerOf.ts";

/**
 * Removes a local module of the signed-in user. Needs
 * `platform.develop_modules` (else `403`); a missing module, or one of
 * another user, is `404`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The module and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteLocalModule(
  context: IRequestContext,
  input: IDeleteLocalModuleArgs,
): Promise<IResult<void, IRequestError>> {
  const owner = await localModuleOwnerOf(context);
  if (!owner.isOk) return owner;
  const { tenantId, userId } = owner.value;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockLocalModule(transaction, { userId, localModuleId: input.localModuleId });
      if (current === undefined) return err(notFoundError("The local module"));
      const currentEtag = computeEtag(toLocalModuleResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteLocalModuleRow(transaction, { userId, localModuleId: current.id });
      return ok(undefined);
    },
  });
}
