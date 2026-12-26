import type { IRequestError } from "./IRequestError.ts";
import type { IBodyValidationErrorArgs } from "./IBodyValidationErrorArgs.ts";

/**
 * Chooses the error of a body that does not match its schema where a
 * protocol prescribes another code than `invalid_request` (e.g. OAuth's
 * `unsupported_grant_type`); `undefined` keeps the JSON:API validation
 * error.
 */
export interface IBodyValidationError {
  (input: IBodyValidationErrorArgs): IRequestError | undefined;
}
