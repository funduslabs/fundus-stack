import type { components } from "../../../generated/v1.ts";

/**
 * A jwt-bearer grant before its assertion is signed: the user the assertion
 * names, signed anew for every request (RFC 7523 §2.1, policy § 9.7 (2)).
 */
export type IJwtBearerGrant = Omit<components["schemas"]["JwtBearerRequest"], "assertion"> & {
  /** The id of the user, the `sub` of the assertion. */
  readonly userId: string;
};
