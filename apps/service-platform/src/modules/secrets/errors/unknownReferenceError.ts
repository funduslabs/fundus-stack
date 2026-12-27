import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` of a reference to a secret that does not exist or that the
 * caller may not see; both look the same.
 *
 * @returns The `validation_failed` request error.
 */
export function unknownReferenceError(): IRequestError {
  return {
    code: "validation_failed",
    detail: "There is no such secret, or you may not see it.",
    source: { pointer: "/data/attributes/reference" },
  };
}
