import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { INSTALLATION_KEY_OWNER } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { useDataKeys } from "../clients/useDataKeys.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { listTenantIds } from "../repositories/listTenantIds.ts";
import { useDatabase } from "../clients/useDatabase.ts";

/**
 * Wraps the data keys of the installation and of every tenant with the
 * current master key, after a rotation of it. No secret is encrypted again.
 *
 * @param context - The logger of the start.
 * @returns Nothing, or why a key could not be wrapped.
 */
export async function rewrapDataKeys(context: IWorkContext): Promise<IResult<void, IRequestError>> {
  const owners = [INSTALLATION_KEY_OWNER, ...(await listTenantIds(useDatabase()))];
  const rewrapped = await useDataKeys().rewrap(owners);
  if (!rewrapped.isOk) return err(rewrapped.error);
  if (rewrapped.value > 0) {
    context.logger.info("data keys wrapped with the current master key", { rewrapped: rewrapped.value });
  }
  return ok(undefined);
}
