import type { ErrorFormat } from "@fundusstack/server";
import type { SecurityScheme } from "./SecurityScheme.ts";
import type { ServerVariable } from "./ServerVariable.ts";

/**
 * What a route states next to its `defineRouteMeta` (maintained twice by
 * decision, ADR G-0013 §1.4) for {@link operationMiddleware}.
 */
export interface OperationMiddlewareInput {
  /** The `operationId` of `defineRouteMeta`. */
  readonly operationId: string;
  /** The hosts that serve the operation. */
  readonly servers: readonly ServerVariable[];
  /** `security` of `defineRouteMeta` as alternatives of scheme names; `[]` for a public operation. */
  readonly security: readonly (readonly SecurityScheme[])[];
  /** How errors are written, when not as JSON:API in `application/vnd.api+json` (OAuth, `application/json`, HTML). */
  readonly errorFormat?: ErrorFormat;
}
