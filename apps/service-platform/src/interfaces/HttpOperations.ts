import type { ApplicationContext } from "../shared/interfaces/ApplicationContext.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import type { AuthenticateAccessTokenInput } from "./AuthenticateAccessTokenInput.ts";
import type { AuthenticateProductJwtInput } from "./AuthenticateProductJwtInput.ts";
import type { AuthenticateServiceAccountTokenInput } from "./AuthenticateServiceAccountTokenInput.ts";
import type { AuthenticateSessionInput } from "./AuthenticateSessionInput.ts";
import type { ModuleLookupAnswer } from "./ModuleLookupAnswer.ts";
import type { OperatorPrincipal } from "./OperatorPrincipal.ts";
import type { Principal } from "./Principal.ts";
import type { ServiceAccountPrincipal } from "./ServiceAccountPrincipal.ts";
import type { SignTenantClientCertificateInput } from "./SignTenantClientCertificateInput.ts";
import type { Tenant } from "./Tenant.ts";
import type { UserPrincipal } from "./UserPrincipal.ts";

/**
 * What the HTTP layer (`src/http/`) runs of the modules: identity's
 * authentication of credentials, registry's lookup of modules and trust's
 * client certificates. `src/httpOperations.ts` collects them and the
 * application context carries them, so that `src/http/` imports no module
 * (07 Code style § 7.8 (5)).
 */
export interface HttpOperations {
  /** The principal of a browser session; identity's. */
  readonly authenticateSession: (
    context: RequestContext,
    input: AuthenticateSessionInput,
  ) => Promise<Principal | undefined>;
  /** The user of an OAuth access token; identity's. */
  readonly authenticateOAuthAccessToken: (
    context: RequestContext,
    input: AuthenticateAccessTokenInput,
  ) => Promise<UserPrincipal | undefined>;
  /** The service account of an access token; identity's. */
  readonly authenticateServiceAccountToken: (
    context: RequestContext,
    input: AuthenticateServiceAccountTokenInput,
  ) => Promise<ServiceAccountPrincipal | undefined>;
  /** Whether the request reaches the operator address; identity's. */
  readonly servesOperators: (context: RequestContext) => boolean;
  /** The operator of a JWT the gateway exchanged; identity's. */
  readonly authenticateOperatorJwt: (
    context: RequestContext,
    input: { readonly token: string },
  ) => Promise<OperatorPrincipal | undefined>;
  /** The principal of a JWT the gateway exchanged for a tenant; identity's. */
  readonly authenticateProductJwt: (
    context: RequestContext,
    input: AuthenticateProductJwtInput,
  ) => Promise<Principal | undefined>;
  /** The principal of a JWT issued for a receiving product; identity's. */
  readonly authenticateReceiverJwt: (
    context: RequestContext,
    input: { readonly tenant: Tenant; readonly token: string; readonly receiver: string },
  ) => Promise<Principal | undefined>;
  /** The tenant of a service that calls the way out; identity's. */
  readonly authenticateWayOutCaller: (
    context: RequestContext,
    token: string,
  ) => Promise<{ readonly tenantId: string } | undefined>;
  /** The modules of the request's tenant and user; registry's. */
  readonly lookupModules: (context: RequestContext) => Promise<ModuleLookupAnswer>;
  /** Signs a client certificate of a tenant; trust's. */
  readonly signTenantClientCertificate: (
    context: ApplicationContext,
    input: SignTenantClientCertificateInput,
  ) => Promise<string>;
}
