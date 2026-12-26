import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `name_taken` of a name another service account of the
 * organization has.
 *
 * @returns The error.
 */
export function serviceAccountNameTakenError(): IRequestError {
  return {
    code: "name_taken",
    detail: "Another service account of the organization has this name.",
    source: { pointer: "/data/attributes/name" },
  };
}
