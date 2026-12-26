import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `conflict` of a service account that belongs to another customer
 * service of the organization.
 *
 * @returns The error, pointing at the `serviceAccount` relationship.
 */
export function customerServiceAccountTakenError(): IRequestError {
  return {
    code: "conflict",
    detail: "The service account belongs to another customer service.",
    source: { pointer: "/data/relationships/serviceAccount" },
  };
}
