import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { tenantIssuerOf } from "./tenantIssuerOf.ts";
import type { IResourcePath } from "../interfaces/IResourcePath.ts";
import { findOAuthResource } from "./findOAuthResource.ts";

/**
 * The `WWW-Authenticate` value of a `401` on a product path a manifest
 * declares as an OAuth resource, pointing clients to its Protected
 * Resource Metadata (RFC 9728 §5.1, MCP authorization); `undefined` on any
 * other path, below a resource too, since the metadata's `resource` must
 * equal the URL the client called (RFC 9728 §3.3), and without a tenant.
 *
 * @param context - The request context with the tenant.
 * @param input - The path of the request.
 * @returns The header value, or `undefined`.
 */
export function resourceMetadataChallengeOf(
  context: IRequestContext,
  input: IResourcePath,
): string | undefined {
  const resource = findOAuthResource(input);
  if (resource === undefined || context.tenant === undefined) return undefined;
  const origin = tenantIssuerOf(context.tenant).slice(0, -1);
  return `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource${resource.path}"`;
}
