import type { OperationResult } from "./OperationResult.ts";
import type { ResponseDefinition } from "../../interfaces/ResponseDefinition.ts";

/**
 * What {@link checkOperationResult} needs.
 */
export interface ResultCheckInput {
  /** What the handler returned. */
  readonly result: OperationResult;
  /** The documented responses of the operation, keyed by status code. */
  readonly responses: Readonly<Record<string, ResponseDefinition>>;
}
