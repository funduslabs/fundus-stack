import type { OperationDefinition } from "../../../generated/interfaces/OperationDefinition.ts";
import type { RouteSegment } from "./RouteSegment.ts";

/**
 * One operation of the route table, prepared for matching a request path.
 */
export interface CompiledRoute {
  /** The operation the route belongs to. */
  readonly operation: OperationDefinition;
  /** The full path template including the server prefix, e.g. `/api/platform/v1/organization/users/{id}`. */
  readonly template: string;
  /** The template split into segments. */
  readonly segments: readonly RouteSegment[];
}
