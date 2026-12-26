import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { lookupCustomerServices } from "./lookupCustomerServices.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * The admission of a call to a customer service (`/api/x-<name>/…`) of the
 * tenant of the host: `404` unless the tenant registered an active service with a valid manifest
 * of that slug, exactly like a product that does not exist, so a service
 * of another tenant is never found. Otherwise the answer names the service's
 * address (`base`), the path below it with the query, the tenant
 * (`tenantId`) whose client
 * certificate the gateway presents, and the authority of the service's
 * server certificate (`certificateAuthority`), the only one it trusts.
 *
 * @param caller - The request context of the admission, with the tenant and the URL.
 * @param input - The slug of the customer service and the path below it with the query.
 * @returns The admission answer, or `not_found` for a service the tenant has not registered as active.
 */
export async function admitCustomerService(
  caller: IRequestContext,
  input: { readonly slug: string; readonly path: string },
): Promise<IResult<Response, IRequestError>> {
  const services = await lookupCustomerServices(caller);
  if (!services.isOk) return services;
  const service = services.value.find((candidate) => candidate.slug === input.slug);
  if (service?.status !== "active" || caller.tenant === undefined) {
    return err({ code: "not_found", detail: `No operation has the path ${caller.url.pathname}.` });
  }
  return ok(
    Response.json({
      base: service.url,
      path: input.path,
      tenantId: caller.tenant.id,
      certificateAuthority: service.certificateAuthority,
    }),
  );
}
