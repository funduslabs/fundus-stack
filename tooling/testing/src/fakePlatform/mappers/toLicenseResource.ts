import { effectiveLicenseStatus } from "./effectiveLicenseStatus.ts";
import { licenseEndOf } from "./licenseEndOf.ts";
import { licenseExpiryOf } from "./licenseExpiryOf.ts";
import type { FakeLicense } from "../interfaces/FakeLicense.ts";

/** The plan every fake license names. */
const FAKE_PLAN = "standard";

/**
 * A license as the JSON:API resource `licenses` (ADR G-0012 §12): plan,
 * status, no limits and no seat usage counted. A cancelled license keeps
 * access until `endsAt`, 30 days after it was cancelled (without `endsAt`
 * it would have expired at once). An expired license names when it
 * expired and keeps no data after it (`dataRetainedUntil` equals
 * `expiredAt`, as the platform with `licensing.dataRetentionDays: 0`).
 */
export function toLicenseResource(license: FakeLicense, productSlug: string): Record<string, unknown> {
  const expiredAt = licenseExpiryOf(license);
  return {
    type: "licenses",
    id: license.id,
    attributes: {
      plan: FAKE_PLAN,
      status: effectiveLicenseStatus(license),
      source: "self_service",
      trialEndsAt: null,
      endsAt: licenseEndOf(license),
      cancelledAt: license.status === "cancelled" ? license.updatedAt : null,
      expiredAt,
      dataRetainedUntil: expiredAt,
      limits: { seats: null },
      usage: { seats: 0 },
      createdAt: license.createdAt,
      updatedAt: license.updatedAt,
    },
    relationships: { product: { data: { type: "products", id: productSlug } } },
  };
}
