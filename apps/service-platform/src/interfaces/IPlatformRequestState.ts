import type { IPrincipal } from "./IPrincipal.ts";
import type { ITenant } from "./ITenant.ts";

/**
 * What the platform's route middleware keep on the event of one request of
 * a file route, for `readRequestContext`.
 */
export interface IPlatformRequestState {
  /** The tenant of the request, set by `resolveTenant` or `requireAuthentication`; absent for an operator. */
  readonly tenant?: ITenant;
  /**
   * Set by `resolveTenant` for an operation that takes only a platform JWT:
   * the tenant comes from the verified JWT (`requireAuthentication`), which
   * also decides whether a tenant being deleted is served. `isForDemos`: only
   * the JWT for the installation of the service for demos counts.
   */
  readonly tenantFromJwt?: { readonly isBeingDeleted: boolean; readonly isForDemos: boolean };
  /** Who sends the request, set by `requireAuthentication`; absent for public operations. */
  readonly principal?: IPrincipal;
}

declare module "nitro/h3" {
  interface H3EventContext {
    /** The platform's state of the request, set by the route middleware (`PLATFORM_REQUEST_STATE_KEY`). */
    fundusPlatformRequestState?: IPlatformRequestState;
  }
}
