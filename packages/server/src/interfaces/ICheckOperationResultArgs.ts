import type { IOperationResult } from "./IOperationResult.ts";
import type { IResponseDefinition } from "./IResponseDefinition.ts";

/**
 * What {@link checkOperationResult} needs.
 */
export interface ICheckOperationResultArgs {
  /** What the handler returned. */
  readonly result: IOperationResult;
  /** The documented responses of the operation, keyed by status code. */
  readonly responses: Readonly<Record<string, IResponseDefinition>>;
}
