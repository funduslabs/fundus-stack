import type { IValidationIssue } from "./IValidationIssue.ts";

/**
 * What {@link createValidationError} needs.
 */
export interface ICreateValidationErrorArgs {
  /** The issues the schema reported (zod or any Standard Schema). */
  readonly issues: readonly IValidationIssue[];
  /** Which part of the request was validated; decides the kind of `source`. */
  readonly location: "body" | "query" | "header";
}
