/**
 * What the `Host` of a request is: the base host (in `single` mode also the
 * tenant host), a tenant host with its slug, or a host the installation
 * does not serve.
 */
export type RequestHost =
  | { readonly kind: "base" }
  | { readonly kind: "single" }
  | { readonly kind: "tenant"; readonly slug: string }
  | { readonly kind: "unknown" };
