import type { OperatorPrincipal } from "./OperatorPrincipal.ts";
import type { UserPrincipal } from "./UserPrincipal.ts";

/**
 * Who sends a request, as `authenticationMiddleware` sets it in the
 * request context. Service accounts and products follow.
 */
export type Principal = UserPrincipal | OperatorPrincipal;
