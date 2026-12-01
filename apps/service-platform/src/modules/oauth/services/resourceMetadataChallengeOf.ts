import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { ResourcePathInput } from "../interfaces/ResourcePathInput.ts";
import { findOAuthResource } from "./findOAuthResource.ts";

/**
 * The `WWW-Authenticate` value of a `401` on a product path a manifest
 * declares as an OAuth resource, pointing clients to its Protected
 * Resource Metadata (RFC 9728 §5.1, MCP authorization); `undefined` on any
 * other path, below a resource too, since the metadata's `resource` must
 * equal the URL the client called (RFC 9728 §3.3).
 */
export function resourceMetadataChallengeOf(
  context: RequestContext,
  input: ResourcePathInput,
): string | undefined {
  const resource = findOAuthResource(context, input);
  if (resource === undefined) return undefined;
  const origin = tenantIssuerOf(context, requestTenantOf(context)).slice(0, -1);
  return `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource${resource.path}"`;
}
