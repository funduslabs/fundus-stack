import type { FakeLicense } from "../interfaces/FakeLicense.ts";

/** How long a cancelled license keeps access, in milliseconds: 30 days. */
const CANCELLED_ACCESS_MS = 30 * 24 * 60 * 60 * 1000;

/** The plan every fake license names. */
const FAKE_PLAN = "standard";

/**
 * A license as the JSON:API resource `licenses` (ADR G-0012 §12): plan,
 * status, no limits and no seat usage counted. A cancelled license keeps
 * access until `endsAt`, 30 days after it was cancelled (without `endsAt`
 * it would have expired at once).
 */
export function toLicenseResource(license: FakeLicense, productSlug: string): Record<string, unknown> {
  return {
    type: "licenses",
    id: license.id,
    attributes: {
      plan: FAKE_PLAN,
      status: license.status,
      source: "self_service",
      trialEndsAt: null,
      endsAt:
        license.status === "cancelled"
          ? new Date(Date.parse(license.updatedAt) + CANCELLED_ACCESS_MS).toISOString()
          : null,
      cancelledAt: license.status === "cancelled" ? license.updatedAt : null,
      expiredAt: null,
      dataRetainedUntil: null,
      limits: { seats: null },
      usage: { seats: 0 },
      createdAt: license.createdAt,
      updatedAt: license.updatedAt,
    },
    relationships: { product: { data: { type: "products", id: productSlug } } },
  };
}
