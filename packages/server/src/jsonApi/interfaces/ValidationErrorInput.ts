import type { ValidationIssue } from "./ValidationIssue.ts";

/**
 * What {@link createValidationError} needs.
 */
export interface ValidationErrorInput {
  /** The issues the schema reported (zod or any Standard Schema). */
  readonly issues: readonly ValidationIssue[];
  /** Which part of the request was validated; decides the kind of `source`. */
  readonly location: "body" | "query" | "header";
}
