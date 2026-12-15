import { FundusError } from "@fundusstack/core";
import type { CredentialRefusal } from "../interfaces/CredentialRefusal.ts";

/**
 * The error of a refused credential: `409` `name_taken`, or `409`
 * `credential_limit_reached` when two are open already.
 */
export function credentialRefusalError(refusal: CredentialRefusal): FundusError {
  if (refusal.kind === "name_taken") {
    return new FundusError(
      "name_taken",
      "Another credential of the service account that is not revoked has this name.",
      {
        status: 409,
        details: { source: { pointer: "/data/attributes/name" } },
      },
    );
  }
  return new FundusError(
    "credential_limit_reached",
    "A service account has at most two credentials that are not revoked; revoke one first.",
    { status: 409 },
  );
}
