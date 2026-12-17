import type { Principal } from "../../modules/identity/index.ts";
import type { Tenant } from "../../modules/tenancy/index.ts";

/**
 * What the platform's route middleware keep on the event of one request of
 * a file route, for `readRequestContext`.
 */
export interface PlatformRequestState {
  /** The tenant of the request, set by `resolveTenant` or `requireAuthentication`; absent for an operator. */
  tenant?: Tenant;
  /**
   * Set by `resolveTenant` for an operation that takes only a platform JWT:
   * the tenant comes from the verified JWT (`requireAuthentication`), which
   * also decides whether a tenant being deleted is served.
   */
  tenantFromJwt?: { readonly beingDeleted: boolean };
  /** Who sends the request, set by `requireAuthentication`; absent for public operations. */
  principal?: Principal;
}
