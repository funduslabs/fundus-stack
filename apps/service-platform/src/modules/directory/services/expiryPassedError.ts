import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` of a service account expiry that has passed.
 *
 * @returns The error.
 */
export function expiryPassedError(): IRequestError {
  return {
    code: "validation_failed",
    detail: "expiresAt must be in the future.",
    source: { pointer: "/data/attributes/expiresAt" },
  };
}
