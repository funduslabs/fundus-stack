import type { IInstallationServicePrincipal } from "./IInstallationServicePrincipal.ts";
import type { IOperatorPrincipal } from "./IOperatorPrincipal.ts";
import type { IServiceAccountPrincipal } from "./IServiceAccountPrincipal.ts";
import type { IUserPrincipal } from "./IUserPrincipal.ts";

/**
 * Who sends a request, as `requireAuthentication` (or the proxy) sets it
 * in the request context.
 */
export type IPrincipal =
  | IUserPrincipal
  | IServiceAccountPrincipal
  | IInstallationServicePrincipal
  | IOperatorPrincipal;
