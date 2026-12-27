import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantId } from "../../../interfaces/ITenantId.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { withUnconfirmedServices } from "./withUnconfirmedServices.ts";

/**
 * Reads one tenant; an unknown id is `404`.
 *
 * @param context - The request context.
 * @param input - The tenant.
 * @returns The tenant as operators see it, or the `404` of an unknown id.
 */
export async function readTenant(
  context: IRequestContext,
  input: ITenantId,
): Promise<IResult<ITenant, IRequestError>> {
  const tenant = await findTenantById(input);
  if (tenant === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  return ok(await withUnconfirmedServices(context, tenant));
}
