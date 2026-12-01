import type { z } from "zod";

/**
 * A request body that does not match the API document, as the dispatcher
 * hands it to `DispatcherInput.bodyValidationError`.
 */
export interface BodyValidationErrorInput {
  /** The operation. */
  readonly operationId: string | undefined;
  /** The parsed body. */
  readonly body: unknown;
  /** The issues zod reported. */
  readonly issues: readonly z.core.$ZodIssue[];
}
