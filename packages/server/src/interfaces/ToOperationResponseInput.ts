import type { OperationResult } from "./OperationResult.ts";
import type { ResponseDefinition } from "./ResponseDefinition.ts";

/**
 * What {@link toOperationResponse} needs.
 */
export interface ToOperationResponseInput {
  /** What the handler returned. */
  readonly result: OperationResult;
  /** The documented response of the result's status, if documented. */
  readonly definition: ResponseDefinition | undefined;
}
