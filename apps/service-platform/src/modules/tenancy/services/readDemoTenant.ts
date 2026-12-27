import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantId } from "../../../interfaces/ITenantId.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { withUnconfirmedServices } from "./withUnconfirmedServices.ts";

/**
 * Reads one demo for the service that manages the demos; every other tenant
 * is `404`, exactly like an unknown id.
 *
 * @param context - The request context.
 * @param input - The tenant.
 * @returns The demo, or the `404`.
 */
export async function readDemoTenant(
  context: IRequestContext,
  input: ITenantId,
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = await findTenantById(input);
  if (tenant?.isDemo !== true) return err({ code: "not_found", detail: "The tenant does not exist." });
  return ok(await withUnconfirmedServices(context, tenant));
}
