import type { CompiledRoute } from "./CompiledRoute.ts";

/**
 * Result of matching a request against the route table.
 */
export type RouteMatch =
  /** Method and path match an operation. */
  | {
      readonly kind: "matched";
      readonly route: CompiledRoute;
      /** Raw, URL-decoded path parameters by name. */
      readonly pathParameters: Readonly<Record<string, string>>;
    }
  /** The path exists, but not for this method. */
  | { readonly kind: "methodNotAllowed"; readonly allowedMethods: readonly string[] }
  /** No operation has this path. */
  | { readonly kind: "notFound" };
