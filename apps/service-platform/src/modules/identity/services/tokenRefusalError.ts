import { FundusError } from "@fundusstack/core";
import type { TokenRefusal } from "../interfaces/TokenRefusal.ts";

/**
 * The error of a refused token: `409` `name_taken`, or `422` for an expiry
 * that has passed or is beyond `tokens.maxLifetime`.
 */
export function tokenRefusalError(refusal: TokenRefusal): FundusError {
  if (refusal.kind === "name_taken") {
    return new FundusError("name_taken", "Another token that is not revoked has this name.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/name" } },
    });
  }
  const detail =
    refusal.kind === "expiry_passed"
      ? "expiresAt must be in the future."
      : "expiresAt is beyond the longest lifetime this installation allows.";
  return new FundusError("validation_failed", detail, {
    status: 422,
    details: { source: { pointer: "/data/attributes/expiresAt" } },
  });
}
