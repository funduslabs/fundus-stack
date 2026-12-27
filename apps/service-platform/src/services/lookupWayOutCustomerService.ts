import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import { listAllCustomerServiceRows } from "../repositories/listAllCustomerServiceRows.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IWayOutCustomerService } from "../interfaces/IWayOutCustomerService.ts";

/**
 * The customer service of a tenant that a call through the way out names,
 * for `service-gateway`: the origin it may call and the certificate
 * authority to trust for its server, whatever its status, as the platform
 * also fetches the manifest of a disabled one. It checks no permission; the
 * lookup middleware has authenticated the caller.
 *
 * @param context - The request context of the gateway.
 * @param input - The tenant of the caller and the slug of the service.
 * @returns Where the service is and its authority, or `not_found`.
 */
export async function lookupWayOutCustomerService(
  context: IRequestContext,
  input: { readonly tenantId: string; readonly slug: string },
): Promise<IResult<IWayOutCustomerService, IRequestError>> {
  const rows = await withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => listAllCustomerServiceRows(transaction),
  });
  const found = rows.find((row) => row.slug === input.slug);
  if (found === undefined) {
    return err({ code: "not_found", detail: "The tenant has no customer service of this slug." });
  }
  return ok({ url: found.url, certificateAuthority: found.certificateAuthority });
}
