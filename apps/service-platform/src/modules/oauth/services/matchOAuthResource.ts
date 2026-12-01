import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { OAuthResource } from "../interfaces/OAuthResource.ts";
import type { ResourcePathInput } from "../interfaces/ResourcePathInput.ts";

/** What a `{parameter}` segment matches: unreserved characters (RFC 3986 §2.3), no leading dot. */
const PARAMETER_VALUE = /^[A-Za-z0-9_~-][A-Za-z0-9._~-]*$/u;

/**
 * The OAuth protected resource a product manifest declares at this path or
 * at a path above it (`/api/<slug><declared path>`, whole segments), or
 * `undefined`. A declared path may hold `{parameter}` segments, e.g.
 * `/mcp/{virtualServer}`, that match one segment each; the resource's
 * `path` is the concrete one. The longest match wins, so `/mcp/sales`
 * comes before `/mcp` when a manifest declares both. The one matcher of
 * the Protected Resource Metadata, the `resource` of `authorize` and the
 * `401` challenge of the proxy.
 */
export function matchOAuthResource(
  context: RequestContext,
  input: ResourcePathInput,
): OAuthResource | undefined {
  const segments = input.path.split("/").slice(1);
  let match: OAuthResource | undefined;
  let length = 0;
  for (const product of context.registry.products) {
    for (const declared of product.manifest?.oauthResources ?? []) {
      const template = `/api/${product.slug}${declared}`.split("/").slice(1);
      if (template.length <= length || template.length > segments.length) continue;
      if (template.every((part, index) => segmentMatches(part, segments[index] ?? ""))) {
        match = { product, path: `/${segments.slice(0, template.length).join("/")}` };
        length = template.length;
      }
    }
  }
  return match;
}

/** Whether a path segment matches a segment of a declared path, literal or `{parameter}`. */
function segmentMatches(part: string, segment: string): boolean {
  return part.startsWith("{") ? PARAMETER_VALUE.test(segment) : part === segment;
}
