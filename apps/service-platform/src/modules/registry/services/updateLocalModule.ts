import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { UpdateLocalModuleInput } from "../interfaces/UpdateLocalModuleInput.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { lockLocalModule } from "../repositories/lockLocalModule.ts";
import { updateLocalModuleRow } from "../repositories/updateLocalModuleRow.ts";
import { assertLocalModuleUrl } from "./assertLocalModuleUrl.ts";
import { localModuleUserOf } from "./localModuleUserOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes the address or switches a local module of the signed-in user on or
 * off (the slug never changes). Needs `platform.develop_modules` (else
 * `403`); a missing module, or one of another user, is `404`, an address
 * that cannot be used `422`, a stale `If-Match` `412`.
 */
export async function updateLocalModule(
  context: RequestContext,
  input: UpdateLocalModuleInput,
): Promise<LocalModule> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const { attributes } = input.document.data;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.localModuleId });
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.develop_modules" }));
  const userId = localModuleUserOf(context);
  assertLocalModuleUrl(attributes.url);
  const updated = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockLocalModule(transaction, { userId, localModuleId: input.localModuleId });
      if (current === undefined) return undefined;
      assertIfMatch({ ifMatch: input.ifMatch, currentEtag: computeEtag(toLocalModuleResource(current)) });
      const url = attributes.url !== undefined && attributes.url !== current.url ? attributes.url : undefined;
      const enabled =
        attributes.enabled !== undefined && attributes.enabled !== current.enabled
          ? attributes.enabled
          : undefined;
      if (url === undefined && enabled === undefined) return current;
      return updateLocalModuleRow(transaction, {
        userId,
        localModuleId: current.id,
        changes: {
          ...(url === undefined ? {} : { url }),
          ...(enabled === undefined ? {} : { enabled }),
        },
      });
    },
  });
  if (updated === undefined) throw toHttpError(notFoundError("The local module"));
  return updated;
}
