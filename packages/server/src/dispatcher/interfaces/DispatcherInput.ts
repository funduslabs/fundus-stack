import type { ServerRequestContext } from "../../interfaces/ServerRequestContext.ts";
import type { BodyValidationError } from "./BodyValidationError.ts";
import type { ValidatedHandler } from "./ValidatedHandler.ts";

/**
 * What {@link createDispatcher} needs.
 */
export interface DispatcherInput<TContext extends ServerRequestContext> {
  /** The handler of every operation, keyed by `operationId`. */
  readonly handlers: Readonly<Record<string, ValidatedHandler<TContext>>>;
  /** Protocol-specific errors for bodies that do not match the document. */
  readonly bodyValidationError?: BodyValidationError;
}
