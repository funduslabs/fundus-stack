import { toHttpError } from "@fundusstack/server";
import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { ServiceAccountRefusal } from "../interfaces/ServiceAccountRefusal.ts";

/**
 * The error of a refused service account change: `404` for a missing account, `409` for a taken name, `422` for an owner that is no
 * active user or an expiry that has passed.
 */
export function serviceAccountRefusalError(refusal: ServiceAccountRefusal): Error {
  if (refusal.kind === "not_found") return toHttpError(notFoundError("The service account"));
  if (refusal.kind === "name_taken") {
    return new FundusError("name_taken", "Another service account of the organization has this name.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/name" } },
    });
  }
  if (refusal.kind === "invalid_owner") {
    return new FundusError("validation_failed", "The owner must be an active user of the organization.", {
      status: 422,
      details: { source: { pointer: "/data/relationships/owner/data" } },
    });
  }
  return new FundusError("validation_failed", "expiresAt must be in the future.", {
    status: 422,
    details: { source: { pointer: "/data/attributes/expiresAt" } },
  });
}
