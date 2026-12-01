import type { Logger } from "@fundusstack/core";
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
  /** The request logger, which names a mismatch. */
  readonly logger: Logger;
  /** The operation, for the log line. */
  readonly operationId: string | undefined;
}
