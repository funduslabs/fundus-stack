import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { ResourcePathInput } from "../interfaces/ResourcePathInput.ts";
import { matchOAuthResource } from "./matchOAuthResource.ts";

/**
 * The `WWW-Authenticate` value of a `401` on a product path at or below an
 * OAuth resource a manifest declares, pointing clients to the Protected
 * Resource Metadata of that resource (RFC 9728 §5.1, MCP authorization);
 * `undefined` on any other path.
 */
export function resourceMetadataChallengeOf(
  context: RequestContext,
  input: ResourcePathInput,
): string | undefined {
  const resource = matchOAuthResource(context, input);
  if (resource === undefined) return undefined;
  const origin = tenantIssuerOf(context, requestTenantOf(context)).slice(0, -1);
  return `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource${resource.path}"`;
}
