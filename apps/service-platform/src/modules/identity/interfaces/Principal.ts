import type { OperatorPrincipal } from "./OperatorPrincipal.ts";
import type { ProductPrincipal } from "./ProductPrincipal.ts";
import type { ServiceAccountPrincipal } from "./ServiceAccountPrincipal.ts";
import type { UserPrincipal } from "./UserPrincipal.ts";

/**
 * Who sends a request, as `requireAuthentication` (or the proxy) sets it
 * in the request context.
 */
export type Principal = UserPrincipal | ServiceAccountPrincipal | OperatorPrincipal | ProductPrincipal;
