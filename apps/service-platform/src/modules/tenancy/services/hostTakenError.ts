import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` for an address another tenant or the operators use.
 *
 * @param host - The address.
 * @returns The error.
 */
export function hostTakenError(host: string): IRequestError {
  return {
    code: "host_taken",
    detail: `The address ${host} is taken.`,
    source: { pointer: "/data/attributes/host" },
  };
}
