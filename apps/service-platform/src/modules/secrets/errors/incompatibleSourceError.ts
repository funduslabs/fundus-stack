import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `422` of a URL whose server answers, but not as version 1 of the
 * contract of secret sources says.
 *
 * @returns The `validation_failed` request error.
 */
export function incompatibleSourceError(): IRequestError {
  return {
    code: "validation_failed",
    detail: "The server at this URL does not speak version 1 of the contract of secret sources.",
    source: { pointer: "/data/attributes/url" },
  };
}
