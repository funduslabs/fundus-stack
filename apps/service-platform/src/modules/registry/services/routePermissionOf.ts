import type { ManifestApiRoute } from "@funduslabs/manifest";
import type { ProductCallInput } from "../interfaces/ProductCallInput.ts";

/**
 * The permission the manifest's API route rule demands for a call (ADR
 * G-0011 §6.6.4, G-0016 §6.1.8), as a permission id, or `undefined` when
 * no rule matches. A rule matches its path prefix and everything below it
 * on segment boundaries (`/admin` matches `/admin` and `/admin/…`, not
 * `/administrators`), for its methods or all; the longest matching prefix
 * wins.
 */
export function routePermissionOf(input: ProductCallInput): string | undefined {
  const rule = (input.product.manifest?.apiRoutes ?? [])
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
  return rule === undefined ? undefined : `${input.product.namespace}.${rule.permission}`;
}
