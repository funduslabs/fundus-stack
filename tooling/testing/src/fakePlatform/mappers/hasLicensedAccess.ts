import { effectiveLicenseStatus } from "./effectiveLicenseStatus.ts";
import type { FakeTenant } from "../interfaces/FakeTenant.ts";

/** The license statuses that give access (ADR G-0012 §12.5). */
const ACCESS_STATUSES: ReadonlySet<string> = new Set(["trial", "active", "cancelled"]);

/**
 * Whether an organisation's license gives access to the product.
 */
export function hasLicensedAccess(tenant: FakeTenant | undefined): boolean {
  return tenant?.license !== undefined && ACCESS_STATUSES.has(effectiveLicenseStatus(tenant.license));
}
