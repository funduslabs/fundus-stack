import type { FundusError } from "@fundusstack/core";
import type { BodyValidationErrorInput } from "./BodyValidationErrorInput.ts";

/**
 * Chooses the error of a body that does not match the document where a
 * protocol prescribes another code than `invalid_request` (e.g. OAuth's
 * `unsupported_grant_type`); `undefined` keeps the JSON:API validation
 * error.
 */
export type BodyValidationError = (input: BodyValidationErrorInput) => FundusError | undefined;
