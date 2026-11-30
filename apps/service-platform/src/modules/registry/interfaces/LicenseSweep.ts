import type { LicenseChanges } from "./LicenseChanges.ts";
import type { LicenseEvent } from "./LicenseEvent.ts";

/**
 * What the sweeper does with a license at a moment: nothing; expire it
 * with the new values and its event (the tenant loses the product's access
 * in SpiceDB); or emit the event that its data retention passed.
 */
export type LicenseSweep =
  | { readonly kind: "none" }
  | { readonly kind: "expire"; readonly changes: LicenseChanges; readonly event: LicenseEvent }
  | { readonly kind: "purge_due"; readonly event: LicenseEvent };
