import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `external_id_taken` of an `externalId` another user or team of
 * the organization has.
 *
 * @param holder - What has the `externalId`: `user` or `team`.
 * @returns The error.
 */
export function externalIdTakenError(holder: "user" | "team"): IRequestError {
  return {
    code: "external_id_taken",
    detail: `Another ${holder} of the organization has this externalId.`,
    source: { pointer: "/data/attributes/externalId" },
  };
}
