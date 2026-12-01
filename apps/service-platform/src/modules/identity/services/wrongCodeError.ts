import { FundusError } from "@fundusstack/core";

/**
 * The `422` of a wrong, expired or used code, naming the member that held it.
 */
export function wrongCodeError(pointer: string): FundusError {
  return new FundusError("validation_failed", "The code is not valid.", {
    status: 422,
    details: { source: { pointer } },
  });
}
