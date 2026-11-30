import type { z } from "zod";

/**
 * What {@link createValidationError} needs.
 */
export interface ValidationErrorInput {
  /** The issues zod reported. */
  readonly issues: readonly z.core.$ZodIssue[];
  /** Which part of the request was validated; decides the kind of `source`. */
  readonly location: "body" | "query" | "header";
}
