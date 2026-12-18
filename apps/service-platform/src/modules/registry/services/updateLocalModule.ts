import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { LocalModuleChanges } from "../interfaces/LocalModuleChanges.ts";
import type { UpdateLocalModuleInput } from "../interfaces/UpdateLocalModuleInput.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { lockLocalModule } from "../repositories/lockLocalModule.ts";
import { updateLocalModuleRow } from "../repositories/updateLocalModuleRow.ts";
import { assertLocalModuleUrl } from "./assertLocalModuleUrl.ts";
import { localModuleOwnerOf } from "./localModuleOwnerOf.ts";

/**
 * Changes the address or switches a local module of the signed-in user on or
 * off (the slug never changes). Needs `platform.develop_modules` (else
 * `403`); a missing module, or one of another user, is `404`, an address
 * that cannot be used `422`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The module, the update document and `If-Match`.
 * @returns The module as stored, or why the change was refused.
 */
export async function updateLocalModule(
  context: RequestContext,
  input: UpdateLocalModuleInput,
): Promise<IResult<LocalModule, IRequestError>> {
  const { id, attributes } = input.document.data;
  const document = checkDocumentId({ documentId: id, resourceId: input.localModuleId });
  if (!document.isOk) return document;
  const owner = await localModuleOwnerOf(context);
  if (!owner.isOk) return owner;
  const url = assertLocalModuleUrl(attributes.url);
  if (!url.isOk) return url;
  const { tenantId, userId } = owner.value;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockLocalModule(transaction, { userId, localModuleId: input.localModuleId });
      if (current === undefined) return err(notFoundError("The local module"));
      const currentEtag = computeEtag(toLocalModuleResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      const changes = localModuleChangesOf(current, attributes);
      if (Object.keys(changes).length === 0) return ok(current);
      return updateLocalModuleRow(transaction, { userId, localModuleId: current.id, changes });
    },
  });
}

/** The attributes of the document that differ from the stored module. */
function localModuleChangesOf(
  current: LocalModule,
  attributes: UpdateLocalModuleInput["document"]["data"]["attributes"],
): LocalModuleChanges {
  return {
    ...(attributes.url === undefined || attributes.url === current.url ? {} : { url: attributes.url }),
    ...(attributes.enabled === undefined || attributes.enabled === current.enabled
      ? {}
      : { enabled: attributes.enabled }),
  };
}
