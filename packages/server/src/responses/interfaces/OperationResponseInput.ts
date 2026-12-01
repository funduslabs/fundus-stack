import type { OperationResult } from "./OperationResult.ts";
import type { ResponseDefinition } from "../../interfaces/ResponseDefinition.ts";

/**
 * What {@link toOperationResponse} needs.
 */
export interface OperationResponseInput {
  /** What the handler returned. */
  readonly result: OperationResult;
  /** The documented response of the result's status, if documented. */
  readonly definition: ResponseDefinition | undefined;
}
