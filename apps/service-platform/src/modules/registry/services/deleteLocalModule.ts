import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteLocalModuleInput } from "../interfaces/DeleteLocalModuleInput.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { deleteLocalModuleRow } from "../repositories/deleteLocalModuleRow.ts";
import { lockLocalModule } from "../repositories/lockLocalModule.ts";
import { localModuleUserOf } from "./localModuleUserOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Removes a local module of the signed-in user. Needs
 * `platform.develop_modules` (else `403`); a missing module, or one of
 * another user, is `404`, a stale `If-Match` `412`.
 */
export async function deleteLocalModule(
  context: RequestContext,
  input: DeleteLocalModuleInput,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.develop_modules" }));
  const userId = localModuleUserOf(context);
  const deleted = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockLocalModule(transaction, { userId, localModuleId: input.localModuleId });
      if (current === undefined) return false;
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toLocalModuleResource(current)) });
      await deleteLocalModuleRow(transaction, { userId, localModuleId: current.id });
      return true;
    },
  });
  if (!deleted) throw toHttpError(notFoundError("The local module"));
}
