import type { CompiledRoute } from "./CompiledRoute.ts";

/**
 * What {@link matchRoute} needs.
 */
export interface MatchRouteInput {
  /** The compiled routes, most specific first. */
  readonly routes: readonly CompiledRoute[];
  /** The request method, upper-case. */
  readonly method: string;
  /** The request path, still URL-encoded. */
  readonly pathname: string;
}
