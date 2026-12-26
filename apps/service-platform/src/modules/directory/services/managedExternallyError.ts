import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `managed_externally` of a change of a field that the connector
 * of a user or team maintains.
 *
 * @param holder - Whose connector maintains the field: `user` or `team`.
 * @param field - The attribute.
 * @returns The error.
 */
export function managedExternallyError(holder: "user" | "team", field: string): IRequestError {
  return {
    code: "managed_externally",
    detail: `${field} is maintained by the ${holder}'s connector.`,
    source: { pointer: `/data/attributes/${field}` },
  };
}
