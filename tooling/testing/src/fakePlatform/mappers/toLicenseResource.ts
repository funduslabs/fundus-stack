import type { FakeLicense } from "../interfaces/FakeLicense.ts";

/** The plan every fake license names. */
const FAKE_PLAN = "standard";

/**
 * A license as the JSON:API resource `licenses` (ADR G-0012 §12): plan,
 * status, no limits and no seat usage counted.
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
      endsAt: null,
      cancelledAt: null,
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
