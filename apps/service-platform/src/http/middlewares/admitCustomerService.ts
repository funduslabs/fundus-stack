import { FundusError } from "@fundusstack/core";
import { lookupCustomerServices, mintProductJwt } from "../../modules/registry/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../shared/requestTenantOf.ts";

/**
 * The admission of a call to a customer service (`/api/x-<name>/…`) of the
 * tenant of the host: `404` unless the tenant registered an active service
 * of that slug, exactly like a product that does not exist, so a service
 * of another tenant is never found. Otherwise the answer names the service's
 * address (`base`), the path below it with the query, the JWT with `aud`
 * its slug (policy § 9.6 (2), (3)), the tenant (`tenantId`) whose client
 * certificate the gateway presents, and the authority of the service's
 * server certificate (`certificateAuthority`), the only one it trusts.
 */
export async function admitCustomerService(
  caller: RequestContext,
  input: { readonly slug: string; readonly path: string },
): Promise<Response> {
  const service = (await lookupCustomerServices(caller)).find((candidate) => candidate.slug === input.slug);
  if (service?.status !== "active") {
    throw new FundusError("not_found", `No product is called ${input.slug}.`, { status: 404 });
  }
  const token = await mintProductJwt(caller, { product: input.slug });
  return Response.json({
    base: service.url,
    path: input.path,
    token,
    tenantId: requestTenantOf(caller).id,
    certificateAuthority: service.certificateAuthority,
  });
}
