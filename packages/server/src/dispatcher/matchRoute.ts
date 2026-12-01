import type { CompiledRoute } from "./interfaces/CompiledRoute.ts";
import type { MatchRouteInput } from "./interfaces/MatchRouteInput.ts";
import type { RouteMatch } from "./interfaces/RouteMatch.ts";

/**
 * Finds the operation for a method and path. When the path exists only for
 * other methods, the result lists them (for `405` and `Allow`).
 */
export function matchRoute(input: MatchRouteInput): RouteMatch {
  const parts = input.pathname.split("/").slice(1);
  const allowedMethods = new Set<string>();
  for (const route of input.routes) {
    const pathParameters = matchSegments(route, parts);
    if (pathParameters === undefined) continue;
    if (route.operation.method === input.method) return { kind: "matched", route, pathParameters };
    allowedMethods.add(route.operation.method);
  }
  if (allowedMethods.size > 0)
    return { kind: "methodNotAllowed", allowedMethods: [...allowedMethods].toSorted() };
  return { kind: "notFound" };
}

/** Matches path parts against a route and returns its parameters, or `undefined`. */
function matchSegments(route: CompiledRoute, parts: readonly string[]): Record<string, string> | undefined {
  const parameters: Record<string, string> = {};
  for (const [index, segment] of route.segments.entries()) {
    const part = parts[index];
    if (part === undefined || part === "") return undefined;
    if (segment.kind === "rest") {
      parameters[segment.name] = decodePart(parts.slice(index).join("/"));
      return parameters;
    }
    if (segment.kind === "literal" && segment.value !== part) return undefined;
    if (segment.kind === "parameter") parameters[segment.name] = decodePart(part);
  }
  return parts.length === route.segments.length ? parameters : undefined;
}

/** Decodes a path part; a malformed escape is kept as written and fails validation later. */
function decodePart(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}
