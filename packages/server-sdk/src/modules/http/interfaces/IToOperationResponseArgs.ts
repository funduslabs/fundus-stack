import type { IOperationResult } from "./IOperationResult.ts";
import type { IResponseDefinition } from "./IResponseDefinition.ts";

/**
 * What {@link toOperationResponse} needs.
 */
export interface IToOperationResponseArgs {
  /** What the handler returned. */
  readonly result: IOperationResult;
  /** The documented response of the result's status, if documented. */
  readonly definition: IResponseDefinition | undefined;
}
