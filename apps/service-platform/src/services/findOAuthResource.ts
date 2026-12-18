import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { OAuthResource } from "../interfaces/OAuthResource.ts";
import type { ResourcePathInput } from "../interfaces/ResourcePathInput.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/** What a `{parameter}` segment matches: unreserved characters (RFC 3986 §2.3), no leading dot. */
const PARAMETER_VALUE = /^[A-Za-z0-9_~-][A-Za-z0-9._~-]*$/u;

/**
 * The OAuth protected resource a product manifest declares at exactly this
 * path (`/api/<slug><declared path>`), or `undefined`. A declared path may
 * hold `{parameter}` segments, e.g. `/mcp/{virtualServer}`, that match one
 * segment each. The one matcher of the Protected Resource Metadata, the
 * `resource` of `authorize` and the `401` challenge of the proxy.
 */
export function findOAuthResource(
  context: RequestContext,
  input: ResourcePathInput,
): OAuthResource | undefined {
  const segments = input.path.split("/");
  for (const product of useProductRegistry().products) {
    for (const declared of product.manifest?.oauthResources ?? []) {
      const template = `/api/${product.slug}${declared}`.split("/");
      if (
        template.length === segments.length &&
        template.every((part, index) => segmentMatches(part, segments[index] ?? ""))
      ) {
        return { product, path: input.path };
      }
    }
  }
  return undefined;
}

/** Whether a path segment matches a segment of a declared path, literal or `{parameter}`. */
function segmentMatches(part: string, segment: string): boolean {
  return part.startsWith("{") ? PARAMETER_VALUE.test(segment) : part === segment;
}
