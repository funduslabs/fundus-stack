import type { License } from "../interfaces/License.ts";

/**
 * The data every `license.*` event carries: ids, plan and the dates that
 * matter for what follows.
 */
export function licenseEventData(license: License): Record<string, unknown> {
  return {
    licenseId: license.id,
    productId: license.product,
    plan: license.plan,
    ...(license.trialEndsAt === null ? {} : { trialEndsAt: license.trialEndsAt.toISOString() }),
    ...(license.endsAt === null ? {} : { endsAt: license.endsAt.toISOString() }),
  };
}
