import type { z } from "zod";
import type { BodyValidationError } from "../../validation/interfaces/BodyValidationError.ts";

/**
 * What {@link readValidatedRequestBody} needs.
 */
export interface RequestBodyValidationInput<TSchema extends z.ZodType> {
  /** The zod schema of the body; one that accepts `undefined` makes the body optional. */
  readonly schema: TSchema;
  /** The documented media type, e.g. `application/vnd.api+json` or `application/x-www-form-urlencoded`. */
  readonly contentType: string;
  /** Protocol-specific errors for a body that does not match (OAuth error codes). */
  readonly validationError?: BodyValidationError;
}
