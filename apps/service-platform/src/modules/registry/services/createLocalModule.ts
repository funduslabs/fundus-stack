import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateLocalModuleInput } from "../interfaces/CreateLocalModuleInput.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import { insertLocalModule } from "../repositories/insertLocalModule.ts";
import { assertLocalModuleUrl } from "./assertLocalModuleUrl.ts";
import { localModuleSlugTakenError } from "./localModuleSlugTakenError.ts";
import { localModuleUserOf } from "./localModuleUserOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Enters a local module for the signed-in user. Needs
 * `platform.develop_modules` (else `403`); an address that is not `localhost`
 * or `127.0.0.1` with a port is `422`, a slug the user already has `409`
 * `local_module_slug_taken`. A local module is personal development state
 * and reports no event.
 */
export async function createLocalModule(
  context: RequestContext,
  input: CreateLocalModuleInput,
): Promise<LocalModule> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.develop_modules" }));
  const userId = localModuleUserOf(context);
  assertLocalModuleUrl(input.url);
  const created = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      insertLocalModule(transaction, {
        id: createUuidV7(),
        userId,
        slug: input.slug,
        url: input.url,
        enabled: input.enabled ?? true,
      }),
  });
  if (created === undefined) throw localModuleSlugTakenError();
  return created;
}
