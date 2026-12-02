import { type ManifestApiRoute, namespaceOf } from "@funduslabs/manifest";
import type { RouteCallInput } from "../interfaces/RouteCallInput.ts";

/**
 * The permission the manifest's API route rule demands for a call (ADR
 * G-0011 §6.6.4, G-0016 §6.1.8), as `<namespace>.<name>`, or `undefined`
 * when no rule matches. A rule matches its path prefix and everything
 * below it on segment boundaries, for its methods or all; the longest
 * matching prefix wins, as on the platform.
 */
export function routePermissionOf(input: RouteCallInput): string | undefined {
  const rule = input.manifest.apiRoutes
    .filter(
      (candidate) =>
        (candidate.pathPrefix === "/" ||
          input.path === candidate.pathPrefix ||
          input.path.startsWith(`${candidate.pathPrefix}/`)) &&
        (candidate.methods === undefined || candidate.methods.some((method) => method === input.method)),
    )
    .reduce<ManifestApiRoute | undefined>(
      (longest, candidate) =>
        longest === undefined || candidate.pathPrefix.length > longest.pathPrefix.length
          ? candidate
          : longest,
      undefined,
    );
  return rule === undefined ? undefined : `${namespaceOf(input.manifest.id)}.${rule.permission}`;
}
