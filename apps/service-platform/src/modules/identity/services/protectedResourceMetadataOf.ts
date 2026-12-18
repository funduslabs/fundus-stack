import { FundusError } from "@fundusstack/core";
import type { ProtectedResourceMetadata } from "../interfaces/ProtectedResourceMetadata.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ResourcePathInput } from "../../../interfaces/ResourcePathInput.ts";
import { findOAuthResource } from "../../../services/findOAuthResource.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The Protected Resource Metadata (RFC 9728) of a product path a manifest
 * declares as an OAuth resource; the same for every tenant except the
 * host, whether or not the product is enabled for the organization. Another path is
 * `404`.
 */
export function protectedResourceMetadataOf(
  context: RequestContext,
  input: ResourcePathInput,
): ProtectedResourceMetadata {
  const resource = findOAuthResource(context, input);
  if (resource === undefined) {
    throw new FundusError("not_found", "No product declares this path as an OAuth resource.", {
      status: 404,
    });
  }
  const issuer = tenantIssuerOf(context, orThrowHttpError(requestTenantOf(context)));
  return {
    resource: `${issuer.slice(0, -1)}${resource.path}`,
    authorization_servers: [issuer],
    bearer_methods_supported: ["header"],
    resource_name: resource.product.manifest?.name.en ?? resource.product.slug,
  };
}
