import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantIdInput } from "../../../interfaces/TenantIdInput.ts";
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
  context: RequestContext,
  input: TenantIdInput,
): Promise<IResult<Tenant, RequestError>> {
  const tenant = await findTenantById(context, input);
  if (tenant === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  return ok(await withUnconfirmedServices(context, tenant));
}
