import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "./IWorkContext.ts";
import type { IRequestContext } from "./IRequestContext.ts";
import type { IAuthenticateOAuthAccessTokenArgs } from "./IAuthenticateOAuthAccessTokenArgs.ts";
import type { IAuthenticateProductJwtArgs } from "./IAuthenticateProductJwtArgs.ts";
import type { IAuthenticateServiceAccountTokenArgs } from "./IAuthenticateServiceAccountTokenArgs.ts";
import type { IAuthenticateSessionArgs } from "./IAuthenticateSessionArgs.ts";
import type { IInstallationServicePrincipal } from "./IInstallationServicePrincipal.ts";
import type { IModuleCheckLookupAnswer } from "./IModuleCheckLookupAnswer.ts";
import type { IModuleLookupAnswer } from "./IModuleLookupAnswer.ts";
import type { IOperatorPrincipal } from "./IOperatorPrincipal.ts";
import type { IPrincipal } from "./IPrincipal.ts";
import type { IServiceAccountPrincipal } from "./IServiceAccountPrincipal.ts";
import type { ISignTenantClientCertificateArgs } from "./ISignTenantClientCertificateArgs.ts";
import type { ITenant } from "./ITenant.ts";
import type { IUserPrincipal } from "./IUserPrincipal.ts";

/**
 * What the HTTP layer (the operation middleware in `src/services/`) runs of
 * the modules: identity's authentication of credentials, registry's lookup
 * of modules and trust's client certificates. The entry point
 * (`src/plugins/application.ts`) collects them and puts them on every
 * request event (`readOperationsContext`), so that `src/services/` imports
 * no module (07 Code style § 7.8 (5)).
 */
export interface IHttpOperations {
  /** The principal of a browser session (`undefined` when it does not check out); identity's. */
  readonly authenticateSession: (
    context: IRequestContext,
    input: IAuthenticateSessionArgs,
  ) => Promise<IResult<IPrincipal | undefined, IRequestError>>;
  /** The user of an OAuth access token; identity's. */
  readonly authenticateOAuthAccessToken: (
    context: IRequestContext,
    input: IAuthenticateOAuthAccessTokenArgs,
  ) => Promise<IUserPrincipal | undefined>;
  /** The service account of an access token; identity's. */
  readonly authenticateServiceAccountToken: (
    context: IRequestContext,
    input: IAuthenticateServiceAccountTokenArgs,
  ) => Promise<IServiceAccountPrincipal | undefined>;
  /** Whether the request reaches the operator address; identity's. */
  readonly servesOperators: (context: IRequestContext) => boolean;
  /** The operator of a JWT the gateway exchanged, for the platform or the operator service `audience`; identity's. */
  readonly authenticateOperatorJwt: (
    context: IRequestContext,
    input: { readonly token: string; readonly audience?: string },
  ) => Promise<IOperatorPrincipal | undefined>;
  /** The service that manages the demos, of its JWT for the installation; identity's. */
  readonly authenticateDemoServiceJwt: (
    context: IRequestContext,
    token: string,
  ) => Promise<IInstallationServicePrincipal | undefined>;
  /** The principal of a JWT the gateway exchanged for a tenant; identity's. */
  readonly authenticateProductJwt: (
    context: IRequestContext,
    input: IAuthenticateProductJwtArgs,
  ) => Promise<IPrincipal | undefined>;
  /** The principal of a JWT issued for a receiving product; identity's. */
  readonly authenticateReceiverJwt: (
    context: IRequestContext,
    input: { readonly tenant: ITenant; readonly token: string; readonly receiver: string },
  ) => Promise<IPrincipal | undefined>;
  /** The tenant of a service that calls the way out; identity's. */
  readonly authenticateWayOutCaller: (
    context: IRequestContext,
    token: string,
  ) => Promise<{ readonly tenantId: string } | undefined>;
  /** The modules of the request's tenant and user; registry's. */
  readonly lookupModules: (context: IRequestContext) => Promise<IResult<IModuleLookupAnswer, IRequestError>>;
  /** Every customer module of the request's tenant for its checks, only with `platform.manage_modules`; registry's. */
  readonly lookupModuleChecks: (
    context: IRequestContext,
  ) => Promise<IResult<IModuleCheckLookupAnswer, IRequestError>>;
  /** Signs a client certificate of a tenant; trust's. */
  readonly signTenantClientCertificate: (
    context: IWorkContext,
    input: ISignTenantClientCertificateArgs,
  ) => Promise<IResult<string, IRequestError>>;
}

declare module "nitro/h3" {
  interface H3EventContext {
    /** What the HTTP layer runs of the modules, put on every request by the Nitro plugin (`HTTP_OPERATIONS_KEY`). */
    fundusHttpOperations?: IHttpOperations;
  }
}
