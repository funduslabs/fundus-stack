import type { IOAuthResource } from "../interfaces/IOAuthResource.ts";
import type { IResourcePath } from "../interfaces/IResourcePath.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

/** What a `{parameter}` segment matches: unreserved characters (RFC 3986 §2.3), no leading dot. */
const PARAMETER_VALUE = /^[A-Za-z0-9_~-][A-Za-z0-9._~-]*$/u;

/**
 * The OAuth protected resource a product manifest declares at exactly this
 * path (`/api/<slug><declared path>`), or `undefined`. A declared path may
 * hold `{parameter}` segments, e.g. `/mcp/{virtualServer}`, that match one
 * segment each. The one matcher of the Protected Resource Metadata, the
 * `resource` of `authorize` and the `401` challenge of the proxy.
 *
 * @param input - The path of the request, `/api/<slug>/…`.
 * @returns The product and the path, or `undefined` when no manifest declares the path.
 */
export function findOAuthResource(input: IResourcePath): IOAuthResource | undefined {
  const segments = input.path.split("/");
  const product = useProductRegistry().products.find((candidate) =>
    (candidate.manifest?.oauthResources ?? []).some((declared) =>
      pathMatches(`/api/${candidate.slug}${declared}`, segments),
    ),
  );
  return product === undefined ? undefined : { product, path: input.path };
}

/** Whether the segments of a path match a declared path, segment by segment. */
function pathMatches(declaredPath: string, segments: readonly string[]): boolean {
  const template = declaredPath.split("/");
  return (
    template.length === segments.length &&
    template.every((part, index) => segmentMatches(part, segments[index] ?? ""))
  );
}

/** Whether a path segment matches a segment of a declared path, literal or `{parameter}`. */
function segmentMatches(part: string, segment: string): boolean {
  return part.startsWith("{") ? PARAMETER_VALUE.test(segment) : part === segment;
}
