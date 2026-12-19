import type { IApiOperation } from "./IApiOperation.ts";

/**
 * The path pattern of an operation.
 */
export interface IOperationPattern {
  /** The operation. */
  readonly operation: IApiOperation;
  /** Matches the full request path, e.g. `^/api/platform/v1/organization/users/[^/]+$`. */
  readonly pattern: RegExp;
  /** Number of literal path segments; more literal segments win over parameters. */
  readonly literalSegments: number;
}
