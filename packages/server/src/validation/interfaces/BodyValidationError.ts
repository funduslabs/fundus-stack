import type { RequestError } from "../../jsonApi/interfaces/RequestError.ts";
import type { BodyValidationErrorInput } from "./BodyValidationErrorInput.ts";

/**
 * Chooses the error of a body that does not match its schema where a
 * protocol prescribes another code than `invalid_request` (e.g. OAuth's
 * `unsupported_grant_type`); `undefined` keeps the JSON:API validation
 * error.
 */
export type BodyValidationError = (input: BodyValidationErrorInput) => RequestError | undefined;
