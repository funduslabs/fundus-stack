import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ILocalModuleAttributes } from "../interfaces/ILocalModuleAttributes.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import { insertLocalModule } from "../repositories/insertLocalModule.ts";
import { assertLocalModuleUrl } from "./assertLocalModuleUrl.ts";
import { localModuleOwnerOf } from "./localModuleOwnerOf.ts";
import { localModuleSlugTakenError } from "./localModuleSlugTakenError.ts";

/**
 * Enters a local module for the signed-in user. Needs
 * `platform.develop_modules` (else `403`); an address that is not `localhost`
 * or `127.0.0.1` with a port is `422`, a slug the user already has `409`
 * `local_module_slug_taken`. A local module is personal development state
 * and reports no event.
 *
 * @param context - The request context.
 * @param input - The attributes of the new module.
 * @returns The module as stored, or why it was refused.
 */
export async function createLocalModule(
  context: IRequestContext,
  input: ILocalModuleAttributes,
): Promise<IResult<ILocalModule, IRequestError>> {
  const owner = await localModuleOwnerOf(context);
  if (!owner.isOk) return owner;
  const url = assertLocalModuleUrl(input.url);
  if (!url.isOk) return url;
  const { tenantId, userId } = owner.value;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const created = await insertLocalModule(transaction, {
        id: createUuidV7(),
        userId,
        slug: input.slug,
        url: input.url,
        isEnabled: input.isEnabled ?? true,
      });
      return created === undefined ? err(localModuleSlugTakenError()) : ok(created);
    },
  });
}
