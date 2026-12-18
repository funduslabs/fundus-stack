import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ProtectedResourceMetadata } from "../interfaces/ProtectedResourceMetadata.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ResourcePathInput } from "../../../interfaces/ResourcePathInput.ts";
import { findOAuthResource } from "../../../services/findOAuthResource.ts";

/**
 * The Protected Resource Metadata (RFC 9728) of a product path a manifest
 * declares as an OAuth resource; the same for every tenant except the
 * host, whether or not the product is enabled for the organization. Another path is
 * `404`.
 *
 * @param context - The request.
 * @param input - The path of the resource.
 * @returns The metadata, or `404`.
 */
export function protectedResourceMetadataOf(
  context: RequestContext,
  input: ResourcePathInput,
): IResult<ProtectedResourceMetadata, RequestError> {
  const resource = findOAuthResource(context, input);
  if (resource === undefined) {
    return err({ code: "not_found", detail: "No product declares this path as an OAuth resource." });
  }
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const issuer = tenantIssuerOf(context, tenant.value);
  return ok({
    resource: `${issuer.slice(0, -1)}${resource.path}`,
    authorization_servers: [issuer],
    bearer_methods_supported: ["header"],
    resource_name: resource.product.manifest?.name.en ?? resource.product.slug,
  });
}
