import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` of a folder or secret whose name its folder already has.
 *
 * @param kind - What has the name already.
 * @returns The `name_taken` request error.
 */
export function nameTakenError(kind: "folder" | "secret"): IRequestError {
  return {
    code: "name_taken",
    detail: `The folder already has a ${kind} of this name.`,
    source: { pointer: "/data/attributes/name" },
  };
}
