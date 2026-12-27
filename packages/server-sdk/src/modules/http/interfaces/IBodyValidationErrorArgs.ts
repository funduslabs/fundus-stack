import type { z } from "zod";

/**
 * A request body that does not match its schema, as
 * `readValidatedRequestBody` hands it to its `validationError`.
 */
export interface IBodyValidationErrorArgs {
  /** The operation. */
  readonly operationId: string | undefined;
  /** The parsed body. */
  readonly body: unknown;
  /** The issues zod reported. */
  readonly issues: readonly z.core.$ZodIssue[];
}
