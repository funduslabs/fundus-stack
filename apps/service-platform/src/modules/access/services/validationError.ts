import { FundusError } from "@fundusstack/core";

/**
 * The `422` `validation_failed` of one entry of the request document.
 */
export function validationError(detail: string, pointer: string): FundusError {
  return new FundusError("validation_failed", detail, { status: 422, details: { source: { pointer } } });
}
