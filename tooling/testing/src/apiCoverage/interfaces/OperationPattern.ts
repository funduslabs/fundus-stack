import type { OperationDefinition } from "@fundusstack/server";

/**
 * A path pattern of an operation under one of its servers.
 */
export interface OperationPattern {
  /** The operation. */
  readonly operation: OperationDefinition;
  /** Matches the full request path, e.g. `/api/platform/v1/organization/users/[^/]+`. */
  readonly pattern: RegExp;
  /** Number of literal path segments; more literal segments win over parameters. */
  readonly literalSegments: number;
}
