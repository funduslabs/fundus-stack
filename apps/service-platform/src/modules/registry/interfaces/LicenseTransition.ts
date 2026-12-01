import type { LicenseChanges } from "./LicenseChanges.ts";
import type { LicenseEvent } from "./LicenseEvent.ts";

/**
 * What a requested license change does: refused with a reason, or the new
 * values, the events they emit and what happens to the tenant's access in
 * SpiceDB (`grant`, `revoke` or nothing).
 */
export type LicenseTransition =
  | {
      readonly kind: "refused";
      readonly status: 403 | 409 | 422;
      readonly code: string;
      readonly detail: string;
      readonly pointer?: string;
    }
  | {
      readonly kind: "changed";
      readonly changes: LicenseChanges;
      readonly events: readonly LicenseEvent[];
      readonly access?: "grant" | "revoke";
    };
