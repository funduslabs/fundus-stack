import type { FundusManifest } from "@funduslabs/manifest";

/**
 * Input of `routePermissionOf`.
 */
export interface RouteCallInput {
  /** The product's manifest. */
  readonly manifest: FundusManifest;
  /** HTTP method of the call. */
  readonly method: string;
  /** Path below `/api/<slug>`, without the query. */
  readonly path: string;
}
